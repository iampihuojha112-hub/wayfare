/**
 * Wayfare seed — idempotent demo data.
 *
 * Loads MONGODB_URI from .env.local (no dotenv dependency), clears the
 * collections, inserts 3 destinations + ~16 POIs each, a demo traveler, and
 * two engine-generated COMPLETED trips so /dashboard is rich out of the box.
 *
 *   pnpm seed
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import { DestinationModel } from "@/models/Destination";
import { POIModel } from "@/models/POI";
import { TravelerProfileModel } from "@/models/TravelerProfile";
import { TripModel } from "@/models/Trip";
import { buildCrowdCurve } from "@/lib/engine/crowd";
import { generatePlan } from "@/lib/engine/generate";
import { serializePOI } from "@/lib/serialize";
import { getDestinationInfo } from "@/lib/destination-info";
import { computeBudget } from "@/lib/budget";
import { DEMO_TRAVELER_ID } from "@/lib/constants";
import { WORLD, type WorldDest, type WorldPOI } from "@/lib/world-data";
import type { POICategory, StayQuality, TripStay, Vibe } from "@/types";

/* ── Minimal .env.local loader ────────────────────────────────────────── */
function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const raw of readFileSync(path, "utf8").split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      const value = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key] && value) process.env[key] = value;
    }
  }
}
loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error(
    "\n✗ MONGODB_URI is not set. Add it to .env.local before seeding.\n",
  );
  process.exit(1);
}

const DEMO_TRAVELER = DEMO_TRAVELER_ID;

/* ── Image pools (Unsplash CDN; SmartImage gracefully falls back) ─────── */
const IMG: Record<POICategory, string> = {
  heritage: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=70",
  nature: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=70",
  food: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=70",
  nightlife: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=70",
  shopping: "https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=800&q=70",
  adventure: "https://images.unsplash.com/photo-1533692328991-08159ff19fca?auto=format&fit=crop&w=800&q=70",
  art: "https://images.unsplash.com/photo-1545989253-02cc26577f88?auto=format&fit=crop&w=800&q=70",
  relax: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=70",
  spiritual: "https://images.unsplash.com/photo-1545126178-862cc5f4e1b9?auto=format&fit=crop&w=800&q=70",
};

interface SeedPOI {
  name: string;
  category: POICategory;
  lng: number;
  lat: number;
  vibeTags: POICategory[];
  avgVisitMinutes: number;
  priceTier: 0 | 1 | 2 | 3;
  priceEstimate: number;
  openHour: number;
  closeHour: number;
  outdoor: boolean;
  rainOk: boolean;
  wheelchair: boolean;
  rating: number;
  summary: string;
  image?: string;
}

/* ── World destination builders ───────────────────────────────────────── */

/** Hero image pool (cycled by index; SmartImage falls back to a gradient). */
const HERO_POOL = [
  "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1538970272646-f61fabb3a8a2?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1500835556837-99ac94a94552?auto=format&fit=crop&w=1200&q=70",
  "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=1200&q=70",
];

/** Per-category POI defaults so world POIs need only the essentials. */
const CAT_DEFAULTS: Record<
  POICategory,
  { open: number; close: number; minutes: number; outdoor: boolean; rainOk: boolean }
> = {
  heritage: { open: 9, close: 18, minutes: 90, outdoor: true, rainOk: false },
  nature: { open: 6, close: 19, minutes: 90, outdoor: true, rainOk: false },
  food: { open: 9, close: 23, minutes: 75, outdoor: false, rainOk: true },
  nightlife: { open: 18, close: 23, minutes: 110, outdoor: false, rainOk: true },
  shopping: { open: 10, close: 21, minutes: 75, outdoor: false, rainOk: true },
  adventure: { open: 8, close: 18, minutes: 150, outdoor: true, rainOk: false },
  art: { open: 10, close: 18, minutes: 80, outdoor: false, rainOk: true },
  relax: { open: 8, close: 20, minutes: 70, outdoor: true, rainOk: false },
  spiritual: { open: 6, close: 20, minutes: 50, outdoor: false, rainOk: true },
};

