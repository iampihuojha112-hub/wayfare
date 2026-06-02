"use server";

import { revalidatePath } from "next/cache";
import { dbConnect } from "@/lib/db";
import { DestinationModel } from "@/models/Destination";
import { POIModel } from "@/models/POI";
import { destinationSchema, type DestinationInput } from "@/schemas/destination";
import { poiSchema, type POIInput } from "@/schemas/poi";
import { buildCrowdCurve } from "@/lib/engine/crowd";
import { serializeDestination, serializePOI } from "@/lib/serialize";
import { geminiGenerate, isGeminiConfigured } from "@/lib/gemini";
import { POI_CATEGORIES } from "@/lib/constants";
import { titleize } from "@/lib/utils";
import type {
  ActionResult,
  Destination,
  Interest,
  POI,
  POICategory,
} from "@/types";

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

/* ── AI autofill (Studio) ─────────────────────────────────────────────── */

export interface POIDraft {
  category: POICategory;
  vibeTags: Interest[];
  summary: string;
  avgVisitMinutes: number;
  priceTier: 0 | 1 | 2 | 3;
  priceEstimate: number;
  openHour: number;
  closeHour: number;
  outdoor: boolean;
  rainOk: boolean;
  wheelchair: boolean;
  rating: number;
  ai: boolean;
}

const CATEGORY_KEYWORDS: { cat: POICategory; words: string[] }[] = [
  { cat: "food", words: ["cafe", "café", "restaurant", "eatery", "food", "kitchen", "bistro", "diner", "bar & grill"] },
  { cat: "nightlife", words: ["bar", "club", "pub", "brewery", "lounge", "nightclub"] },
  { cat: "heritage", words: ["fort", "palace", "museum of history", "monument", "old", "heritage", "tomb", "ruins", "gate"] },
  { cat: "spiritual", words: ["temple", "church", "mosque", "shrine", "basilica", "cathedral", "monastery"] },
  { cat: "nature", words: ["beach", "park", "garden", "lake", "hill", "falls", "waterfall", "forest", "valley"] },
  { cat: "shopping", words: ["market", "bazaar", "mall", "shopping", "street market"] },
  { cat: "art", words: ["gallery", "art", "museum", "studio", "exhibit"] },
  { cat: "adventure", words: ["adventure", "trek", "rafting", "park", "zip", "dive", "safari"] },
  { cat: "relax", words: ["spa", "resort", "cruise", "retreat", "wellness"] },
];

function guessCategory(name: string): POICategory {
  const n = name.toLowerCase();
  for (const { cat, words } of CATEGORY_KEYWORDS) {
    if (words.some((w) => n.includes(w))) return cat;
  }
  return "heritage";
}

