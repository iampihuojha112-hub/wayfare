import type {
  DayPlan,
  GeneratedPlan,
  GenerateInput,
  POI,
  TripConstraints,
  TripMember,
  TripStats,
  Vibe,
} from "@/types";
import { STOPS_PER_DAY } from "@/lib/constants";
import { clamp, round } from "@/lib/utils";
import { bestHour } from "@/lib/engine/crowd";
import {
  deriveWeights,
  memberSatisfaction,
  scorePOI,
} from "@/lib/engine/scoring";
import { sequenceDay } from "@/lib/engine/sequence";

/**
 * Full itinerary generation.
 *
 * Pipeline (all pure & deterministic):
 *   1. derive constraints + weights
 *   2. filter candidates by hard constraints (accessibility, budget cap)
 *   3. score every candidate, keep the top `stopsPerDay × days`
 *   4. split into geographically-coherent day clusters
 *   5. sequence each day (nearest-neighbour, time-windowed)
 *   6. compute stats, trip score, and per-member satisfaction
 */
export function generatePlan(allPois: POI[], input: GenerateInput): GeneratedPlan {
  const constraints = resolveConstraints(input);
  const weights = deriveWeights(constraints);
  const vibe = blendVibe(input.vibe, input.members);

  // 2. Hard filters.
  let candidates = allPois.filter((p) => p.destinationKey === input.destinationKey);
  if (constraints.accessibility) {
    candidates = candidates.filter((p) => p.accessibility.wheelchair);
  }
  if (constraints.budgetCap !== null) {
    candidates = candidates.filter((p) => p.priceTier <= constraints.budgetCap!);
  }

  // 3. Score + rank. Score each at its least-crowded hour for a fair compare.
  const ranked = candidates
    .map((poi) => ({
      poi,
      score: scorePOI(poi, {
        weights,
        vibe,
        constraints,
        hour: bestHour(poi),
      }),
    }))
    .sort((a, b) => b.score - a.score || a.poi.id.localeCompare(b.poi.id));

  const perDay = STOPS_PER_DAY[constraints.pace];
  const target = perDay * input.days;

  const selected: POI[] = [];
  const selectedIds = new Set<string>();

  // Force-include a must-see (used by the "Add a must-see" disruption).
  if (input.forcePoiId) {
    const forced = candidates.find((p) => p.id === input.forcePoiId);
    if (forced) {
      selected.push(forced);
      selectedIds.add(forced.id);
    }
  }

  for (const { poi } of ranked) {
    if (selected.length >= target) break;
    if (selectedIds.has(poi.id)) continue;
    selected.push(poi);
    selectedIds.add(poi.id);
  }

  // 4. Cluster into days by longitude so each day stays geographically tight.
  const clusters = clusterByDay(selected, input.days, perDay);

  // 5. Sequence each day.
  const itinerary: DayPlan[] = [];
  let totalDistanceKm = 0;
  const includedPois: POI[] = [];

  clusters.forEach((dayPois, dayIndex) => {
    const { stops, distanceKm } = sequenceDay(dayPois, constraints);
    totalDistanceKm += distanceKm;
    const byId = new Map(dayPois.map((p) => [p.id, p]));
    for (const s of stops) {
      const p = byId.get(s.poiId);
      if (p) includedPois.push(p);
    }
    itinerary.push({ dayIndex, stops });
  });

  // 6. Stats + score + satisfaction.
  const stats = computeStats(includedPois, totalDistanceKm);
  const score = computeTripScore(includedPois, weights, vibe, constraints);
  const members = computeMembers(includedPois, input.members, constraints);

  return { itinerary, score, stats, members, constraints };
}

/** Default constraints derive from the vibe; explicit ones override. */
export function resolveConstraints(input: GenerateInput): TripConstraints {
  return {
    rain: false,
    crowdAvoid: false,
    latePenalty: false,
    budgetCap: null,
    accessibility: false,
    pace: input.vibe.pace,
    ...input.constraints,
  };
}

/** Merge member interests into a single representative vibe for scoring. */
export function blendVibe(primary: Vibe, members?: TravelerBlend): Vibe {
  if (!members || members.length === 0) return primary;
  const interests = new Set(primary.interests);
  let minBudget = primary.budget;
  for (const m of members) {
    for (const i of m.vibe.interests) interests.add(i);
    minBudget = Math.min(minBudget, m.vibe.budget) as Vibe["budget"];
  }
  return {
    ...primary,
    interests: Array.from(interests),
    budget: minBudget,
  };
}

type TravelerBlend = Pick<TripMember, "name" | "vibe">[];

/** Split POIs into `days` longitude-ordered chunks of up to `perDay`. */
function clusterByDay(pois: POI[], days: number, perDay: number): POI[][] {
  const sorted = [...pois].sort(
    (a, b) => a.coords.coordinates[0] - b.coords.coordinates[0],
  );
  const clusters: POI[][] = Array.from({ length: days }, () => []);
  sorted.forEach((poi, i) => {
    const day = Math.min(days - 1, Math.floor(i / perDay));
    clusters[day].push(poi);
  });
  return clusters;
}

function computeStats(pois: POI[], distanceKm: number): TripStats {
  const categoryBreakdown: Record<string, number> = {};
  let spend = 0;
  for (const p of pois) {
    categoryBreakdown[p.category] = (categoryBreakdown[p.category] ?? 0) + 1;
    spend += p.priceEstimate;
  }
  return {
    totalDistanceKm: round(distanceKm, 1),
    totalSpendEstimate: Math.round(spend),
    poiCount: pois.length,
    categoryBreakdown,
  };
}

/** Trip score 0-100 — average desirability lightly penalised for travel. */
function computeTripScore(
  pois: POI[],
  weights: ReturnType<typeof deriveWeights>,
  vibe: Vibe,
  constraints: TripConstraints,
): number {
  if (pois.length === 0) return 0;
  let sum = 0;
  for (const poi of pois) {
    const raw = scorePOI(poi, { weights, vibe, constraints, hour: bestHour(poi) });
    // raw roughly in [-1,3] → normalise to [0,1]
    sum += clamp((raw + 1) / 4, 0, 1);
  }
  const avg = sum / pois.length;
  return Math.round(clamp(avg * 100, 0, 100));
}

function computeMembers(
  pois: POI[],
  members: TravelerBlend | undefined,
  constraints: TripConstraints,
): TripMember[] {
  if (!members || members.length === 0) return [];
  return members.map((m) => ({
    name: m.name,
    vibe: m.vibe,
    satisfaction: memberSatisfaction(pois, m.vibe, constraints),
  }));
}
