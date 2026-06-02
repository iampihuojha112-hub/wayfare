"use server";

import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { TripModel } from "@/models/Trip";
import { POIModel } from "@/models/POI";
import { serializePOI, serializeTrip } from "@/lib/serialize";
import { getDestinationByKey } from "@/lib/queries";
import {
  getDestinationInfo,
  findKnownDestination,
  MONTHS,
} from "@/lib/destination-info";
import { analyzeBudget } from "@/lib/budget";
import { geminiChat, geminiGenerate, isGeminiConfigured } from "@/lib/gemini";
import { formatINR, formatTime, titleize, seededUnit } from "@/lib/utils";
import type { ActionResult, POI, Trip } from "@/types";

/** Deterministically pick a phrasing variant from `q` so replies feel varied. */
function pick<T>(options: T[], seed: string): T {
  return options[Math.floor(seededUnit(seed) * options.length) % options.length];
}

const askSchema = z.object({
  tripId: z.string().optional(),
  destinationKey: z.string().optional(),
  question: z.string().min(1).max(500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().max(2000),
      }),
    )
    .max(12)
    .optional(),
});

export type AskConciergeInput = z.infer<typeof askSchema>;

export interface ConciergeReply {
  answer: string;
  /** Whether the answer came from Gemini (true) or the offline fallback. */
  ai: boolean;
}

/**
 * Build a compact, grounded context string from a trip so the model answers
 * from the actual plan rather than hallucinating.
 */
function tripContext(trip: Trip, pois: POI[]): string {
  const byId = new Map(pois.map((p) => [p.id, p]));
  const lines: string[] = [];
  lines.push(`Trip: ${trip.title} in ${titleize(trip.destinationKey)}.`);
  lines.push(
    `${trip.days} days, ${trip.vibeSnapshot.pace} pace, interests: ${trip.vibeSnapshot.interests.join(", ")}, group: ${trip.vibeSnapshot.group}.`,
  );
  lines.push(
    `Stay: ${trip.stay.quality} quality, ${trip.stay.nights} nights, ${trip.stay.travelers} travelers. Estimated total ${formatINR(trip.budget.total)} (${formatINR(trip.budget.perPerson)}/person): stay ${formatINR(trip.budget.accommodation)}, food ${formatINR(trip.budget.food)}, transport ${formatINR(trip.budget.localTransport)}, activities ${formatINR(trip.budget.activities)}.`,
  );
  lines.push(`Trip score: ${trip.score}/100. Distance: ${trip.stats.totalDistanceKm} km.`);
  for (const day of trip.itinerary) {
    const stops = day.stops
      .map((s) => {
        const p = byId.get(s.poiId);
        return p
          ? `${formatTime(s.arriveMin)} ${p.name} (${p.category})`
          : null;
      })
      .filter(Boolean)
      .join("; ");
    lines.push(`Day ${day.dayIndex + 1}: ${stops || "free"}`);
  }
  return lines.join("\n");
}

function destinationContext(key: string): string {
  const info = getDestinationInfo(key);
  const best = info.climate.bestMonths.map((m) => MONTHS[m - 1]).join(", ");
  const areas = info.areas.map((a) => `${a.name} (${a.vibe})`).join("; ");
  return [
    `Destination: ${titleize(key)}.`,
    `Climate: ${info.climate.summary} Best months: ${best}. Avg ${info.climate.avgLowC}–${info.climate.avgHighC}°C.`,
    `Where to stay: ${areas}.`,
    `Nightly stay (INR): budget ${info.stayPerNight.low}, comfort ${info.stayPerNight.mid}, premium ${info.stayPerNight.high}.`,
    `Essentials — language: ${info.essentials.language} Transport: ${info.essentials.transport} Visa: ${info.essentials.visa}`,
  ].join("\n");
}

