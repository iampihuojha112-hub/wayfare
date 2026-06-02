import type { Destination, DestinationInfo, StayQuality } from "@/types";
import { WORLD, type WorldDest } from "@/lib/world-data";

/**
 * Deterministic travel knowledge per destination — costs, climate, where to
 * stay, essentials and packing. Powers the budget estimator, weather/best-time
 * card, accommodation suggestions and the trip checklist. No network needed;
 * studio-added destinations fall back to a sensible generated profile.
 *
 * All money is in the destination's local currency (see `currency`).
 */
export const DESTINATION_INFO: Record<string, DestinationInfo> = {
  goa: {
    currency: "INR",
    stayPerNight: { low: 1400, mid: 3800, high: 9500 },
    foodPerDay: { low: 600, mid: 1400, high: 3200 },
    localTransportPerDay: 900,
    climate: {
      summary:
        "Tropical and humid. Dry, breezy winters are glorious; the monsoon (Jun–Sep) is lush but wet.",
      bestMonths: [11, 12, 1, 2],
      shoulderMonths: [3, 10],
      avoidMonths: [6, 7, 8, 9],
      avgHighC: 31,
      avgLowC: 23,
    },
    areas: [
      { name: "North Goa (Anjuna / Vagator)", vibe: "Nightlife & cafés", priceTier: 1, note: "Buzzy beaches, markets and sunset bars — best for first-timers." },
      { name: "Panjim & Fontainhas", vibe: "Heritage & food", priceTier: 1, note: "Portuguese lanes, galleries and the river — central and walkable." },
      { name: "South Goa (Palolem / Agonda)", vibe: "Quiet & scenic", priceTier: 2, note: "Calmer sands and boutique stays for a slower trip." },
    ],
    essentials: {
      language: "Konkani & English widely spoken; Hindi understood.",
      transport: "Rent a scooter or use Goa Miles / cabs; distances are short but spread out.",
      sim: "Airtel or Jio prepaid at the airport; strong 4G coastwide.",
      safety: "Very safe; mind strong currents and avoid unmarked swim zones.",
      visa: "e-Visa available for most nationalities via the India portal.",
      bestFor: ["Beaches", "Nightlife", "Seafood", "Couples"],
    },
    packing: [
      "Light cottons & swimwear",
      "Reef-safe sunscreen (SPF 50)",
      "A light rain shell (off-season)",
      "Flip-flops + one nicer pair",
      "Power bank & universal adapter",
    ],
  },

  jaipur: {
    currency: "INR",
    stayPerNight: { low: 1200, mid: 3200, high: 8500 },
    foodPerDay: { low: 500, mid: 1100, high: 2600 },
    localTransportPerDay: 700,
    climate: {
      summary:
        "Hot semi-arid. Winters are crisp and ideal; summers (Apr–Jun) are scorching; a short monsoon brings relief.",
      bestMonths: [11, 12, 1, 2],
      shoulderMonths: [3, 10],
      avoidMonths: [4, 5, 6],
      avgHighC: 34,
      avgLowC: 18,
    },
    areas: [
      { name: "Pink City (Walled City)", vibe: "Heritage & bazaars", priceTier: 1, note: "Steps from Hawa Mahal and the markets — atmospheric but busy." },
      { name: "C-Scheme / Civil Lines", vibe: "Modern & leafy", priceTier: 2, note: "Cafés, boutiques and calmer streets; great mid-range base." },
      { name: "Amer / Kukas (outskirts)", vibe: "Palace stays", priceTier: 3, note: "Heritage havelis and resorts near Amber Fort for a splurge." },
    ],
    essentials: {
      language: "Hindi & Rajasthani; English in hotels and tourist spots.",
      transport: "Autos and Uber/Ola; agree fares or use the meter. Walk the old city.",
      sim: "Prepaid SIMs at the airport or any store with your passport.",
      safety: "Generally safe; the usual care in crowded bazaars and at night.",
      visa: "e-Visa available for most nationalities via the India portal.",
      bestFor: ["Forts & palaces", "Shopping", "Photography", "Families"],
    },
    packing: [
      "Breathable layers + a scarf for sun/temples",
      "Comfortable walking shoes",
      "Sunhat & high-SPF sunscreen",
      "Refillable water bottle",
      "Modest cover-ups for religious sites",
    ],
  },

  bangalore: {
    currency: "INR",
    stayPerNight: { low: 1600, mid: 4200, high: 10500 },
    foodPerDay: { low: 600, mid: 1500, high: 3500 },
    localTransportPerDay: 1000,
    climate: {
      summary:
        "Mild year-round thanks to the plateau. Pleasant most of the year; brief afternoon showers in the monsoon.",
      bestMonths: [10, 11, 12, 1, 2],
      shoulderMonths: [3, 9],
      avoidMonths: [4, 5],
      avgHighC: 29,
      avgLowC: 19,
    },
    areas: [
      { name: "Indiranagar", vibe: "Cafés & breweries", priceTier: 2, note: "Trendy, walkable, full of restaurants and bars — top pick." },
      { name: "MG Road / Church Street", vibe: "Central & lively", priceTier: 2, note: "Shopping, nightlife and metro access in the heart of town." },
      { name: "Jayanagar / Basavanagudi", vibe: "Leafy & traditional", priceTier: 1, note: "Old-Bangalore charm, parks and legendary South-Indian food." },
    ],
    essentials: {
      language: "Kannada; English & Hindi widely spoken.",
      transport: "Namma Metro + Uber/Ola; traffic is heavy, plan buffers.",
      sim: "Prepaid SIMs everywhere; excellent connectivity.",
      safety: "Very safe and cosmopolitan; standard city precautions.",
      visa: "e-Visa available for most nationalities via the India portal.",
      bestFor: ["Food & coffee", "Craft beer", "Parks", "Day trips"],
    },
    packing: [
      "Light layers + a sweater for evenings",
      "Compact umbrella (monsoon)",
      "Comfortable shoes for walking",
      "Reusable coffee cup",
      "Adapter & power bank",
    ],
  },
};

