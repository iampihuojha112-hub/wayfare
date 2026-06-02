"use server";

import { revalidatePath } from "next/cache";
import { dbConnect } from "@/lib/db";
import { getOrCreateTravelerId, readTravelerId } from "@/lib/cookies";
import { POIModel } from "@/models/POI";
import { TripModel } from "@/models/Trip";
import { DestinationModel } from "@/models/Destination";
import { TravelerProfileModel } from "@/models/TravelerProfile";
import { serializePOI, serializeTrip, serializeDestination } from "@/lib/serialize";
import { generatePlan } from "@/lib/engine/generate";
import { reoptimize } from "@/lib/engine/reoptimize";
import { generateInsight, insightSummary } from "@/lib/engine/insights";
import { getDestinationInfo } from "@/lib/destination-info";
import { computeBudget } from "@/lib/budget";
import { generateTripSchema, reoptimizeSchema } from "@/schemas/trip";
import { titleize, clamp } from "@/lib/utils";
import type {
  ActionResult,
  GeneratedPlan,
  Insight,
  POI,
  StayQuality,
  Trip,
  TripStay,
  Vibe,
} from "@/types";
import type { GenerateTripInput, ReoptimizeInput } from "@/schemas/trip";

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

async function loadDestinationPOIs(destinationKey: string): Promise<POI[]> {
  const docs = await POIModel.find({ destinationKey }).lean();
  return docs.map(serializePOI);
}

/** Derive sensible stay defaults from the vibe when the form omits them. */
function resolveStay(vibe: Vibe, days: number, given?: TripStay): TripStay {
  if (given) return given;
  const quality: StayQuality =
    vibe.budget <= 1 ? "low" : vibe.budget === 2 ? "mid" : "high";
  const travelers =
    vibe.group === "solo" ? 1 : vibe.group === "couple" ? 2 : 4;
  return { quality, nights: Math.max(1, days - 1), travelers };
}

/**
 * Generate a brand-new trip from a vibe profile and persist it as a draft.
 * Returns the new trip id so the client can route to /trip/[id].
 */
export async function generateTrip(
  input: GenerateTripInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const parsed = generateTripSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid trip input." };
    }
    const data = parsed.data;

    await dbConnect();
    const { travelerId } = await getOrCreateTravelerId();

    const destination = await DestinationModel.findOne({
      key: data.destinationKey,
      isActive: true,
    }).lean();
    if (!destination) {
      return { ok: false, error: "That destination isn't available. Try another." };
    }

    const pois = await loadDestinationPOIs(data.destinationKey);
    if (pois.length === 0) {
      return { ok: false, error: "No places found for this destination yet." };
    }

    // Snapshot the traveler's current vibe onto the trip.
    await TravelerProfileModel.updateOne(
      { travelerId },
      { $set: { vibe: data.vibe }, $setOnInsert: { name: "Traveler" } },
      { upsert: true },
    );

    const title =
      data.title?.trim() ||
      `${data.days}-day ${destination.name} ${titleize(data.vibe.pace)}`;

    // Zod infers `budget: number`; the engine wants the BudgetTier literal union.
    const vibe: Vibe = { ...data.vibe, budget: data.vibe.budget as Vibe["budget"] };
    const members = data.members?.map((m) => ({
      name: m.name,
      vibe: { ...m.vibe, budget: m.vibe.budget as Vibe["budget"] },
    }));

    const plan = generatePlan(pois, {
      destinationKey: data.destinationKey,
      title,
      days: data.days,
      vibe,
      members,
    });

    // Stay + budget estimate.
    const stay = resolveStay(
      vibe,
      data.days,
      data.stay
        ? {
            quality: data.stay.quality,
            nights: clamp(data.stay.nights, 0, 30),
            travelers: clamp(data.stay.travelers, 1, 12),
          }
        : undefined,
    );
    const info = getDestinationInfo(
      data.destinationKey,
      serializeDestination(destination),
    );
    const budget = computeBudget(
      info,
      stay,
      plan.stats.totalSpendEstimate,
      data.days,
    );

    const created = await TripModel.create({
      travelerId,
      destinationKey: data.destinationKey,
      title,
      days: data.days,
      vibeSnapshot: vibe,
      status: "draft",
      constraints: plan.constraints,
      itinerary: plan.itinerary,
      score: plan.score,
      stats: plan.stats,
      stay,
      budget,
      members: plan.members,
      optimizationLog: [],
    });

    revalidatePath("/dashboard");
    return { ok: true, data: { id: String(created._id) } };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