const SYSTEM = `You are "Faro", Wayfare's friendly personal travel assistant.
Wayfare builds geo-optimized, day-by-day itineraries from a quick "vibe profile" (pace, interests, budget, group) and re-optimizes them live when reality changes — rain, crowds, running late, tighter budget, a new must-see, or accessibility needs.
The app has: Plan (create a trip), a Budget analyzer (estimate any trip's cost in multiple currencies), Explore (browse places by city & category), destination Guides, a Dashboard (past trips & analytics), and Studio (add new places/cities).
Your job: help the traveler — answer travel questions, explain costs/weather/where-to-stay, and point them to the right page when useful (e.g. "open Plan", "try the Budget analyzer").
Use ONLY the provided context when it's given; otherwise give helpful general travel advice.
Keep replies under 120 words, warm and concrete. No markdown headers. Never invent prices or times that contradict the context.`;

/** Answer a concierge question, grounded in trip/destination context. */
export async function askConcierge(
  input: AskConciergeInput,
): Promise<ActionResult<ConciergeReply>> {
  try {
    const parsed = askSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Please ask a shorter question." };
    }
    const { tripId, destinationKey, question, history } = parsed.data;

    // Assemble grounding context.
    let context = "";
    let trip: Trip | null = null;
    if (tripId) {
      await dbConnect();
      const doc = await TripModel.findById(tripId).lean().catch(() => null);
      if (doc) {
        trip = serializeTrip(doc);
        const poiDocs = await POIModel.find({
          destinationKey: trip.destinationKey,
        }).lean();
        context = tripContext(trip, poiDocs.map(serializePOI));
      }
    } else if (destinationKey) {
      context = destinationContext(destinationKey);
    }

    // Try Gemini first.
    if (isGeminiConfigured()) {
      const turns = [
        ...(history ?? []).map((h) => ({ role: h.role, text: h.text })),
        {
          role: "user" as const,
          text: context
            ? `Context:\n${context}\n\nQuestion: ${question}`
            : question,
        },
      ];
      const answer = await geminiChat(turns, {
        system: SYSTEM,
        temperature: 0.6,
        maxOutputTokens: 400,
      });
      if (answer) return { ok: true, data: { answer, ai: true } };
    }

    // Smart deterministic fallback — resolve a destination (from the trip, the
    // page, or one named in the question) and load its top places so answers
    // are concrete even without AI.
    const mentioned = findKnownDestination(question);
    const key = trip?.destinationKey ?? destinationKey ?? mentioned?.key;
    let poiNames: string[] = [];
    if (key) {
      try {
        await dbConnect();
        const docs = await POIModel.find({ destinationKey: key })
          .sort({ rating: -1 })
          .limit(5)
          .lean();
        poiNames = docs.map((d) => d.name);
      } catch {
        /* no DB — destination-info still gives a good answer */
      }
    }

    return {
      ok: true,
      data: {
        answer: fallbackAnswer(question, {
          trip,
          key,
          name: key ? titleize(key) : undefined,
          poiNames,
        }),
        ai: false,
      },
    };
  } catch {
    return { ok: false, error: "The concierge is unavailable right now." };
  }
}

interface FallbackCtx {
  trip: Trip | null;
  key?: string;
  name?: string;
  poiNames: string[];
}

/**
 * Smart, deterministic answer — grounded in the trip, the destination, or any
 * city named in the question. Designed to feel genuinely helpful even when the
 * Gemini quota is unavailable.
 */