/** Month indexes → short names, for UI. */
export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Fast lookup of the 60+ world destinations by key. */
const WORLD_MAP = new Map<string, WorldDest>(WORLD.map((d) => [d.key, d]));

/** India-base cost model; scaled by a destination's `costMult`. */
const BASE_STAY: Record<StayQuality, number> = { low: 1400, mid: 3800, high: 9000 };
const BASE_FOOD: Record<StayQuality, number> = { low: 600, mid: 1400, high: 3000 };
const BASE_TRANSPORT = 800;

const GENERIC_PACKING = [
  "Weather-appropriate layers",
  "Comfortable walking shoes",
  "Sunscreen & a hat",
  "Reusable water bottle",
  "Universal adapter & power bank",
];

/** Build full destination info from a compact world entry. */
function infoFromWorld(d: WorldDest): DestinationInfo {
  const m = d.costMult;
  const tier = (m >= 3 ? 2 : m >= 1.8 ? 1 : 0) as 0 | 1 | 2;
  return {
    currency: "INR",
    stayPerNight: {
      low: Math.round(BASE_STAY.low * m),
      mid: Math.round(BASE_STAY.mid * m),
      high: Math.round(BASE_STAY.high * m),
    },
    foodPerDay: {
      low: Math.round(BASE_FOOD.low * m),
      mid: Math.round(BASE_FOOD.mid * m),
      high: Math.round(BASE_FOOD.high * m),
    },
    localTransportPerDay: Math.round(BASE_TRANSPORT * m),
    climate: {
      summary: d.climate,
      bestMonths: d.bestMonths,
      shoulderMonths: [],
      avoidMonths: [],
      avgHighC: d.highC,
      avgLowC: d.lowC,
    },
    areas: [
      { name: `Central ${d.name}`, vibe: "Central & convenient", priceTier: Math.min(3, tier + 1) as 0 | 1 | 2 | 3, note: `Walkable base near ${d.name}'s main sights.` },
      { name: "Historic quarter", vibe: "Heritage & character", priceTier: tier, note: "Atmospheric old lanes, cafés and markets." },
      { name: "Modern district", vibe: "Newer & quiet", priceTier: Math.min(3, tier + 1) as 0 | 1 | 2 | 3, note: "Contemporary stays on calmer streets." },
    ],
    essentials: {
      language: d.language,
      transport: "Ride-hailing apps, metro or taxis; the centre is walkable.",
      sim: "Grab a local prepaid SIM or eSIM on arrival.",
      safety: "Generally safe for travelers — take normal city precautions.",
      visa: "Check entry/visa requirements for your nationality before you travel.",
      bestFor: d.bestFor,
    },
    packing: GENERIC_PACKING,
  };
}