const BASE_PRICE_BY_TIER = [0, 600, 1500, 3500];

function buildWorldDestDoc(d: WorldDest, index: number) {
  return {
    key: d.key,
    name: d.name,
    country: d.country,
    center: { lng: d.lng, lat: d.lat },
    heroImage: HERO_POOL[index % HERO_POOL.length],
    summary: d.summary,
    tags: d.tags,
    isActive: true,
  };
}

function buildWorldPOIDoc(destinationKey: string, p: WorldPOI, costMult: number) {
  const [name, category, lat, lng, rating, summary, priceTier = 1] = p;
  const def = CAT_DEFAULTS[category];
  const wheelchair = category !== "adventure" && category !== "nature";
  return {
    destinationKey,
    name,
    category,
    coords: { type: "Point" as const, coordinates: [lng, lat] },
    vibeTags: [category],
    avgVisitMinutes: def.minutes,
    priceTier,
    priceEstimate: Math.round((BASE_PRICE_BY_TIER[priceTier] ?? 600) * costMult),
    openHour: def.open,
    closeHour: def.close,
    crowdByHour: buildCrowdCurve(`${destinationKey}:${name}`, category),
    weatherSuitability: { outdoor: def.outdoor, rainOk: def.rainOk },
    accessibility: { wheelchair },
    rating,
    image: IMG[category],
    summary,
  };
}

function buildPOIDoc(destinationKey: string, p: SeedPOI) {
  return {
    destinationKey,
    name: p.name,
    category: p.category,
    coords: { type: "Point" as const, coordinates: [p.lng, p.lat] },
    vibeTags: p.vibeTags,
    avgVisitMinutes: p.avgVisitMinutes,
    priceTier: p.priceTier,
    priceEstimate: p.priceEstimate,
    openHour: p.openHour,
    closeHour: p.closeHour,
    crowdByHour: buildCrowdCurve(`${destinationKey}:${p.name}`, p.category),
    weatherSuitability: { outdoor: p.outdoor, rainOk: p.rainOk },
    accessibility: { wheelchair: p.wheelchair },
    rating: p.rating,
    image: p.image ?? IMG[p.category],
    summary: p.summary,
  };
}

/* ── Destinations ─────────────────────────────────────────────────────── */
const DESTINATIONS = [
  {
    key: "goa",
    name: "Goa",
    country: "India",
    center: { lng: 73.8278, lat: 15.4989 },
    heroImage:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=70",
    summary:
      "Sun-bleached forts, palm-fringed beaches, late-night shacks and a café culture that never quite wakes up before noon.",
    tags: ["beach", "food", "nightlife", "heritage"],
    isActive: true,
  },
  {
    key: "jaipur",
    name: "Jaipur",
    country: "India",
    center: { lng: 75.7873, lat: 26.9124 },
    heroImage:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=70",
    summary:
      "The Pink City — amber forts on the ridgeline, block-printed bazaars, rooftop thalis and palaces that glow at dusk.",
    tags: ["heritage", "shopping", "spiritual", "food"],
    isActive: true,
  },
  {
    key: "bangalore",
    name: "Bangalore",
    country: "India",
    center: { lng: 77.5946, lat: 12.9716 },
    heroImage:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=70",
    summary:
      "Garden city turned tech capital — leafy parks, third-wave coffee, craft taprooms, art districts and palace grounds.",
    tags: ["nature", "food", "nightlife", "art"],
    isActive: true,
  },
];

