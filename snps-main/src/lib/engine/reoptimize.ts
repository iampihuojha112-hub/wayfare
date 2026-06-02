import type {
  DisruptionTrigger,
  GeneratedPlan,
  Pace,
  POI,
  TripConstraints,
  TripMember,
  Vibe,
} from "@/types";
import { clamp } from "@/lib/utils";
import { generatePlan } from "@/lib/engine/generate";
import { vibeMatch } from "@/lib/engine/scoring";

/**
 * Live re-optimization.
 *
 * A disruption trigger maps to a constraint mutation; we then re-run the same
 * deterministic generator. Because generation is pure, the result is instant
 * and reproducible — the magic is honest.
 */

export interface ReoptimizeContext {
  allPois: POI[];
  destinationKey: string;
  days: number;
  vibe: Vibe;
  members?: TripMember[];
  /** The trip's current constraints (we mutate a copy). */
  constraints: TripConstraints;
  /** POI ids currently in the itinerary (so "add a must-see" picks a new one). */
  currentIds: string[];
}

export interface ReoptimizeResult {
  plan: GeneratedPlan;
  constraints: TripConstraints;
  trigger: DisruptionTrigger;
  /** The POI that "Add a must-see" forced in (for the insight text). */
  forcedPoi: POI | null;
}

/** One step down the pace ladder — used by "Running late". */
function easePace(pace: Pace): Pace {
  if (pace === "packed") return "balanced";
  if (pace === "balanced") return "relaxed";
  return "relaxed";
}

/** Apply a trigger to a constraints object, returning a new one. */
export function applyTrigger(
  constraints: TripConstraints,
  trigger: DisruptionTrigger,
): TripConstraints {
  const next: TripConstraints = { ...constraints };
  switch (trigger) {
    case "rain":
      next.rain = true;
      break;
    case "crowded":
      next.crowdAvoid = true;
      break;
    case "late":
      next.latePenalty = true;
      next.pace = easePace(next.pace);
      break;
    case "budget": {
      const current = next.budgetCap ?? 3;
      next.budgetCap = clamp(current - 1, 0, 3) as TripConstraints["budgetCap"];
      break;
    }
    case "accessible":
      next.accessibility = true;
      break;
    case "addMustSee":
      // No constraint change — handled via forcePoiId.
      break;
  }
  return next;
}

/**
 * Pick a fresh "must-see": the highest-rated, best-vibe-matching POI in the
 * destination that isn't already in the itinerary. Deterministic tie-breaks.
 */
export function pickMustSee(ctx: ReoptimizeContext): POI | null {
  const taken = new Set(ctx.currentIds);
  const pool = ctx.allPois
    .filter((p) => p.destinationKey === ctx.destinationKey && !taken.has(p.id))
    .filter((p) => !ctx.constraints.accessibility || p.accessibility.wheelchair);
  if (pool.length === 0) return null;
  return pool.sort((a, b) => {
    const sa = a.rating * 0.6 + vibeMatch(a, ctx.vibe) * 2;
    const sb = b.rating * 0.6 + vibeMatch(b, ctx.vibe) * 2;
    return sb - sa || a.id.localeCompare(b.id);
  })[0];
}

/** Run a full re-optimization for a trigger. */
export function reoptimize(
  ctx: ReoptimizeContext,
  trigger: DisruptionTrigger,
): ReoptimizeResult {
  const constraints = applyTrigger(ctx.constraints, trigger);

  let forcedPoi: POI | null = null;
  if (trigger === "addMustSee") {
    forcedPoi = pickMustSee({ ...ctx, constraints });
  }

  const plan = generatePlan(ctx.allPois, {
    destinationKey: ctx.destinationKey,
    title: "",
    days: ctx.days,
    vibe: ctx.vibe,
    members: ctx.members,
    constraints,
    forcePoiId: forcedPoi?.id,
  });

  return { plan, constraints: plan.constraints, trigger, forcedPoi };
}
