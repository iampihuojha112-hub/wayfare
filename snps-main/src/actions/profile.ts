"use server";

import { dbConnect } from "@/lib/db";
import { getOrCreateTravelerId } from "@/lib/cookies";
import { TravelerProfileModel } from "@/models/TravelerProfile";
import { vibeSchema } from "@/schemas/profile";
import type { ActionResult, Vibe } from "@/types";

export interface ProfilePayload {
  travelerId: string;
  name: string;
  vibe: Vibe;
}

const DEFAULT_VIBE: Vibe = {
  pace: "balanced",
  interests: ["heritage", "food"],
  budget: 2,
  group: "couple",
};

/**
 * Read the traveler's profile, silently creating one (with sensible defaults)
 * the first time we see the `wf_traveler` cookie.
 */
export async function getOrCreateProfile(): Promise<ActionResult<ProfilePayload>> {
  try {
    await dbConnect();
    const { travelerId } = await getOrCreateTravelerId();

    let profile = await TravelerProfileModel.findOne({ travelerId }).lean();
    if (!profile) {
      await TravelerProfileModel.create({
        travelerId,
        name: "Traveler",
        vibe: DEFAULT_VIBE,
      });
      profile = await TravelerProfileModel.findOne({ travelerId }).lean();
    }

    if (!profile) {
      return { ok: false, error: "Could not create a traveler profile." };
    }

    return {
      ok: true,
      data: {
        travelerId,
        name: profile.name ?? "Traveler",
        vibe: profile.vibe as unknown as Vibe,
      },
    };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

/** Persist an updated vibe profile for the current traveler. */
export async function updateVibe(input: Vibe): Promise<ActionResult<ProfilePayload>> {
  try {
    const parsed = vibeSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid vibe." };
    }

    await dbConnect();
    const { travelerId } = await getOrCreateTravelerId();

    const profile = await TravelerProfileModel.findOneAndUpdate(
      { travelerId },
      { $set: { vibe: parsed.data }, $setOnInsert: { name: "Traveler" } },
      { new: true, upsert: true },
    ).lean();

    return {
      ok: true,
      data: {
        travelerId,
        name: profile?.name ?? "Traveler",
        vibe: parsed.data as unknown as Vibe,
      },
    };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}
