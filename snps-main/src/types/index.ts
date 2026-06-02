/**
 * Wayfare — shared domain types.
 *
 * These are the single source of truth for the shapes that flow between the
 * deterministic engine, the server actions, the API route handlers and the UI.
 * Mongoose models, Zod schemas and React components all conform to these.
 */

// ─── Vibe profile ──────────────────────────────────────────────────────────

export type Pace = "relaxed" | "balanced" | "packed";

export type Group = "solo" | "couple" | "family" | "friends";

export type Interest =
  | "heritage"
  | "nature"
  | "food"
  | "nightlife"
  | "shopping"
  | "adventure"
  | "art"
  | "relax"
  | "spiritual";

export type BudgetTier = 0 | 1 | 2 | 3;

export interface Vibe {
  pace: Pace;
  interests: Interest[];
  budget: BudgetTier;
  group: Group;
}

// ─── POI categories ────────────────────────────────────────────────────────

export type POICategory =
  | "heritage"
  | "nature"
  | "food"
  | "nightlife"
  | "shopping"
  | "adventure"
  | "art"
  | "relax"
  | "spiritual";

// ─── Geo ───────────────────────────────────────────────────────────────────

export interface LngLat {
  lng: number;
  lat: number;
}

/** GeoJSON Point as stored on a POI (coordinates are [lng, lat]). */
export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

// ─── Content entities ──────────────────────────────────────────────────────

export interface Destination {
  key: string;
  name: string;
  country: string;
  center: LngLat;
  heroImage: string;
  summary: string;
  tags: string[];
  isActive: boolean;
}

export interface POI {
  /** Stable string id (Mongo _id stringified) used by the engine + UI. */
  id: string;
  destinationKey: string;
  name: string;
  category: POICategory;
  coords: GeoPoint;
  vibeTags: Interest[];
  avgVisitMinutes: number;
  priceTier: BudgetTier;
  priceEstimate: number;
  openHour: number;
  closeHour: number;
  /** 24 floats in [0,1], crowd intensity by hour-of-day. */
  crowdByHour: number[];
  weatherSuitability: { outdoor: boolean; rainOk: boolean };
  accessibility: { wheelchair: boolean };
  rating: number;
  image: string;
  summary: string;
}

// ─── Stay, budget, destination knowledge ─────────────────────────────────────

export type StayQuality = "low" | "mid" | "high";

export interface TripStay {
  quality: StayQuality;
  nights: number;
  travelers: number;
}

/** A fully itemised cost estimate for a trip, in the destination's currency. */
export interface BudgetBreakdown {
  currency: string; // ISO code, e.g. "INR"
  accommodation: number;
  food: number;
  localTransport: number;
  activities: number;
  misc: number;
  total: number;
  perPerson: number;
  perDay: number;
  travelers: number;
  nights: number;
  rooms: number;
  stayQuality: StayQuality;
}

/** Static, deterministic travel knowledge for a destination. */
export interface DestinationInfo {
  currency: string;
  stayPerNight: Record<StayQuality, number>;
  foodPerDay: Record<StayQuality, number>;
  localTransportPerDay: number;
  climate: {
    summary: string;
    bestMonths: number[]; // 1–12
    shoulderMonths: number[];
    avoidMonths: number[];
    avgHighC: number;
    avgLowC: number;
  };
  areas: { name: string; vibe: string; priceTier: BudgetTier; note: string }[];
  essentials: {
    language: string;
    transport: string;
    sim: string;
    safety: string;
    visa: string;
    bestFor: string[];
  };
  packing: string[];
}

// ─── Trip ──────────────────────────────────────────────────────────────────

export type TripStatus = "draft" | "active" | "completed";

/**
 * Engine constraint weights + caps. Every disruption trigger maps to a mutation
 * of this object; the scorer reads it verbatim. Pure data, fully serializable.
 */