/** All recognizable destinations (rich built-ins + the 60 world cities). */
export const KNOWN_DESTINATIONS: { key: string; name: string }[] = [
  { key: "goa", name: "Goa" },
  { key: "jaipur", name: "Jaipur" },
  { key: "bangalore", name: "Bangalore" },
  ...WORLD.map((d) => ({ key: d.key, name: d.name })),
];

/**
 * Match a free-text location against any known city (case-insensitive),
 * preferring exact key/name matches over loose "contains" matches.
 */
export function findKnownDestination(
  text: string,
): { key: string; name: string; info: DestinationInfo } | null {
  const q = text.trim().toLowerCase();
  if (!q) return null;
  const exact = KNOWN_DESTINATIONS.find(
    (d) => d.key === q || d.name.toLowerCase() === q,
  );
  const hit =
    exact ??
    KNOWN_DESTINATIONS.find((d) => {
      const n = d.name.toLowerCase().replace(/\s*\(.*\)\s*/, "").trim();
      return n.length >= 4 && q.includes(n);
    });
  return hit ? { key: hit.key, name: hit.name, info: getDestinationInfo(hit.key) } : null;
}

/**
 * Get the info for a destination: rich built-ins first, then the 60 world
 * cities, then a sensible synthesized fallback for studio-added places.
 */
export function getDestinationInfo(
  key: string,
  destination?: Destination | null,
): DestinationInfo {
  const known = DESTINATION_INFO[key];
  if (known) return known;

  const world = WORLD_MAP.get(key);
  if (world) return infoFromWorld(world);

  const tags = destination?.tags ?? [];
  const has = (t: string) => tags.includes(t);
  const tier = has("luxury") ? 1.6 : has("budget") ? 0.7 : 1;

  return {
    currency: "INR",
    stayPerNight: {
      low: Math.round(1400 * tier),
      mid: Math.round(3800 * tier),
      high: Math.round(9000 * tier),
    },
    foodPerDay: {
      low: Math.round(600 * tier),
      mid: Math.round(1400 * tier),
      high: Math.round(3000 * tier),
    },
    localTransportPerDay: 800,
    climate: {
      summary:
        "Comfortable for most of the year; check a live forecast before you pack.",
      bestMonths: [10, 11, 12, 1, 2],
      shoulderMonths: [3, 9],
      avoidMonths: [5, 6],
      avgHighC: 31,
      avgLowC: 20,
    },
    areas: [
      { name: "City centre", vibe: "Central & convenient", priceTier: 1, note: "Walkable base close to the main sights." },
      { name: "Old quarter", vibe: "Heritage & character", priceTier: 1, note: "Atmospheric lanes, markets and cafés." },
      { name: "Uptown", vibe: "Modern & quiet", priceTier: 2, note: "Newer stays, leafy and calm." },
    ],
    essentials: {
      language: "English widely understood in tourist areas.",
      transport: "Ride-hailing apps and local cabs; rent for day trips.",
      sim: "Local prepaid SIM at the airport with your passport.",
      safety: "Generally safe; take normal travel precautions.",
      visa: "Check entry requirements for your nationality before travel.",
      bestFor: tags.length ? tags.slice(0, 4).map(cap) : ["Sightseeing"],
    },
    packing: [
      "Weather-appropriate layers",
      "Comfortable walking shoes",
      "Sunscreen & a hat",
      "Reusable water bottle",
      "Universal adapter & power bank",
    ],
  };
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