/* ── Goa POIs ─────────────────────────────────────────────────────────── */
const GOA: SeedPOI[] = [
  { name: "Aguada Fort", category: "heritage", lng: 73.7686, lat: 15.4926, vibeTags: ["heritage", "nature"], avgVisitMinutes: 75, priceTier: 0, priceEstimate: 50, openHour: 9, closeHour: 18, outdoor: true, rainOk: false, wheelchair: false, rating: 4.4, summary: "17th-century Portuguese fort guarding the Mandovi, with a lighthouse and sweeping sea views." },
  { name: "Fort Aguada Lighthouse", category: "heritage", lng: 73.7672, lat: 15.4928, vibeTags: ["heritage"], avgVisitMinutes: 40, priceTier: 0, priceEstimate: 25, openHour: 9, closeHour: 17, outdoor: true, rainOk: false, wheelchair: false, rating: 4.2, summary: "Climb for the best panorama of the Sinquerim coastline." },
  { name: "Calangute Beach", category: "nature", lng: 73.7553, lat: 15.5439, vibeTags: ["nature", "relax"], avgVisitMinutes: 90, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 20, outdoor: true, rainOk: false, wheelchair: true, rating: 4.1, summary: "The 'Queen of Beaches' — wide sands, water sports and endless shacks." },
  { name: "Vagator Beach", category: "nature", lng: 73.7416, lat: 15.5996, vibeTags: ["nature", "relax"], avgVisitMinutes: 80, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 20, outdoor: true, rainOk: false, wheelchair: false, rating: 4.5, summary: "Red cliffs, calmer water and a famous clifftop sunset." },
  { name: "Anjuna Flea Market", category: "shopping", lng: 73.7449, lat: 15.5736, vibeTags: ["shopping"], avgVisitMinutes: 70, priceTier: 1, priceEstimate: 800, openHour: 9, closeHour: 18, outdoor: true, rainOk: false, wheelchair: true, rating: 4.0, summary: "Wednesday market of textiles, trinkets and hippie-era nostalgia." },
  { name: "Artjuna Café", category: "food", lng: 73.7466, lat: 15.5851, vibeTags: ["food", "relax"], avgVisitMinutes: 75, priceTier: 1, priceEstimate: 700, openHour: 9, closeHour: 22, outdoor: false, rainOk: true, wheelchair: true, rating: 4.6, summary: "Leafy Mediterranean garden café and a Goa brunch institution." },
  { name: "Thalassa", category: "food", lng: 73.7390, lat: 15.6010, vibeTags: ["food", "nightlife"], avgVisitMinutes: 100, priceTier: 2, priceEstimate: 1600, openHour: 12, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.5, summary: "Cliffside Greek taverna famed for sunset platters and dancers." },
  { name: "Curlies Beach Shack", category: "nightlife", lng: 73.7411, lat: 15.5638, vibeTags: ["nightlife", "food"], avgVisitMinutes: 110, priceTier: 1, priceEstimate: 1200, openHour: 17, closeHour: 23, outdoor: true, rainOk: false, wheelchair: false, rating: 4.1, summary: "Legendary Anjuna shack — drinks, decks and feet in the sand." },
  { name: "Basilica of Bom Jesus", category: "spiritual", lng: 73.9116, lat: 15.5009, vibeTags: ["spiritual", "heritage"], avgVisitMinutes: 50, priceTier: 0, priceEstimate: 0, openHour: 9, closeHour: 18, outdoor: false, rainOk: true, wheelchair: true, rating: 4.6, summary: "UNESCO baroque basilica holding the relics of St. Francis Xavier." },
  { name: "Se Cathedral", category: "spiritual", lng: 73.9118, lat: 15.5040, vibeTags: ["spiritual", "heritage"], avgVisitMinutes: 45, priceTier: 0, priceEstimate: 0, openHour: 9, closeHour: 18, outdoor: false, rainOk: true, wheelchair: true, rating: 4.5, summary: "One of Asia's largest churches, with the Golden Bell." },
  { name: "Goa Chitra Museum", category: "art", lng: 73.9456, lat: 15.3825, vibeTags: ["art", "heritage"], avgVisitMinutes: 70, priceTier: 1, priceEstimate: 300, openHour: 9, closeHour: 18, outdoor: false, rainOk: true, wheelchair: true, rating: 4.7, summary: "Ethnographic museum of vanishing rural craft and tools." },
  { name: "Dudhsagar Falls", category: "adventure", lng: 74.3144, lat: 15.3144, vibeTags: ["adventure", "nature"], avgVisitMinutes: 150, priceTier: 2, priceEstimate: 2500, openHour: 8, closeHour: 17, outdoor: true, rainOk: false, wheelchair: false, rating: 4.6, summary: "Four-tier 'sea of milk' waterfall reached by jeep safari." },
  { name: "Mandovi River Cruise", category: "relax", lng: 73.8310, lat: 15.4980, vibeTags: ["relax", "nightlife"], avgVisitMinutes: 60, priceTier: 1, priceEstimate: 500, openHour: 17, closeHour: 21, outdoor: true, rainOk: false, wheelchair: true, rating: 3.9, summary: "Sunset cruise with folk dance and the city lights." },
  { name: "Spice Plantation Tour", category: "nature", lng: 74.0220, lat: 15.4060, vibeTags: ["nature", "food"], avgVisitMinutes: 120, priceTier: 1, priceEstimate: 900, openHour: 9, closeHour: 16, outdoor: true, rainOk: true, wheelchair: false, rating: 4.3, summary: "Walk through cardamom and vanilla, then a banana-leaf lunch." },
  { name: "Saturday Night Market", category: "shopping", lng: 73.7720, lat: 15.5760, vibeTags: ["shopping", "nightlife"], avgVisitMinutes: 80, priceTier: 1, priceEstimate: 1000, openHour: 18, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.2, summary: "Arpora's buzzing night bazaar with live music and global food." },
  { name: "Fontainhas Latin Quarter", category: "heritage", lng: 73.8330, lat: 15.4960, vibeTags: ["heritage", "art"], avgVisitMinutes: 60, priceTier: 0, priceEstimate: 0, openHour: 8, closeHour: 19, outdoor: true, rainOk: false, wheelchair: true, rating: 4.5, summary: "Candy-coloured Portuguese lanes, galleries and tiny cafés." },
];