export interface ReoptimizeResultPayload {
  trip: Trip;
  insight: Insight;
}

/**
 * Apply a disruption trigger to an existing trip: re-run the engine, diff the
 * result into an insight, persist the new itinerary + log entry.
 */
export async function reoptimizeTrip(
  input: ReoptimizeInput,
): Promise<ActionResult<ReoptimizeResultPayload>> {
  try {
    const parsed = reoptimizeSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request." };
    }
    const { tripId, trigger } = parsed.data;

    await dbConnect();
    const tripDoc = await TripModel.findById(tripId).lean();
    if (!tripDoc) return { ok: false, error: "Trip not found." };

    const trip = serializeTrip(tripDoc);
    const pois = await loadDestinationPOIs(trip.destinationKey);
    const poiMap = new Map(pois.map((p) => [p.id, p]));

    // Reconstruct the "before" plan straight from the stored trip.
    const prevPlan: GeneratedPlan = {
      itinerary: trip.itinerary,
      score: trip.score,
      stats: trip.stats,
      members: trip.members,
      constraints: trip.constraints,
    };

    const currentIds = trip.itinerary.flatMap((d) => d.stops.map((s) => s.poiId));

    const result = reoptimize(
      {
        allPois: pois,
        destinationKey: trip.destinationKey,
        days: trip.days,
        vibe: trip.vibeSnapshot,
        members: trip.members,
        constraints: trip.constraints,
        currentIds,
      },
      trigger,
    );

    const seq = trip.optimizationLog.length;
    const insight = generateInsight(
      prevPlan,
      result.plan,
      trigger,
      result.forcedPoi,
      poiMap,
      seq,
    );

    // Re-estimate the budget — the activity mix (and thus spend) has changed.
    const info = getDestinationInfo(trip.destinationKey);
    const budget = computeBudget(
      info,
      trip.stay,
      result.plan.stats.totalSpendEstimate,
      trip.days,
    );

    const at = new Date().toISOString();
    const updatedDoc = await TripModel.findByIdAndUpdate(
      tripId,
      {
        $set: {
          itinerary: result.plan.itinerary,
          score: result.plan.score,
          stats: result.plan.stats,
          budget,
          members: result.plan.members,
          constraints: result.constraints,
          status: trip.status === "completed" ? "completed" : "active",
        },
        $push: {
          optimizationLog: { at, trigger, summary: insightSummary(insight) },
        },
      },
      { new: true },
    ).lean();

    if (!updatedDoc) return { ok: false, error: "Could not save the re-optimization." };

    revalidatePath(`/trip/${tripId}`);
    return { ok: true, data: { trip: serializeTrip(updatedDoc), insight } };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

/** Mark a trip as saved (active). */
export async function saveTrip(tripId: string): Promise<ActionResult<{ status: string }>> {
  try {
    await dbConnect();
    const travelerId = await readTravelerId();
    const updated = await TripModel.findOneAndUpdate(
      travelerId ? { _id: tripId, travelerId } : { _id: tripId },
      { $set: { status: "active" } },
      { new: true },
    ).lean();
    if (!updated) return { ok: false, error: "Trip not found." };
    revalidatePath(`/trip/${tripId}`);
    revalidatePath("/dashboard");
    return { ok: true, data: { status: "active" } };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

/** Mark a trip as completed. */
export async function completeTrip(
  tripId: string,
): Promise<ActionResult<{ status: string }>> {
  try {
    await dbConnect();
    const travelerId = await readTravelerId();
    const updated = await TripModel.findOneAndUpdate(
      travelerId ? { _id: tripId, travelerId } : { _id: tripId },
      { $set: { status: "completed" } },
      { new: true },
    ).lean();
    if (!updated) return { ok: false, error: "Trip not found." };
    revalidatePath(`/trip/${tripId}`);
    revalidatePath("/dashboard");
    return { ok: true, data: { status: "completed" } };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}
