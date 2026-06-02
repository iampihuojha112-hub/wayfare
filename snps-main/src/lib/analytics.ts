import "server-only";
import { dbConnect } from "@/lib/db";
import { TripModel } from "@/models/Trip";
import { POIModel } from "@/models/POI";
import { serializePOI, serializeTrip } from "@/lib/serialize";
import { CATEGORY_META } from "@/lib/constants";
import type { POICategory, TravelerAnalytics, Trip, TripRecap } from "@/types";

/**
 * Compute a traveler's cross-trip analytics for /dashboard and /api/analytics.
 * Pulls every trip for the id, joins to POIs for category time + map points.
 */
export async function computeAnalytics(
  travelerId: string,
): Promise<TravelerAnalytics> {
  await dbConnect();

  const tripDocs = await TripModel.find({ travelerId })
    .sort({ updatedAt: -1 })
    .lean();
  const trips: Trip[] = tripDocs.map(serializeTrip);

  // Gather all POI ids referenced across itineraries, then load them once.
  const poiIds = new Set<string>();
  for (const t of trips)
    for (const d of t.itinerary) for (const s of d.stops) poiIds.add(s.poiId);

  const poiDocs = await POIModel.find({
    _id: { $in: Array.from(poiIds) },
  }).lean();
  const poiMap = new Map(poiDocs.map((p) => [String(p._id), serializePOI(p)]));

  let totalDistanceKm = 0;
  let totalSpendEstimate = 0;
  let placesVisited = 0;
  const minutesByCategory = new Map<string, number>();
  const visitedPoints: TravelerAnalytics["visitedPoints"] = [];
  const spendByTrip: TravelerAnalytics["spendByTrip"] = [];
  const recaps: TripRecap[] = [];

  for (const t of trips) {
    totalDistanceKm += t.stats.totalDistanceKm;
    totalSpendEstimate += t.stats.totalSpendEstimate;
    spendByTrip.push({ trip: t.title, spend: t.stats.totalSpendEstimate });

    for (const d of t.itinerary) {
      for (const s of d.stops) {
        placesVisited++;
        const poi = poiMap.get(s.poiId);
        if (!poi) continue;
        const dwell = s.departMin - s.arriveMin;
        minutesByCategory.set(
          poi.category,
          (minutesByCategory.get(poi.category) ?? 0) + dwell,
        );
        visitedPoints.push({
          name: poi.name,
          lng: poi.coords.coordinates[0],
          lat: poi.coords.coordinates[1],
          category: poi.category,
        });
      }
    }

    recaps.push(buildRecap(t));
  }

  const timeByCategory = Array.from(minutesByCategory.entries())
    .map(([category, minutes]) => ({
      category: CATEGORY_META[category as POICategory]?.label ?? category,
      minutes,
    }))
    .sort((a, b) => b.minutes - a.minutes);

  return {
    trips: trips.length,
    placesVisited,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    totalSpendEstimate: Math.round(totalSpendEstimate),
    timeByCategory,
    spendByTrip,
    visitedPoints,
    recaps,
  };
}

function buildRecap(t: Trip): TripRecap {
  const breakdown = t.stats.categoryBreakdown ?? {};
  let topCategory = "—";
  let max = -1;
  for (const [cat, count] of Object.entries(breakdown)) {
    if (count > max) {
      max = count;
      topCategory = CATEGORY_META[cat as POICategory]?.label ?? cat;
    }
  }
  return {
    id: t.id,
    title: t.title,
    destinationKey: t.destinationKey,
    days: t.days,
    poiCount: t.stats.poiCount,
    distanceKm: t.stats.totalDistanceKm,
    spend: t.stats.totalSpendEstimate,
    topCategory,
    score: t.score,
    status: t.status,
  };
}
