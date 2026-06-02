import type {
  BudgetBreakdown,
  DestinationInfo,
  StayQuality,
  TripStay,
} from "@/types";
import { getDestinationInfo } from "@/lib/destination-info";

/**
 * Trip cost estimator — deterministic.
 *
 * Combines the destination's cost model with the chosen stay quality, nights
 * and traveller count, plus the per-person activity spend already computed from
 * the itinerary (sum of POI price estimates).
 *
 *   accommodation = pricePerNight(quality) × nights × rooms   (rooms = ⌈pax/2⌉)
 *   food          = foodPerDay(quality)    × days  × pax
 *   localTransport= transportPerDay        × days  × transportUnits
 *   activities    = perPersonActivitySpend × pax
 *   misc          = 8% buffer on the subtotal
 */
export function computeBudget(
  info: DestinationInfo,
  stay: TripStay,
  perPersonActivitySpend: number,
  days: number,
): BudgetBreakdown {
  const pax = Math.max(1, stay.travelers);
  const nights = Math.max(0, stay.nights);
  const tripDays = Math.max(1, days);
  const rooms = Math.max(1, Math.ceil(pax / 2));
  // Groups share rides; scale transport sub-linearly with party size.
  const transportUnits = Math.max(1, Math.ceil(pax / 3));

  const accommodation = info.stayPerNight[stay.quality] * nights * rooms;
  const food = info.foodPerDay[stay.quality] * tripDays * pax;
  const localTransport = info.localTransportPerDay * tripDays * transportUnits;
  const activities = Math.round(perPersonActivitySpend) * pax;

  const subtotal = accommodation + food + localTransport + activities;
  const misc = Math.round(subtotal * 0.08);
  const total = subtotal + misc;

  return {
    currency: info.currency,
    accommodation: Math.round(accommodation),
    food: Math.round(food),
    localTransport: Math.round(localTransport),
    activities: Math.round(activities),
    misc,
    total: Math.round(total),
    perPerson: Math.round(total / pax),
    perDay: Math.round(total / tripDays),
    travelers: pax,
    nights,
    rooms,
    stayQuality: stay.quality,
  };
}

/* ── Standalone analyzer (no DB / no itinerary needed) ────────────────── */

/**
 * Cost-of-living tiers for the standalone Budget Analyzer. Multipliers scale a
 * base (affordable, India-level) cost model so any typed location gets a
 * believable estimate. All base numbers are INR.
 */
export const COST_LEVELS: {
  key: string;
  label: string;
  mult: number;
  note: string;
}[] = [
  { key: "affordable", label: "Very affordable", mult: 1, note: "India, SE Asia, Egypt" },
  { key: "moderate", label: "Moderate", mult: 1.8, note: "E. Europe, Latin America, Turkey" },
  { key: "pricey", label: "Pricey", mult: 3.1, note: "W. Europe, USA, Japan, UAE" },
  { key: "luxury", label: "Very pricey", mult: 4.6, note: "Switzerland, Nordics, Singapore" },
];

/** Per-person, per-day sightseeing/activity spend by comfort level (INR base). */
export const ACTIVITY_PER_DAY: Record<StayQuality, number> = {
  low: 450,
  mid: 1000,
  high: 2200,
};

/** Build a cost-only DestinationInfo for a given cost-of-living multiplier. */
export function costModelForLevel(mult: number): DestinationInfo {
  const base = getDestinationInfo("__generic__");
  const s = (n: number) => Math.round(n * mult);
  return {
    ...base,
    stayPerNight: {
      low: s(base.stayPerNight.low),
      mid: s(base.stayPerNight.mid),
      high: s(base.stayPerNight.high),
    },
    foodPerDay: {
      low: s(base.foodPerDay.low),
      mid: s(base.foodPerDay.mid),
      high: s(base.foodPerDay.high),
    },
    localTransportPerDay: s(base.localTransportPerDay),
  };
}

/** Build a cost-only DestinationInfo from explicit per-night/-day numbers. */
export function infoFromCosts(c: {
  stayPerNight: Record<StayQuality, number>;
  foodPerDay: Record<StayQuality, number>;
  localTransportPerDay: number;
}): DestinationInfo {
  const base = getDestinationInfo("__generic__");
  return {
    ...base,
    stayPerNight: c.stayPerNight,
    foodPerDay: c.foodPerDay,
    localTransportPerDay: c.localTransportPerDay,
  };
}

export interface AnalyzeInput {
  /** Cost model (from a known city, or built from a cost level). */
  info: DestinationInfo;
  quality: StayQuality;
  days: number;
  travelers: number;
  /** Activity multiplier (1 for known cities; the cost-level mult otherwise). */
  activityMult: number;
  /** Explicit per-person activity spend (overrides the multiplier path). */
  activityPerPersonOverride?: number;
}

/** Run a standalone budget estimate. Nights default to days − 1 (≥ 1). */
export function analyzeBudget(input: AnalyzeInput): BudgetBreakdown {
  const days = Math.max(1, input.days);
  const nights = Math.max(1, days - 1);
  const stay: TripStay = {
    quality: input.quality,
    nights,
    travelers: input.travelers,
  };
  const activitiesPerPerson =
    input.activityPerPersonOverride !== undefined
      ? Math.round(input.activityPerPersonOverride)
      : Math.round(ACTIVITY_PER_DAY[input.quality] * input.activityMult * days);
  return computeBudget(input.info, stay, activitiesPerPerson, days);
}

/** The line items in display order, with labels — used by the budget UI. */
export function budgetLineItems(b: BudgetBreakdown): {
  key: keyof Pick<
    BudgetBreakdown,
    "accommodation" | "food" | "localTransport" | "activities" | "misc"
  >;
  label: string;
  value: number;
  color: string;
}[] {
  return [
    { key: "accommodation", label: "Stay", value: b.accommodation, color: "#C9755A" },
    { key: "food", label: "Food & drink", value: b.food, color: "#C2A15A" },
    { key: "localTransport", label: "Local transport", value: b.localTransport, color: "#6B8F71" },
    { key: "activities", label: "Activities & entry", value: b.activities, color: "#6E8AA3" },
    { key: "misc", label: "Buffer (8%)", value: b.misc, color: "#8A77A6" },
  ];
}
