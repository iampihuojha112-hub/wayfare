import type { POI, Stop, TripConstraints } from "@/types";
import {
  haversineKm,
  pointToLngLat,
  travelMinutes,
  formatTime,
} from "@/lib/utils";
import { DAY_END_MIN, DAY_START_MIN } from "@/lib/constants";
import { crowdAt, peakHour } from "@/lib/engine/crowd";

/**
 * Day sequencing — greedy nearest-neighbour that honours opening windows and
 * visit durations, returning timed Stops. Deterministic: ties broken by a
 * stable key. Travel time is haversine distance → minutes.
 */

export interface SequencedDay {
  stops: Stop[];
  distanceKm: number;
}

/**
 * Order `pois` into a single day starting at `DAY_START_MIN`.
 *
 * - Start node: the POI that opens earliest (so we don't idle), or — when
 *   `crowdAvoid` is on — the POI whose crowd peaks soonest, so we hit busy
 *   places before the rush. This is what powers the "moved Fort to 9am to skip
 *   the noon crowd" insight.
 * - Then repeatedly hop to the nearest unvisited POI that we can still arrive
 *   at before it closes.
 */
export function sequenceDay(
  pois: POI[],
  constraints: TripConstraints,
): SequencedDay {
  if (pois.length === 0) return { stops: [], distanceKm: 0 };

  const remaining = [...pois];
  const ordered: POI[] = [];

  // Choose the starting POI.
  remaining.sort((a, b) => {
    if (constraints.crowdAvoid) {
      // crowd-peak-soonest first
      const pa = peakHour(a);
      const pb = peakHour(b);
      if (pa !== pb) return pa - pb;
    }
    if (a.openHour !== b.openHour) return a.openHour - b.openHour;
    return a.id.localeCompare(b.id);
  });
  ordered.push(remaining.shift() as POI);

  // Nearest-neighbour for the rest.
  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1];
    const from = pointToLngLat(last.coords);
    let bestIdx = 0;
    let bestKm = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const km = haversineKm(from, pointToLngLat(remaining[i].coords));
      if (km < bestKm || (km === bestKm && remaining[i].id < remaining[bestIdx].id)) {
        bestKm = km;
        bestIdx = i;
      }
    }
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  // Walk the ordered list assigning arrival/departure times.
  const stops: Stop[] = [];
  let clock = DAY_START_MIN;
  let distanceKm = 0;
  let prev: POI | null = null;
  let order = 0;

  for (const poi of ordered) {
    let travel = 0;
    if (prev) {
      const km = haversineKm(pointToLngLat(prev.coords), pointToLngLat(poi.coords));
      distanceKm += km;
      travel = travelMinutes(km);
      clock += travel;
    }

    // Respect the opening hour — wait if we arrived early.
    const openMin = poi.openHour * 60;
    if (clock < openMin) clock = openMin;

    const arriveMin = clock;
    const departMin = arriveMin + poi.avgVisitMinutes;

    // Skip POIs we can't fit before they close or before the day ends.
    const closeMin = poi.closeHour * 60;
    if (arriveMin >= closeMin || arriveMin >= DAY_END_MIN) {
      continue;
    }

    stops.push({
      poiId: poi.id,
      order: order++,
      arriveMin,
      departMin,
      travelMinFromPrev: travel,
      note: buildNote(poi, arriveMin),
    });

    clock = departMin;
    prev = poi;
  }

  return { stops, distanceKm };
}

/** A short, deterministic per-stop note keyed off crowd + category + timing. */
function buildNote(poi: POI, arriveMin: number): string {
  const hour = Math.floor(arriveMin / 60);
  const crowd = crowdAt(poi, hour);
  const when = formatTime(arriveMin);
  if (crowd < 0.35) return `Quiet at ${when} — great light, short lines.`;
  if (crowd < 0.7) return `Moderate footfall around ${when}.`;
  return `Busy near ${when}; go straight for the highlights.`;
}
