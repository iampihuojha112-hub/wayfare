import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { TripModel } from "@/models/Trip";
import { serializeTrip } from "@/lib/serialize";

/** GET /api/insights/[id] — the optimization log (insight history) for a trip. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await dbConnect();
    const doc = await TripModel.findById(id).lean().catch(() => null);
    if (!doc) {
      return NextResponse.json({ ok: false, error: "Trip not found." }, { status: 404 });
    }
    const trip = serializeTrip(doc);
    return NextResponse.json({
      ok: true,
      data: {
        tripId: trip.id,
        score: trip.score,
        log: trip.optimizationLog,
        latest: trip.optimizationLog[trip.optimizationLog.length - 1] ?? null,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load insights.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
