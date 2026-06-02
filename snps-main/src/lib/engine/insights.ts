import type {
  DayPlan,
  DisruptionTrigger,
  GeneratedPlan,
  Insight,
  POI,
} from "@/types";
import { formatDuration, formatINR } from "@/lib/utils";
import { crowdAt } from "@/lib/engine/crowd";

/**
 * Insights — diff a previous itinerary against the re-optimized one and produce
 * a single, plain-language explanation of what changed and why. This is the
 * narrative layer over the deterministic engine.
 */

interface DiffMetrics {
  prevIds: Set<string>;
  nextIds: Set<string>;
  added: string[];
  removed: string[];
  minutesSaved: number;
  moneySaved: number;
  crowdAvoided: number;
  exposureAvoided: number;
}

/** Sum scheduled minutes (travel + dwell) across all days. */
function activeMinutes(itinerary: DayPlan[]): number {
  let total = 0;
  for (const day of itinerary) {
    for (const s of day.stops) {
      total += s.travelMinFromPrev + (s.departMin - s.arriveMin);
    }
  }
  return total;
}

/** Total crowd "exposure" = crowd intensity at each stop's arrival hour. */
function crowdExposure(itinerary: DayPlan[], poiMap: Map<string, POI>): number {
  let total = 0;
  for (const day of itinerary) {
    for (const s of day.stops) {
      const poi = poiMap.get(s.poiId);
      if (poi) total += crowdAt(poi, Math.floor(s.arriveMin / 60));
    }
  }
  return total;
}

/** Count outdoor stops that are NOT rain-friendly (exposure to rain). */
function rainExposure(itinerary: DayPlan[], poiMap: Map<string, POI>): number {
  let n = 0;
  for (const day of itinerary) {
    for (const s of day.stops) {
      const poi = poiMap.get(s.poiId);
      if (poi && poi.weatherSuitability.outdoor && !poi.weatherSuitability.rainOk)
        n++;
    }
  }
  return n;
}

function idsOf(itinerary: DayPlan[]): string[] {
  return itinerary.flatMap((d) => d.stops.map((s) => s.poiId));
}

function computeDiff(
  prev: GeneratedPlan,
  next: GeneratedPlan,
  poiMap: Map<string, POI>,
): DiffMetrics {
  const prevIds = new Set(idsOf(prev.itinerary));
  const nextIds = new Set(idsOf(next.itinerary));
  const added = [...nextIds].filter((id) => !prevIds.has(id));
  const removed = [...prevIds].filter((id) => !nextIds.has(id));

  const minutesSaved = Math.max(
    0,
    activeMinutes(prev.itinerary) - activeMinutes(next.itinerary),
  );
  const moneySaved = Math.max(
    0,
    prev.stats.totalSpendEstimate - next.stats.totalSpendEstimate,
  );
  const crowdAvoided = Math.max(
    0,
    crowdExposure(prev.itinerary, poiMap) - crowdExposure(next.itinerary, poiMap),
  );
  const exposureAvoided = Math.max(
    0,
    rainExposure(prev.itinerary, poiMap) - rainExposure(next.itinerary, poiMap),
  );

  return {
    prevIds,
    nextIds,
    added,
    removed,
    minutesSaved,
    moneySaved,
    crowdAvoided,
    exposureAvoided,
  };
}

/**
 * Produce the human-facing Insight for a re-optimization. `seq` keeps ids unique
 * across multiple optimizations within one trip.
 */
export function generateInsight(
  prev: GeneratedPlan,
  next: GeneratedPlan,
  trigger: DisruptionTrigger,
  forcedPoi: POI | null,
  poiMap: Map<string, POI>,
  seq: number,
): Insight {
  const d = computeDiff(prev, next, poiMap);
  const swaps = Math.max(d.added.length, d.removed.length);
  // Crowd avoided → an estimated number of minutes not spent in queues.
  const crowdMinutes = Math.round(d.crowdAvoided * 35);
  const minutesSaved = trigger === "crowded" ? Math.max(d.minutesSaved, crowdMinutes) : d.minutesSaved;

  let headline = "Re-optimized your day.";
  let detail = "Adjusted the plan to the new conditions.";

  switch (trigger) {
    case "rain": {
      const moved = d.exposureAvoided;
      headline = moved > 0 ? `Beat the rain — ${moved} stop${moved > 1 ? "s" : ""} moved indoors.` : "Rain-proofed your day.";
      detail =
        moved > 0
          ? `Swapped ${moved} exposed stop${moved > 1 ? "s" : ""} for rain-friendly picks and re-ordered the route to keep you dry.`
          : "Re-weighted toward sheltered, rain-ok spots so a shower won't derail you.";
      break;
    }
    case "crowded": {
      const firstMoved = poiMap.get(idsOf(next.itinerary)[0]);
      const name = firstMoved?.name ?? "your first stop";
      headline = `Dodged the crowds — saved ~${formatDuration(minutesSaved)}.`;
      detail = `Front-loaded busy spots like ${name} to early slots and pushed quieter ones later. Estimated ${formatDuration(minutesSaved)} less time in queues.`;
      break;
    }
    case "late": {
      const cut = d.removed.length;
      headline = cut > 0 ? `Trimmed ${cut} stop${cut > 1 ? "s" : ""} to get you back on track.` : "Tightened the day.";
      detail =
        cut > 0
          ? `Dropped the ${cut} lowest-impact stop${cut > 1 ? "s" : ""} and compacted the route. You reclaim about ${formatDuration(minutesSaved)}.`
          : `Compacted the route to reclaim about ${formatDuration(minutesSaved)}.`;
      break;
    }
    case "budget": {
      headline = d.moneySaved > 0 ? `Tightened the budget — saved ${formatINR(d.moneySaved)}.` : "Budget-tightened.";
      detail = `Capped pricey stops and re-picked higher-value alternatives. Estimated spend down by ${formatINR(d.moneySaved)}.`;
      break;
    }
    case "addMustSee": {
      const name = forcedPoi?.name ?? "your must-see";
      headline = `Squeezed in ${name}.`;
      detail = `Inserted ${name} and re-sequenced the day around it${swaps > 1 ? `, swapping out ${swaps - 1} lower-priority stop${swaps - 1 > 1 ? "s" : ""}` : ""}. The route stays tight.`;
      break;
    }
    case "accessible": {
      const dropped = d.removed.length;
      headline = dropped > 0 ? `Accessible mode — ${dropped} step-free swap${dropped > 1 ? "s" : ""}.` : "Switched to step-free routing.";
      detail = `Filtered to wheelchair-friendly stops only and re-ordered for the smoothest path.`;
      break;
    }
  }

  return {
    id: `${trigger}-${seq}`,
    trigger,
    headline,
    detail,
    minutesSaved,
    moneySaved: d.moneySaved,
    swaps,
  };
}

/** Short one-line summary for the trip's optimizationLog. */
export function insightSummary(insight: Insight): string {
  return insight.headline;
}