function fallbackAnswer(question: string, ctx: FallbackCtx): string {
  const q = question.toLowerCase();
  const { trip, key, name, poiNames } = ctx;
  const info = key ? getDestinationInfo(key) : null;

  // ── Trip-grounded ──
  if (trip && /(budget|cost|spend|money|expensive|afford|price|how much)/.test(q)) {
    return `Your estimated total is ${formatINR(trip.budget.total)} (${formatINR(trip.budget.perPerson)} per person): stay ${formatINR(trip.budget.accommodation)}, food ${formatINR(trip.budget.food)}, transport ${formatINR(trip.budget.localTransport)}, activities ${formatINR(trip.budget.activities)}, plus a buffer. Switch currencies from the top bar.`;
  }
  if (trip && /(day ?1|first day|itinerary|schedule|my plan)/.test(q)) {
    const d0 = trip.itinerary[0];
    return d0 && d0.stops.length
      ? `Day 1 has ${d0.stops.length} stops, starting around ${formatTime(d0.stops[0].arriveMin)}. Your timeline shows each stop, travel time and crowd level — and you can re-optimize for rain, crowds or budget anytime.`
      : `Your day-by-day plan is right here, with a live map and timeline.`;
  }

  // ── Destination-grounded (city in context or named in the question) ──
  if (info && name) {
    const best = info.climate.bestMonths.map((m) => MONTHS[m - 1]).join(", ");
    const sample = analyzeBudget({ info, quality: "mid", days: 3, travelers: 2, activityMult: 1 });
    const musts = poiNames.slice(0, 3).join(", ");
    const loves = info.essentials.bestFor.slice(0, 2).join(" and ").toLowerCase();

    if (/(weather|rain|climate|when|month|season|time to|hot|cold)/.test(q)) {
      return pick(
        [
          `Timing-wise, aim for ${best} — that's when ${name} is at its best (around ${info.climate.avgLowC}–${info.climate.avgHighC}°C). ${info.climate.summary} And if a shower sneaks in on your trip, just tap the ☔ chip and I'll shuffle things indoors.`,
          `${info.climate.summary} I'd go in ${best} if you can — lovely weather, roughly ${info.climate.avgLowC}–${info.climate.avgHighC}°C. Rain in the forecast? The ☔ re-optimize has your back.`,
        ],
        q,
      );
    }
    if (/(budget|cost|spend|money|afford|price|how much|cheap)/.test(q)) {
      return pick(
        [
          `Honestly, ${name} is pretty doable — a comfortable 3-day trip for two lands around ${formatINR(sample.total)} (${formatINR(sample.perPerson)} each), covering your stay, food, getting around and sights. Pop over to the Budget analyzer to fit it to your own dates and currency.`,
          `For two people over 3 comfortable days, I'd budget about ${formatINR(sample.total)} in ${name} (${formatINR(sample.perPerson)} per person) — stay, food, transport and activities all in. Tweak the days, travelers and currency in the Budget analyzer.`,
        ],
        q,
      );
    }
    if (/(stay|hotel|where.*stay|area|neighbou?rhood|accommodation|sleep)/.test(q)) {
      const a = info.areas;
      return `For a first visit I'd base myself in ${a[0].name} — ${a[0].vibe.toLowerCase()} and walkable. If you'd rather more ${a[1].vibe.toLowerCase()}, ${a[1].name} is lovely too. Rooms run anywhere from ${formatINR(info.stayPerNight.low)} a night up to ${formatINR(info.stayPerNight.high)} for something special.`;
    }
    if (/(safe|safety|dangerous)/.test(q)) {
      return `You'll be fine in ${name} — ${info.essentials.safety.toLowerCase()}`;
    }
    if (/(get around|getting around|transport|taxi|metro|cab|rent)/.test(q)) {
      return `Getting around ${name} is easy: ${info.essentials.transport.toLowerCase()}`;
    }
    if (/(visa|passport)/.test(q)) {
      return `On the paperwork side for ${name}: ${info.essentials.visa.toLowerCase()}`;
    }
    if (/(eat|food|dish|cuisine|restaurant|drink)/.test(q)) {
      return `${name} is brilliant for ${loves}. ${musts ? `Foodie-wise, places like ${musts} are worth your appetite. ` : ""}Open the ${name} guide or Explore to see spots — and any trip you build here gets food stops timed into the day.`;
    }
    if (/(do|see|things|visit|attraction|place|highlight|activit|explore|itinerary)/.test(q)) {
      return musts
        ? pick(
            [
              `Oh, you'll love ${name}! Don't miss ${musts}${poiNames[3] ? ` and ${poiNames[3]}` : ""}. Want it as a proper plan? Head to Plan, pick ${name}, and I'll route it all into a day-by-day you can tweak.`,
              `In ${name}, top of my list would be ${musts}${poiNames[3] ? `, plus ${poiNames[3]}` : ""}. Browse the ${name} guide for the full picture — then Plan turns it into a timed route.`,
            ],
            q,
          )
        : `${name} is wonderful for ${loves}. Open the ${name} guide or Explore to see what's around.`;
    }
    // "I want to go to X" / warm general city intro
    return pick(
      [
        `Ooh, ${name} — lovely choice! It really shines for ${loves}, and ${best} is the sweet spot weather-wise${musts ? `. You won't want to miss ${musts}` : ""}. A relaxed 3-day trip for two runs about ${formatINR(sample.total)}. Want me to map it out? Head to Plan, pick ${name}, set your vibe, and I'll build the whole thing — and re-optimize it live if plans change.`,
        `${name} is a fantastic pick! Think ${loves}${musts ? `, with highlights like ${musts}` : ""}. Best months are ${best}, and you're looking at roughly ${formatINR(sample.total)} for a comfy 3-day trip for two. Ready when you are — open Plan, choose ${name}, and I'll craft a day-by-day route you can reshape on the fly.`,
      ],
      q,
    );
  }

  // ── General app help (no destination resolved) ──
  if (/(plan|itinerary|trip|start|how do i)/.test(q)) {
    return `Head to Plan, set your vibe (pace, interests, budget, group), pick your days and stay, and hit Generate. I'll build a timed, mapped itinerary you can re-optimize live for rain, crowds or budget. Try Goa, Jaipur or Bangalore to start.`;
  }
  if (/(budget|cost|spend|money|afford|expensive|cheap|how much)/.test(q)) {
    return `Open the Budget analyzer — type any city, set days, stay quality and travelers, and I'll estimate the whole trip (stay, food, transport, activities) in multiple currencies.`;
  }
  if (/(explore|places|things to do|see|poi|attraction)/.test(q)) {
    return `Browse Explore to see curated places by city and category, or open a destination Guide for weather, where to stay and essentials. We have Goa, Jaipur and Bangalore loaded.`;
  }
  if (/(what can you|who are you|help|features)/.test(q)) {
    return `I'm Faro, your Wayfare assistant. I can plan a trip, estimate a budget in any currency, find places to visit, explain weather and where to stay, and re-optimize a plan when things change. Try "plan a 3-day Goa trip" or "budget for Jaipur".`;
  }
  return `I'm Faro, your Wayfare assistant. Tell me a city (we have Goa, Jaipur and Bangalore) or ask about budgets, weather, or where to stay — and I'll help. To build a full itinerary, head to Plan.`;
}

/** Generate a short natural-language overview of a trip. */
export async function generateTripOverview(
  tripId: string,
): Promise<ActionResult<ConciergeReply>> {
  try {
    await dbConnect();
    const doc = await TripModel.findById(tripId).lean().catch(() => null);
    if (!doc) return { ok: false, error: "Trip not found." };
    const trip = serializeTrip(doc);
    const poiDocs = await POIModel.find({ destinationKey: trip.destinationKey }).lean();
    const context = tripContext(trip, poiDocs.map(serializePOI));

    if (isGeminiConfigured()) {
      const text = await geminiGenerate(
        `Write a warm 2–3 sentence overview of this trip for the traveler. Mention the vibe and a highlight or two. No bullet points.\n\n${context}`,
        { system: SYSTEM, temperature: 0.8, maxOutputTokens: 200 },
      );
      if (text) return { ok: true, data: { answer: text, ai: true } };
    }

    // Deterministic fallback overview.
    const dest = await getDestinationByKey(trip.destinationKey);
    const top = trip.itinerary[0]?.stops.length ?? 0;
    const overview = `A ${trip.days}-day, ${trip.vibeSnapshot.pace}-paced escape to ${dest?.name ?? titleize(trip.destinationKey)} built around ${trip.vibeSnapshot.interests.slice(0, 2).join(" & ")}. ${trip.stats.poiCount} hand-picked stops, an estimated ${formatINR(trip.budget.total)} all-in, and a trip score of ${trip.score}. Day one eases in with ${top} stops — and the whole plan re-optimizes the moment the weather or crowds change.`;
    return { ok: true, data: { answer: overview, ai: false } };
  } catch {
    return { ok: false, error: "Could not generate an overview." };
  }
}