export interface TripConstraints {
  /** Bias toward rain-friendly / indoor POIs. */
  rain: boolean;
  /** Bias away from currently-crowded POIs. */
  crowdAvoid: boolean;
  /** Trim stops to recover from running late. */
  latePenalty: boolean;
  /** Hard cap on per-stop price tier (0-3); null = no cap. */
  budgetCap: BudgetTier | null;
  /** Only include wheelchair-accessible POIs. */
  accessibility: boolean;
  /** Pace drives stops-per-day. */
  pace: Pace;
}

export interface Stop {
  poiId: string;
  order: number;
  /** Minutes from midnight (e.g. 9:00 = 540). */
  arriveMin: number;
  departMin: number;
  travelMinFromPrev: number;
  note: string;
}

export interface DayPlan {
  dayIndex: number;
  stops: Stop[];
}

export interface TripStats {
  totalDistanceKm: number;
  totalSpendEstimate: number;
  poiCount: number;
  categoryBreakdown: Record<string, number>;
}

export interface TripMember {
  name: string;
  vibe: Vibe;
  /** 0-100 satisfaction with the blended itinerary. */
  satisfaction: number;
}

/** A member as supplied to the engine (satisfaction is computed, not given). */
export type TripMemberInput = Pick<TripMember, "name" | "vibe">;

export interface OptimizationLogEntry {
  at: string;
  trigger: DisruptionTrigger;
  summary: string;
}

export interface Trip {
  id: string;
  travelerId: string;
  destinationKey: string;
  title: string;
  days: number;
  vibeSnapshot: Vibe;
  status: TripStatus;
  constraints: TripConstraints;
  itinerary: DayPlan[];
  score: number;
  stats: TripStats;
  stay: TripStay;
  budget: BudgetBreakdown;
  members: TripMember[];
  optimizationLog: OptimizationLogEntry[];
  createdAt: string;
  updatedAt: string;
}

// ─── Live re-optimize ──────────────────────────────────────────────────────

export type DisruptionTrigger =
  | "rain"
  | "crowded"
  | "late"
  | "budget"
  | "addMustSee"
  | "accessible";

/** Human-readable diff the engine produces after a re-optimization. */
export interface Insight {
  id: string;
  trigger: DisruptionTrigger;
  headline: string;
  detail: string;
  minutesSaved: number;
  moneySaved: number;
  swaps: number;
}

// ─── Engine I/O ────────────────────────────────────────────────────────────

/** Weights consumed by the scorer; derived from constraints + vibe. */
export interface ScoringWeights {
  vibe: number;
  crowd: number;
  weather: number;
  rating: number;
  travel: number;
  budget: number;
}

export interface GenerateInput {
  destinationKey: string;
  title: string;
  days: number;
  vibe: Vibe;
  members?: TripMemberInput[];
  /** Optional starting constraints (defaults derive from vibe). */
  constraints?: Partial<TripConstraints>;
  /** Force-include this POI id (used by "Add a must-see"). */
  forcePoiId?: string;
}

/** What the engine returns — itinerary + derived analytics. */
export interface GeneratedPlan {
  itinerary: DayPlan[];
  score: number;
  stats: TripStats;
  members: TripMember[];
  constraints: TripConstraints;
}

// ─── API result envelopes ──────────────────────────────────────────────────

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// ─── Analytics ─────────────────────────────────────────────────────────────

export interface TravelerAnalytics {
  trips: number;
  placesVisited: number;
  totalDistanceKm: number;
  totalSpendEstimate: number;
  timeByCategory: { category: string; minutes: number }[];
  spendByTrip: { trip: string; spend: number }[];
  visitedPoints: { name: string; lng: number; lat: number; category: string }[];
  recaps: TripRecap[];
}

export interface TripRecap {
  id: string;
  title: string;
  destinationKey: string;
  days: number;
  poiCount: number;
  distanceKm: number;
  spend: number;
  topCategory: string;
  score: number;
  status: TripStatus;
}
