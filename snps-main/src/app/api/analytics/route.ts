import { NextResponse } from "next/server";
import { readTravelerId } from "@/lib/cookies";
import { computeAnalytics } from "@/lib/analytics";

/** GET /api/analytics — cross-trip analytics for the current traveler. */
export async function GET() {
  try {
    const travelerId = await readTravelerId();
    if (!travelerId) {
      return NextResponse.json({
        ok: true,
        data: {
          trips: 0,
          placesVisited: 0,
          totalDistanceKm: 0,
          totalSpendEstimate: 0,
          timeByCategory: [],
          spendByTrip: [],
          visitedPoints: [],
          recaps: [],
        },
      });
    }
    const data = await computeAnalytics(travelerId);
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load analytics.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
