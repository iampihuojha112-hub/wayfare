import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { TripModel } from "@/models/Trip";
import { serializeTrip } from "@/lib/serialize";

/** GET /api/trips/[id] — a single trip. */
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
    return NextResponse.json({ ok: true, data: serializeTrip(doc) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load trip.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
