import "server-only";
import { dbConnect } from "@/lib/db";
import { DestinationModel } from "@/models/Destination";
import { POIModel } from "@/models/POI";
import { TripModel } from "@/models/Trip";
import { TravelerProfileModel } from "@/models/TravelerProfile";
import { serializeDestination, serializePOI, serializeTrip } from "@/lib/serialize";
import type { Destination, POI, Trip, Vibe } from "@/types";

/**
 * Read helpers for Server Components. These are resilient: list queries return
 * empty arrays if the database is unreachable, so pages can render a friendly
 * empty/error state instead of crashing.
 */

export async function getActiveDestinations(): Promise<Destination[]> {
  try {
    await dbConnect();
    const docs = await DestinationModel.find({ isActive: true })
      .sort({ name: 1 })
      .lean();
    return docs.map(serializeDestination);
  } catch {
    return [];
  }
}

export async function getDestinationByKey(
  key: string,
): Promise<Destination | null> {
  try {
    await dbConnect();
    const doc = await DestinationModel.findOne({ key }).lean();
    return doc ? serializeDestination(doc) : null;
  } catch {
    return null;
  }
}

export async function getPOIsByDestination(
  destinationKey: string,
): Promise<POI[]> {
  try {
    await dbConnect();
    const docs = await POIModel.find({ destinationKey }).sort({ rating: -1 }).lean();
    return docs.map(serializePOI);
  } catch {
    return [];
  }
}

export async function getAllPOIs(): Promise<POI[]> {
  try {
    await dbConnect();
    const docs = await POIModel.find({}).sort({ rating: -1 }).lean();
    return docs.map(serializePOI);
  } catch {
    return [];
  }
}

/** Render-safe read of a traveler's saved vibe (never creates a doc/cookie). */
export async function getTravelerVibe(
  travelerId: string | null,
): Promise<Vibe | null> {
  if (!travelerId) return null;
  try {
    await dbConnect();
    const doc = await TravelerProfileModel.findOne({ travelerId }).lean();
    return doc ? (doc.vibe as unknown as Vibe) : null;
  } catch {
    return null;
  }
}

export async function getTripById(id: string): Promise<Trip | null> {
  try {
    await dbConnect();
    const doc = await TripModel.findById(id).lean().catch(() => null);
    return doc ? serializeTrip(doc) : null;
  } catch {
    return null;
  }
}