/* ── Jaipur POIs ──────────────────────────────────────────────────────── */
const JAIPUR: SeedPOI[] = [
  { name: "Amber Fort", category: "heritage", lng: 75.8513, lat: 26.9855, vibeTags: ["heritage"], avgVisitMinutes: 120, priceTier: 1, priceEstimate: 500, openHour: 8, closeHour: 17, outdoor: true, rainOk: false, wheelchair: false, rating: 4.7, summary: "Hilltop amber-and-marble fort with the dazzling Sheesh Mahal." },
  { name: "Hawa Mahal", category: "heritage", lng: 75.8267, lat: 26.9239, vibeTags: ["heritage", "art"], avgVisitMinutes: 50, priceTier: 1, priceEstimate: 200, openHour: 9, closeHour: 17, outdoor: false, rainOk: true, wheelchair: false, rating: 4.5, summary: "The five-storey 'Palace of Winds' and its honeycomb of jharokhas." },
  { name: "City Palace", category: "heritage", lng: 75.8236, lat: 26.9258, vibeTags: ["heritage", "art"], avgVisitMinutes: 90, priceTier: 2, priceEstimate: 700, openHour: 9, closeHour: 17, outdoor: false, rainOk: true, wheelchair: true, rating: 4.6, summary: "Living royal complex of courtyards, costumes and the famous doors." },
  { name: "Jantar Mantar", category: "heritage", lng: 75.8246, lat: 26.9247, vibeTags: ["heritage", "art"], avgVisitMinutes: 50, priceTier: 1, priceEstimate: 200, openHour: 9, closeHour: 16, outdoor: true, rainOk: false, wheelchair: true, rating: 4.4, summary: "UNESCO observatory of monumental stone astronomical instruments." },
  { name: "Nahargarh Fort", category: "nature", lng: 75.8150, lat: 26.9374, vibeTags: ["nature", "heritage"], avgVisitMinutes: 80, priceTier: 1, priceEstimate: 200, openHour: 10, closeHour: 18, outdoor: true, rainOk: false, wheelchair: false, rating: 4.5, summary: "Ridge fort with the city's best sunset and a stepwell café." },
  { name: "Jal Mahal", category: "relax", lng: 75.8460, lat: 26.9536, vibeTags: ["relax", "heritage"], avgVisitMinutes: 35, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 18, outdoor: true, rainOk: false, wheelchair: true, rating: 4.2, summary: "Water palace floating in Man Sagar lake — a postcard stop." },
  { name: "Johari Bazaar", category: "shopping", lng: 75.8270, lat: 26.9189, vibeTags: ["shopping"], avgVisitMinutes: 75, priceTier: 1, priceEstimate: 1500, openHour: 11, closeHour: 20, outdoor: true, rainOk: false, wheelchair: true, rating: 4.3, summary: "Jewellers' row for kundan, meenakari and bridal lehengas." },
  { name: "Bapu Bazaar", category: "shopping", lng: 75.8190, lat: 26.9165, vibeTags: ["shopping"], avgVisitMinutes: 70, priceTier: 1, priceEstimate: 1200, openHour: 11, closeHour: 20, outdoor: true, rainOk: false, wheelchair: true, rating: 4.2, summary: "Mojaris, textiles and Rajasthani perfumes under pink arcades." },
  { name: "Tapri Central", category: "food", lng: 75.7995, lat: 26.9012, vibeTags: ["food", "relax"], avgVisitMinutes: 60, priceTier: 1, priceEstimate: 500, openHour: 10, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.5, summary: "Rooftop chai-and-snacks favourite overlooking Central Park." },
  { name: "Laxmi Misthan Bhandar", category: "food", lng: 75.8268, lat: 26.9201, vibeTags: ["food", "spiritual"], avgVisitMinutes: 50, priceTier: 1, priceEstimate: 450, openHour: 8, closeHour: 22, outdoor: false, rainOk: true, wheelchair: true, rating: 4.4, summary: "Heritage sweet house — pyaaz kachori, ghewar and Rajasthani thali." },
  { name: "Birla Mandir", category: "spiritual", lng: 75.8154, lat: 26.8920, vibeTags: ["spiritual"], avgVisitMinutes: 45, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 20, outdoor: false, rainOk: true, wheelchair: true, rating: 4.5, summary: "White-marble Lakshmi-Narayan temple, luminous after dark." },
  { name: "Galtaji Monkey Temple", category: "spiritual", lng: 75.8513, lat: 26.9056, vibeTags: ["spiritual", "nature"], avgVisitMinutes: 70, priceTier: 0, priceEstimate: 100, openHour: 7, closeHour: 18, outdoor: true, rainOk: false, wheelchair: false, rating: 4.3, summary: "Pilgrim site of sacred kunds tucked into a rocky gorge." },
  { name: "Jaigarh Fort", category: "adventure", lng: 75.8460, lat: 26.9855, vibeTags: ["adventure", "heritage"], avgVisitMinutes: 80, priceTier: 1, priceEstimate: 200, openHour: 9, closeHour: 17, outdoor: true, rainOk: false, wheelchair: false, rating: 4.4, summary: "Cannon-crowned 'Victory Fort' linked to Amber by ramparts." },
  { name: "Albert Hall Museum", category: "art", lng: 75.8194, lat: 26.9117, vibeTags: ["art", "heritage"], avgVisitMinutes: 70, priceTier: 1, priceEstimate: 300, openHour: 9, closeHour: 17, outdoor: false, rainOk: true, wheelchair: true, rating: 4.5, summary: "Indo-Saracenic museum of miniatures, armour and an Egyptian mummy." },
  { name: "Central Park", category: "nature", lng: 75.8000, lat: 26.9000, vibeTags: ["nature", "relax"], avgVisitMinutes: 55, priceTier: 0, priceEstimate: 0, openHour: 5, closeHour: 21, outdoor: true, rainOk: false, wheelchair: true, rating: 4.3, summary: "Jaipur's green lung — jogging tracks under the giant tricolour." },
  { name: "Chokhi Dhani", category: "nightlife", lng: 75.7570, lat: 26.7560, vibeTags: ["nightlife", "food"], avgVisitMinutes: 130, priceTier: 2, priceEstimate: 1100, openHour: 17, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.2, summary: "Mock-village resort of folk dance, camel rides and a royal thali." },
];