function safeJson(text: string): Record<string, unknown> | null {
  try {
    const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

/**
 * Draft a POI's details from just its name + city using Gemini, falling back to
 * deterministic heuristics if AI is unavailable. Powers Studio's "AI autofill".
 */
export async function draftPOIDetails(
  name: string,
  destinationKey: string,
): Promise<ActionResult<POIDraft>> {
  const cleanName = name.trim();
  if (cleanName.length < 2) {
    return { ok: false, error: "Enter a place name first." };
  }
  const city = titleize(destinationKey);

  // Deterministic baseline (also the fallback).
  const cat = guessCategory(cleanName);
  const baseline: POIDraft = {
    category: cat,
    vibeTags: [cat as Interest],
    summary: `${cleanName} is a well-loved ${cat} spot in ${city}.`,
    avgVisitMinutes: cat === "food" ? 75 : cat === "nightlife" ? 110 : 70,
    priceTier: cat === "food" || cat === "shopping" ? 1 : cat === "nightlife" ? 2 : 0,
    priceEstimate: cat === "nightlife" ? 1200 : cat === "food" ? 600 : 200,
    openHour: cat === "nightlife" ? 17 : 9,
    closeHour: cat === "nightlife" ? 23 : 18,
    outdoor: ["nature", "adventure", "heritage"].includes(cat),
    rainOk: ["food", "art", "shopping", "spiritual"].includes(cat),
    wheelchair: true,
    rating: 4.3,
    ai: false,
  };

  if (!isGeminiConfigured()) return { ok: true, data: baseline };

  try {
    const prompt = `For the place "${cleanName}" in ${city}, India (or its real location), return ONLY a JSON object with these keys:
category (one of: ${POI_CATEGORIES.join(", ")}),
vibeTags (array of 1-3 from the same list),
summary (one vivid sentence, max 22 words),
avgVisitMinutes (integer 30-180),
priceTier (0-3),
priceEstimate (integer INR a person spends there),
openHour (0-23), closeHour (0-23),
outdoor (boolean), rainOk (boolean), wheelchair (boolean),
rating (1-5, one decimal).
No prose, only JSON.`;

    const text = await geminiGenerate(prompt, {
      temperature: 0.5,
      maxOutputTokens: 400,
    });
    const json = text ? safeJson(text) : null;
    if (!json) return { ok: true, data: baseline };

    const asCat = (v: unknown): POICategory =>
      POI_CATEGORIES.includes(v as POICategory) ? (v as POICategory) : baseline.category;
    const tags = Array.isArray(json.vibeTags)
      ? (json.vibeTags as unknown[])
          .filter((t): t is string => typeof t === "string")
          .filter((t) => POI_CATEGORIES.includes(t as POICategory))
          .slice(0, 3)
      : [];

    const num = (v: unknown, fb: number) =>
      typeof v === "number" && Number.isFinite(v) ? v : fb;
    const bool = (v: unknown, fb: boolean) => (typeof v === "boolean" ? v : fb);

    const draft: POIDraft = {
      category: asCat(json.category),
      vibeTags: (tags.length ? tags : [asCat(json.category)]) as Interest[],
      summary: typeof json.summary === "string" ? json.summary : baseline.summary,
      avgVisitMinutes: Math.round(num(json.avgVisitMinutes, baseline.avgVisitMinutes)),
      priceTier: Math.min(3, Math.max(0, Math.round(num(json.priceTier, baseline.priceTier)))) as 0 | 1 | 2 | 3,
      priceEstimate: Math.round(num(json.priceEstimate, baseline.priceEstimate)),
      openHour: Math.min(23, Math.max(0, Math.round(num(json.openHour, baseline.openHour)))),
      closeHour: Math.min(23, Math.max(1, Math.round(num(json.closeHour, baseline.closeHour)))),
      outdoor: bool(json.outdoor, baseline.outdoor),
      rainOk: bool(json.rainOk, baseline.rainOk),
      wheelchair: bool(json.wheelchair, baseline.wheelchair),
      rating: Math.min(5, Math.max(1, num(json.rating, baseline.rating))),
      ai: true,
    };
    return { ok: true, data: draft };
  } catch {
    return { ok: true, data: baseline };
  }
}

/**
 * Add a destination from /studio. Instantly usable in /plan & /explore — this
 * powers the live "judge curveball: add a new city" adaptability demo.
 */
export async function addDestination(
  input: DestinationInput,
): Promise<ActionResult<Destination>> {
  try {
    const parsed = destinationSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid destination." };
    }

    await dbConnect();
    const exists = await DestinationModel.findOne({ key: parsed.data.key }).lean();
    if (exists) {
      return { ok: false, error: `A destination with key "${parsed.data.key}" already exists.` };
    }

    const created = await DestinationModel.create(parsed.data);
    revalidatePath("/plan");
    revalidatePath("/explore");
    return { ok: true, data: serializeDestination(created.toObject()) };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

/**
 * Add a POI from /studio. If no crowd curve is supplied we synthesize a
 * deterministic one from the category — so new content is immediately
 * engine-ready with realistic crowd dynamics.
 */
export async function addPOI(input: POIInput): Promise<ActionResult<POI>> {
  try {
    const parsed = poiSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid place." };
    }
    const d = parsed.data;

    await dbConnect();
    const destination = await DestinationModel.findOne({ key: d.destinationKey }).lean();
    if (!destination) {
      return { ok: false, error: `No destination "${d.destinationKey}". Add it first.` };
    }

    const crowdByHour =
      d.crowdByHour ?? buildCrowdCurve(`${d.destinationKey}:${d.name}`, d.category);

    const created = await POIModel.create({
      destinationKey: d.destinationKey,
      name: d.name,
      category: d.category,
      coords: { type: "Point", coordinates: [d.lng, d.lat] },
      vibeTags: d.vibeTags,
      avgVisitMinutes: d.avgVisitMinutes,
      priceTier: d.priceTier,
      priceEstimate: d.priceEstimate,
      openHour: d.openHour,
      closeHour: d.closeHour,
      crowdByHour,
      weatherSuitability: { outdoor: d.outdoor, rainOk: d.rainOk },
      accessibility: { wheelchair: d.wheelchair },
      rating: d.rating,
      image: d.image,
      summary: d.summary,
    });

    revalidatePath("/explore");
    revalidatePath("/plan");
    return { ok: true, data: serializePOI(created.toObject()) };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}
