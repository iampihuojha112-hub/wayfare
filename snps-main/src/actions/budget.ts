"use server";

import { z } from "zod";
import { geminiGenerate, isGeminiConfigured } from "@/lib/gemini";
import type { ActionResult, StayQuality } from "@/types";

/**
 * AI-assisted cost estimation for the standalone Budget Analyzer.
 *
 * Asks Gemini for realistic per-traveller costs (in INR) for any typed
 * location, returning a structured cost model the analyzer plugs into the same
 * deterministic budget maths. If AI is unavailable (no key / quota / error) it
 * returns ok:false so the UI keeps its manual cost-of-living selector.
 */

export interface LocationCostModel {
  location: string;
  currency: "INR";
  stayPerNight: Record<StayQuality, number>;
  foodPerDay: Record<StayQuality, number>;
  localTransportPerDay: number;
  activityPerDay: Record<StayQuality, number>;
  /** One-line note Gemini returns about the destination's cost level. */
  note: string;
}

const tierSchema = z.object({
  low: z.number().positive(),
  mid: z.number().positive(),
  high: z.number().positive(),
});

const modelSchema = z.object({
  stayPerNight: tierSchema,
  foodPerDay: tierSchema,
  localTransportPerDay: z.number().positive(),
  activityPerDay: tierSchema,
  note: z.string().max(200).optional(),
});

function safeJson(text: string): unknown {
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

export async function estimateLocationCosts(
  location: string,
): Promise<ActionResult<LocationCostModel>> {
  const place = location.trim();
  if (place.length < 2) {
    return { ok: false, error: "Enter a destination first." };
  }
  if (!isGeminiConfigured()) {
    return {
      ok: false,
      error: "AI estimates need a GEMINI_API_KEY. Using cost-of-living level instead.",
    };
  }

  try {
    const prompt = `You are a travel cost analyst. For "${place}", estimate typical per-traveller costs converted to Indian Rupees (INR).
Return ONLY JSON:
{
 "stayPerNight": { "low": <hostel/budget>, "mid": <3-4 star>, "high": <luxury> },
 "foodPerDay": { "low": <street/cheap>, "mid": <casual dining>, "high": <fine dining> },
 "localTransportPerDay": <typical/day>,
 "activityPerDay": { "low": <free/cheap sights>, "mid": <paid attractions>, "high": <premium tours> },
 "note": "<one short sentence on the destination's cost level>"
}
All values are positive integers in INR. Be realistic for ${place} specifically.`;

    const text = await geminiGenerate(prompt, {
      temperature: 0.3,
      maxOutputTokens: 500,
    });
    if (!text) {
      return {
        ok: false,
        error: "AI estimate unavailable (quota or network). Using cost-of-living level.",
      };
    }

    const parsed = modelSchema.safeParse(safeJson(text));
    if (!parsed.success) {
      return { ok: false, error: "Couldn't parse the AI estimate. Try again." };
    }
    const d = parsed.data;

    const round = (n: number) => Math.max(1, Math.round(n));
    const tier = (t: { low: number; mid: number; high: number }) => ({
      low: round(t.low),
      mid: round(t.mid),
      high: round(t.high),
    });

    return {
      ok: true,
      data: {
        location: place,
        currency: "INR",
        stayPerNight: tier(d.stayPerNight),
        foodPerDay: tier(d.foodPerDay),
        localTransportPerDay: round(d.localTransportPerDay),
        activityPerDay: tier(d.activityPerDay),
        note: d.note ?? `AI cost estimate for ${place}.`,
      },
    };
  } catch {
    return { ok: false, error: "AI estimate failed. Using cost-of-living level." };
  }
}
