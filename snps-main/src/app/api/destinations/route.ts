import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { DestinationModel } from "@/models/Destination";
import { serializeDestination } from "@/lib/serialize";

/** GET /api/destinations — all active destinations. */
export async function GET() {
  try {
    await dbConnect();
    const docs = await DestinationModel.find({ isActive: true })
      .sort({ name: 1 })
      .lean();
    return NextResponse.json({ ok: true, data: docs.map(serializeDestination) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load destinations.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