/* ── Bangalore POIs ───────────────────────────────────────────────────── */
const BANGALORE: SeedPOI[] = [
  { name: "Lalbagh Botanical Garden", category: "nature", lng: 77.5848, lat: 12.9507, vibeTags: ["nature", "relax"], avgVisitMinutes: 90, priceTier: 0, priceEstimate: 50, openHour: 6, closeHour: 19, outdoor: true, rainOk: false, wheelchair: true, rating: 4.5, summary: "240-year-old gardens with a glass house and a 3-billion-year-old rock." },
  { name: "Cubbon Park", category: "nature", lng: 77.5921, lat: 12.9763, vibeTags: ["nature", "relax"], avgVisitMinutes: 70, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 18, outdoor: true, rainOk: false, wheelchair: true, rating: 4.4, summary: "Leafy 300-acre heart of the city, ideal for a slow morning walk." },
  { name: "Bangalore Palace", category: "heritage", lng: 77.5921, lat: 12.9988, vibeTags: ["heritage", "art"], avgVisitMinutes: 80, priceTier: 2, priceEstimate: 460, openHour: 10, closeHour: 17, outdoor: false, rainOk: true, wheelchair: true, rating: 4.3, summary: "Tudor-revival royal residence with painted halls and grounds." },
  { name: "Tipu Sultan's Summer Palace", category: "heritage", lng: 77.5739, lat: 12.9591, vibeTags: ["heritage"], avgVisitMinutes: 50, priceTier: 1, priceEstimate: 200, openHour: 9, closeHour: 17, outdoor: false, rainOk: true, wheelchair: false, rating: 4.1, summary: "Teak-pillared 18th-century palace, 'the envy of heaven'." },
  { name: "ISKCON Temple", category: "spiritual", lng: 77.5510, lat: 13.0098, vibeTags: ["spiritual"], avgVisitMinutes: 55, priceTier: 0, priceEstimate: 0, openHour: 7, closeHour: 20, outdoor: false, rainOk: true, wheelchair: true, rating: 4.6, summary: "Hilltop Krishna temple complex, serene amid the bustle." },
  { name: "Bull Temple", category: "spiritual", lng: 77.5666, lat: 12.9430, vibeTags: ["spiritual", "heritage"], avgVisitMinutes: 40, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 20, outdoor: false, rainOk: true, wheelchair: false, rating: 4.4, summary: "Monolithic Nandi carved from a single granite boulder." },
  { name: "VV Puram Food Street", category: "food", lng: 77.5730, lat: 12.9430, vibeTags: ["food"], avgVisitMinutes: 65, priceTier: 1, priceEstimate: 400, openHour: 17, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.5, summary: "Thindi Beedi — a lantern-lit lane of dosa, holige and obbattu." },
  { name: "MTR (Lalbagh)", category: "food", lng: 77.5830, lat: 12.9540, vibeTags: ["food", "heritage"], avgVisitMinutes: 60, priceTier: 1, priceEstimate: 350, openHour: 7, closeHour: 21, outdoor: false, rainOk: true, wheelchair: true, rating: 4.6, summary: "1924 institution for rava idli and a legendary thali." },
  { name: "Toit Brewpub", category: "nightlife", lng: 77.6410, lat: 12.9784, vibeTags: ["nightlife", "food"], avgVisitMinutes: 100, priceTier: 2, priceEstimate: 1500, openHour: 12, closeHour: 23, outdoor: false, rainOk: true, wheelchair: true, rating: 4.5, summary: "Indiranagar's beloved craft brewery, all brick and copper." },
  { name: "Church Street", category: "nightlife", lng: 77.6050, lat: 12.9750, vibeTags: ["nightlife", "shopping"], avgVisitMinutes: 75, priceTier: 1, priceEstimate: 900, openHour: 11, closeHour: 23, outdoor: true, rainOk: false, wheelchair: true, rating: 4.3, summary: "Cobbled strip of bars, bookshops and buskers." },
  { name: "Commercial Street", category: "shopping", lng: 77.6090, lat: 12.9830, vibeTags: ["shopping"], avgVisitMinutes: 80, priceTier: 1, priceEstimate: 1300, openHour: 11, closeHour: 21, outdoor: true, rainOk: false, wheelchair: true, rating: 4.1, summary: "Dense bargain-shopping warren of fashion and accessories." },
  { name: "National Gallery of Modern Art", category: "art", lng: 77.5940, lat: 12.9990, vibeTags: ["art"], avgVisitMinutes: 70, priceTier: 1, priceEstimate: 200, openHour: 10, closeHour: 17, outdoor: false, rainOk: true, wheelchair: true, rating: 4.4, summary: "Colonial mansion of Tagore, Raja Ravi Varma and modern Indian art." },
  { name: "Wonderla Amusement Park", category: "adventure", lng: 77.4070, lat: 12.8330, vibeTags: ["adventure"], avgVisitMinutes: 180, priceTier: 2, priceEstimate: 1400, openHour: 11, closeHour: 18, outdoor: true, rainOk: false, wheelchair: false, rating: 4.5, summary: "High-thrill rides and a wave pool on the city's edge." },
  { name: "Nandi Hills", category: "adventure", lng: 77.6836, lat: 13.3702, vibeTags: ["adventure", "nature"], avgVisitMinutes: 120, priceTier: 1, priceEstimate: 300, openHour: 6, closeHour: 18, outdoor: true, rainOk: false, wheelchair: false, rating: 4.4, summary: "Dawn cloud-line viewpoint above a sea of mist." },
  { name: "UB City Mall", category: "shopping", lng: 77.5957, lat: 12.9716, vibeTags: ["shopping", "food"], avgVisitMinutes: 70, priceTier: 3, priceEstimate: 3000, openHour: 11, closeHour: 22, outdoor: false, rainOk: true, wheelchair: true, rating: 4.3, summary: "Luxury arcade of fashion houses and fine-dine terraces." },
  { name: "Ulsoor Lake", category: "relax", lng: 77.6210, lat: 12.9820, vibeTags: ["relax", "nature"], avgVisitMinutes: 45, priceTier: 0, priceEstimate: 0, openHour: 6, closeHour: 18, outdoor: true, rainOk: false, wheelchair: true, rating: 4.0, summary: "Boating lake ringed by promenades and small islands." },
];

