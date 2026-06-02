import type { POI, POICategory } from "@/types";
import { clamp, seededUnit } from "@/lib/utils";

/**
 * Crowd model — fully deterministic.
 *
 * Every POI carries a 24-length `crowdByHour` curve (0 = empty, 1 = packed).
 * Seed POIs ship their own curve; POIs added live in /studio may omit it, so we
 * synthesize a believable one from the category + a stable per-POI seed. The
 * same inputs always produce the same curve — no randomness, works offline.
 */

/** Hour at which each category typically peaks. */
const CATEGORY_PEAK: Record<POICategory, number> = {
  heritage: 13,
  nature: 11,
  food: 13,
  nightlife: 22,
  shopping: 17,
  adventure: 10,
  art: 15,
  relax: 17,
  spiritual: 8,
};

/**
 * Build a deterministic bell-shaped crowd curve around the category peak.
 * Amplitude + spread vary per-POI via a seeded unit so curves aren't identical.
 */
export function buildCrowdCurve(seed: string, category: POICategory): number[] {
  const peak = CATEGORY_PEAK[category] ?? 13;
  const u = seededUnit(seed);
  const amplitude = 0.6 + u * 0.35; // 0.6 – 0.95
  const spread = 2.5 + u * 2; // hours of std-dev
  return Array.from({ length: 24 }, (_, h) => {
    const d = h - peak;
    const v = amplitude * Math.exp(-(d * d) / (2 * spread * spread));
    // gentle baseline so nothing is ever truly 0 during daytime
    const baseline = h >= 7 && h <= 23 ? 0.08 : 0.02;
    return clamp(Number((baseline + v).toFixed(3)), 0, 1);
  });
}

/** The crowd intensity at a POI for a given hour-of-day. */
export function crowdAt(poi: Pick<POI, "crowdByHour">, hour: number): number {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  const curve = poi.crowdByHour;
  if (!curve || curve.length !== 24) return 0.4;
  return curve[h] ?? 0.4;
}

/** crowdFit ∈ [0,1]: how *uncrowded* a POI is at `hour` (higher is better). */
export function crowdFit(poi: Pick<POI, "crowdByHour">, hour: number): number {
  return 1 - crowdAt(poi, hour);
}

/** The least-crowded hour inside a POI's open window — its "sweet spot". */
export function bestHour(poi: POI): number {
  let best = poi.openHour;
  let bestCrowd = Infinity;
  for (let h = poi.openHour; h < poi.closeHour; h++) {
    const c = crowdAt(poi, h);
    if (c < bestCrowd) {
      bestCrowd = c;
      best = h;
    }
  }
  return best;
}

/** Hour at which a POI is most crowded (used to schedule it earlier). */
export function peakHour(poi: POI): number {
  let peak = poi.openHour;
  let peakCrowd = -Infinity;
  for (let h = poi.openHour; h < poi.closeHour; h++) {
    const c = crowdAt(poi, h);
    if (c > peakCrowd) {
      peakCrowd = c;
      peak = h;
    }
  }
  return peak;
}
