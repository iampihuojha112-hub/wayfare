import type {
  BudgetTier,
  DisruptionTrigger,
  Interest,
  Pace,
  POICategory,
} from "@/types";

/** Brand. Swappable in one place. */
export const BRAND = {
  name: "Wayfare",
  tagline: "A trip that plans itself around reality.",
  subline: "We don't plan trips. We adapt them.",
} as const;

/** Cookie that anonymously identifies a traveler (httpOnly, uuid). */
export const TRAVELER_COOKIE = "wf_traveler";

/** Fixed id for the seeded demo traveler (powers a rich out-of-the-box dashboard). */
export const DEMO_TRAVELER_ID = "demo-traveler-0001";

/** Local currency for all price estimates in the seed data. */
export const CURRENCY = "₹";

/** Stops allocated per day, by pace. Drives generate.ts. */
export const STOPS_PER_DAY: Record<Pace, number> = {
  relaxed: 3,
  balanced: 4,
  packed: 6,
};

/** Day starts / ends, in minutes from midnight. */
export const DAY_START_MIN = 9 * 60; // 09:00
export const DAY_END_MIN = 21 * 60; // 21:00

/** Average ground speed (km/h) used to convert haversine distance → minutes. */
export const TRAVEL_SPEED_KMH = 22;
/** Friction multiplier (traffic, parking, walking-the-last-bit). */
export const TRAVEL_FRICTION = 1.25;

/** All selectable interests, with display labels + glyphs. */
export const INTERESTS: { value: Interest; label: string; emoji: string }[] = [
  { value: "heritage", label: "Heritage", emoji: "🏛️" },
  { value: "nature", label: "Nature", emoji: "🌿" },
  { value: "food", label: "Food", emoji: "🍜" },
  { value: "nightlife", label: "Nightlife", emoji: "🎶" },
  { value: "shopping", label: "Shopping", emoji: "🛍️" },
  { value: "adventure", label: "Adventure", emoji: "🪂" },
  { value: "art", label: "Art", emoji: "🎨" },
  { value: "relax", label: "Relax", emoji: "🌅" },
  { value: "spiritual", label: "Spiritual", emoji: "🕉️" },
];

export const PACES: { value: Pace; label: string; hint: string }[] = [
  { value: "relaxed", label: "Relaxed", hint: "3 stops / day" },
  { value: "balanced", label: "Balanced", hint: "4 stops / day" },
  { value: "packed", label: "Packed", hint: "6 stops / day" },
];

export const GROUPS = [
  { value: "solo", label: "Solo", emoji: "🧍" },
  { value: "couple", label: "Couple", emoji: "💑" },
  { value: "family", label: "Family", emoji: "👨‍👩‍👧" },
  { value: "friends", label: "Friends", emoji: "🧑‍🤝‍🧑" },
] as const;

export const BUDGET_TIERS: { value: BudgetTier; label: string; glyph: string }[] = [
  { value: 0, label: "Shoestring", glyph: "₹" },
  { value: 1, label: "Easy", glyph: "₹₹" },
  { value: 2, label: "Comfort", glyph: "₹₹₹" },
  { value: 3, label: "Lavish", glyph: "₹₹₹₹" },
];

/** Category → display + the warm palette dot color. */
export const CATEGORY_META: Record<
  POICategory,
  { label: string; color: string; emoji: string }
> = {
  heritage: { label: "Heritage", color: "#B07A3C", emoji: "🏛️" }, // muted ochre
  nature: { label: "Nature", color: "#6B8F71", emoji: "🌿" }, // sage
  food: { label: "Food", color: "#C9755A", emoji: "🍜" }, // clay
  nightlife: { label: "Nightlife", color: "#7A6E97", emoji: "🎶" }, // muted plum
  shopping: { label: "Shopping", color: "#B06A86", emoji: "🛍️" }, // dusty rose
  adventure: { label: "Adventure", color: "#5E8B86", emoji: "🪂" }, // muted teal
  art: { label: "Art", color: "#6E8AA3", emoji: "🎨" }, // muted blue
  relax: { label: "Relax", color: "#C2A15A", emoji: "🌅" }, // sand gold
  spiritual: { label: "Spiritual", color: "#8A77A6", emoji: "🕉️" }, // soft violet
};

export const POI_CATEGORIES = Object.keys(CATEGORY_META) as POICategory[];

/** Disruption chips shown on the trip page. Order matters for the demo. */
export const DISRUPTIONS: {
  trigger: DisruptionTrigger;
  label: string;
  emoji: string;
  blurb: string;
}[] = [
  { trigger: "rain", label: "Rain", emoji: "☔", blurb: "Shift indoors" },
  { trigger: "crowded", label: "Crowded now", emoji: "🚶", blurb: "Dodge the rush" },
  { trigger: "late", label: "Running late", emoji: "⏰", blurb: "Trim the day" },
  { trigger: "budget", label: "Tighten budget", emoji: "💸", blurb: "Cap the spend" },
  { trigger: "addMustSee", label: "Add a must-see", emoji: "⭐", blurb: "Squeeze it in" },
  { trigger: "accessible", label: "Accessible mode", emoji: "♿", blurb: "Step-free only" },
];

/** Crowd thresholds → semantic label/color. */
export function crowdLevel(value: number): {
  label: "low" | "mid" | "high";
  color: string;
} {
  if (value < 0.4) return { label: "low", color: "#6B8F71" }; // sage
  if (value < 0.7) return { label: "mid", color: "#C2A15A" }; // sand gold
  return { label: "high", color: "#C0654E" }; // muted clay-red
}