/* ── Demo travelers + their trips ─────────────────────────────────────── */
const DEMO_VIBE: Vibe = {
  pace: "balanced",
  interests: ["food", "nature", "heritage"],
  budget: 2,
  group: "couple",
};

async function buildTrip(
  destinationKey: string,
  title: string,
  days: number,
  vibe: Vibe,
  members: { name: string; vibe: Vibe }[],
  log: { trigger: string; summary: string; daysAgo: number }[],
) {
  const docs = await POIModel.find({ destinationKey }).lean();
  const pois = docs.map(serializePOI);
  const plan = generatePlan(pois, {
    destinationKey,
    title,
    days,
    vibe,
    members,
  });
  const quality: StayQuality =
    vibe.budget <= 1 ? "low" : vibe.budget === 2 ? "mid" : "high";
  const travelers = vibe.group === "solo" ? 1 : vibe.group === "couple" ? 2 : 4;
  const stay: TripStay = { quality, nights: Math.max(1, days - 1), travelers };
  const budget = computeBudget(
    getDestinationInfo(destinationKey),
    stay,
    plan.stats.totalSpendEstimate,
    days,
  );
  const now = Date.now();
  return {
    travelerId: DEMO_TRAVELER,
    destinationKey,
    title,
    days,
    vibeSnapshot: vibe,
    status: "completed" as const,
    constraints: plan.constraints,
    itinerary: plan.itinerary,
    score: plan.score,
    stats: plan.stats,
    stay,
    budget,
    members: plan.members,
    optimizationLog: log.map((l) => ({
      at: new Date(now - l.daysAgo * 86400000).toISOString(),
      trigger: l.trigger,
      summary: l.summary,
    })),
  };
}

