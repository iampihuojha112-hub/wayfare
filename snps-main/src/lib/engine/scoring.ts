import type {
  POI,
  ScoringWeights,
  TripConstraints,
  Vibe,
} from "@/types";
import { clamp } from "@/lib/utils";
import { crowdFit } from "@/lib/engine/crowd";

/**
 * Scoring — pure, deterministic desirability of a POI for a given vibe +
 * constraints. The headline formula (from the spec):
 *
 *   score = vibeMatch · Wv
 *         + crowdFit  · Wc
 *         + weatherFit· Ww
 *         + ratingNorm· Wr
 *         − travelCost· Wt        ← applied by the sequencer, not here
 *         − priceTier · Wb
 *
 * `deriveWeights` turns the trip's constraints into the weight vector, so a
 * disruption (e.g. "Rain") simply re-weights and the same scorer reacts.
 */

/** Base weights for a neutral trip. */
const BASE_WEIGHTS: ScoringWeights = {
  vibe: 1.0,
  crowd: 0.5,
  weather: 0.4,
  rating: 0.5,
  travel: 0.35,
  budget: 0.4,
};

/** Translate live constraints into scorer weights. */
export function deriveWeights(constraints: TripConstraints): ScoringWeights {
  const w: ScoringWeights = { ...BASE_WEIGHTS };
  if (constraints.rain) w.weather = 1.4; // strongly prefer rain-friendly places
  if (constraints.crowdAvoid) w.crowd = 1.5; // strongly prefer quiet slots
  if (constraints.budgetCap !== null) w.budget = 1.2; // money matters more
  if (constraints.latePenalty) w.travel = 0.6; // value tighter routes
  return w;
}

/** Fraction of the vibe's interests this POI satisfies, in [0,1]. */
export function vibeMatch(poi: POI, vibe: Vibe): number {
  if (vibe.interests.length === 0) return 0.5;
  const tagSet = new Set<string>(poi.vibeTags);
  let hits = 0;
  for (const interest of vibe.interests) if (tagSet.has(interest)) hits++;
  // Category itself counts as a strong signal.
  const categoryHit = vibe.interests.includes(poi.category) ? 1 : 0;
  const tagScore = hits / vibe.interests.length;
  return clamp(0.65 * tagScore + 0.35 * categoryHit, 0, 1);
}

/** Weather suitability in [0,1] given the rain constraint. */
export function weatherFit(poi: POI, constraints: TripConstraints): number {
  if (!constraints.rain) return 1; // dry day — everywhere is fine
  if (!poi.weatherSuitability.outdoor) return 1; // indoor: unaffected
  return poi.weatherSuitability.rainOk ? 0.7 : 0.15; // exposed & not rain-ok
}

/** Normalised price penalty in [0,1] (higher tier = bigger penalty). */
export function priceFit(poi: POI): number {
  return poi.priceTier / 3;
}

export interface ScoreContext {
  weights: ScoringWeights;
  vibe: Vibe;
  constraints: TripConstraints;
  /** Hour-of-day the POI would be visited (for crowdFit). */
  hour: number;
}

/**
 * Desirability score (travel cost excluded — the sequencer applies that as it
 * knows the actual route). Returned roughly in [-1, 3]; only relative order
 * matters for selection.
 */
export function scorePOI(poi: POI, ctx: ScoreContext): number {
  const { weights: w, vibe, constraints, hour } = ctx;
  const v = vibeMatch(poi, vibe) * w.vibe;
  const c = crowdFit(poi, hour) * w.crowd;
  const we = weatherFit(poi, constraints) * w.weather;
  const r = (poi.rating / 5) * w.rating;
  const b = priceFit(poi) * w.budget;
  return v + c + we + r - b;
}

/** Per-member satisfaction (0-100) with a finished itinerary's POIs. */
export function memberSatisfaction(
  pois: POI[],
  vibe: Vibe,
  constraints: TripConstraints,
): number {
  if (pois.length === 0) return 0;
  let total = 0;
  for (const poi of pois) {
    const vm = vibeMatch(poi, vibe);
    const budgetOk =
      constraints.budgetCap === null || poi.priceTier <= constraints.budgetCap
        ? 1
        : 0.5;
    total += clamp(0.7 * vm + 0.3 * (poi.rating / 5), 0, 1) * budgetOk;
  }
  return Math.round((total / pois.length) * 100);
}
