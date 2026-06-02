import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { POIModel } from "@/models/POI";
import { serializePOI } from "@/lib/serialize";
import { POI_CATEGORIES } from "@/lib/constants";
import type { POICategory } from "@/types";

/** GET /api/pois?destination=goa&category=food — filtered POIs. */
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const destination = searchParams.get("destination");
    const category = searchParams.get("category");

    const query: Record<string, unknown> = {};
    if (destination) query.destinationKey = destination;
    if (category && POI_CATEGORIES.includes(category as POICategory)) {
      query.category = category;
    }

    const docs = await POIModel.find(query).sort({ rating: -1 }).lean();
    return NextResponse.json({ ok: true, data: docs.map(serializePOI) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load places.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