/* ── Runner ───────────────────────────────────────────────────────────── */
async function run() {
  console.log("→ Connecting to MongoDB…");
  await mongoose.connect(MONGODB_URI!);

  console.log("→ Clearing existing collections…");
  await Promise.all([
    DestinationModel.deleteMany({}),
    POIModel.deleteMany({}),
    TripModel.deleteMany({ travelerId: DEMO_TRAVELER }),
    TravelerProfileModel.deleteMany({ travelerId: DEMO_TRAVELER }),
  ]);

  console.log("→ Inserting destinations…");
  await DestinationModel.insertMany([
    ...DESTINATIONS,
    ...WORLD.map((d, i) => buildWorldDestDoc(d, i)),
  ]);

  console.log("→ Inserting POIs…");
  await POIModel.insertMany([
    ...GOA.map((p) => buildPOIDoc("goa", p)),
    ...JAIPUR.map((p) => buildPOIDoc("jaipur", p)),
    ...BANGALORE.map((p) => buildPOIDoc("bangalore", p)),
    ...WORLD.flatMap((d) =>
      d.pois.map((p) => buildWorldPOIDoc(d.key, p, d.costMult)),
    ),
  ]);

  console.log("→ Creating demo traveler profile…");
  await TravelerProfileModel.create({
    travelerId: DEMO_TRAVELER,
    name: "Demo Traveler",
    vibe: DEMO_VIBE,
  });

  console.log("→ Generating completed demo trips…");
  const trip1 = await buildTrip(
    "goa",
    "3-day Goa, Balanced",
    3,
    DEMO_VIBE,
    [
      { name: "Aria", vibe: { ...DEMO_VIBE, interests: ["food", "nightlife"] } },
      { name: "Dev", vibe: { ...DEMO_VIBE, interests: ["heritage", "nature"] } },
    ],
    [
      { trigger: "rain", summary: "Beat the rain — 2 stops moved indoors.", daysAgo: 21 },
      { trigger: "crowded", summary: "Dodged the crowds — saved ~45m.", daysAgo: 21 },
    ],
  );
  const trip2 = await buildTrip(
    "jaipur",
    "2-day Jaipur, Heritage",
    2,
    { pace: "packed", interests: ["heritage", "shopping", "spiritual"], budget: 1, group: "family" },
    [],
    [{ trigger: "budget", summary: "Tightened the budget — saved ₹1,200.", daysAgo: 9 }],
  );

  await TripModel.insertMany([trip1, trip2]);

  const [dCount, pCount, tCount] = await Promise.all([
    DestinationModel.countDocuments(),
    POIModel.countDocuments(),
    TripModel.countDocuments({ travelerId: DEMO_TRAVELER }),
  ]);

  console.log("\n✓ Seed complete");
  console.log(`  • ${dCount} destinations`);
  console.log(`  • ${pCount} places`);
  console.log(`  • ${tCount} completed demo trips (traveler: ${DEMO_TRAVELER})`);
  console.log("\nRun `pnpm dev` and open http://localhost:3000\n");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(async (err) => {
  console.error("\n✗ Seed failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
