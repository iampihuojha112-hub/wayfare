import type {
  Destination,
  POI,
  Trip,
  Vibe,
} from "@/types";

/**
 * Mappers from lean Mongoose documents → plain, fully-serializable domain
 * objects (the shared types in src/types). Server Components and the engine
 * only ever see these plain shapes, never Mongoose documents.
 *
 * All inputs are `lean()` results, so they're plain objects already; these
 * functions normalise `_id` → `id` and guarantee the right primitive types.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export function serializePOI(doc: any): POI {
  return {
    id: String(doc._id),
    destinationKey: doc.destinationKey,
    name: doc.name,
    category: doc.category,
    coords: {
      type: "Point",
      coordinates: [doc.coords.coordinates[0], doc.coords.coordinates[1]],
    },
    vibeTags: doc.vibeTags ?? [],
    avgVisitMinutes: doc.avgVisitMinutes,
    priceTier: doc.priceTier,
    priceEstimate: doc.priceEstimate,
    openHour: doc.openHour,
    closeHour: doc.closeHour,
    crowdByHour: doc.crowdByHour ?? [],
    weatherSuitability: {
      outdoor: Boolean(doc.weatherSuitability?.outdoor),
      rainOk: Boolean(doc.weatherSuitability?.rainOk),
    },
    accessibility: {
      wheelchair: Boolean(doc.accessibility?.wheelchair),
    },
    rating: doc.rating,
    image: doc.image,
    summary: doc.summary,
  };
}

export function serializeDestination(doc: any): Destination {
  return {
    key: doc.key,
    name: doc.name,
    country: doc.country,
    center: { lng: doc.center.lng, lat: doc.center.lat },
    heroImage: doc.heroImage,
    summary: doc.summary,
    tags: doc.tags ?? [],
    isActive: Boolean(doc.isActive),
  };
}

function serializeVibe(v: any): Vibe {
  return {
    pace: v.pace,
    interests: v.interests ?? [],
    budget: v.budget,
    group: v.group,
  };
}

export function serializeTrip(doc: any): Trip {
  return {
    id: String(doc._id),
    travelerId: doc.travelerId,
    destinationKey: doc.destinationKey,
    title: doc.title,
    days: doc.days,
    vibeSnapshot: serializeVibe(doc.vibeSnapshot),
    status: doc.status,
    constraints: {
      rain: Boolean(doc.constraints?.rain),
      crowdAvoid: Boolean(doc.constraints?.crowdAvoid),
      latePenalty: Boolean(doc.constraints?.latePenalty),
      budgetCap: doc.constraints?.budgetCap ?? null,
      accessibility: Boolean(doc.constraints?.accessibility),
      pace: doc.constraints?.pace,
    },
    itinerary: (doc.itinerary ?? []).map((d: any) => ({
      dayIndex: d.dayIndex,
      stops: (d.stops ?? []).map((s: any) => ({
        poiId: s.poiId,
        order: s.order,
        arriveMin: s.arriveMin,
        departMin: s.departMin,
        travelMinFromPrev: s.travelMinFromPrev ?? 0,
        note: s.note ?? "",
      })),
    })),
    score: doc.score ?? 0,
    stats: {
      totalDistanceKm: doc.stats?.totalDistanceKm ?? 0,
      totalSpendEstimate: doc.stats?.totalSpendEstimate ?? 0,
      poiCount: doc.stats?.poiCount ?? 0,
      categoryBreakdown: doc.stats?.categoryBreakdown ?? {},
    },
    stay: {
      quality: doc.stay?.quality ?? "mid",
      nights: doc.stay?.nights ?? Math.max(1, (doc.days ?? 1) - 1),
      travelers: doc.stay?.travelers ?? 2,
    },
    budget: {
      currency: doc.budget?.currency ?? "INR",
      accommodation: doc.budget?.accommodation ?? 0,
      food: doc.budget?.food ?? 0,
      localTransport: doc.budget?.localTransport ?? 0,
      activities: doc.budget?.activities ?? 0,
      misc: doc.budget?.misc ?? 0,
      total: doc.budget?.total ?? 0,
      perPerson: doc.budget?.perPerson ?? 0,
      perDay: doc.budget?.perDay ?? 0,
      travelers: doc.budget?.travelers ?? 2,
      nights: doc.budget?.nights ?? 0,
      rooms: doc.budget?.rooms ?? 1,
      stayQuality: doc.budget?.stayQuality ?? "mid",
    },
    members: (doc.members ?? []).map((m: any) => ({
      name: m.name,
      vibe: serializeVibe(m.vibe),
      satisfaction: m.satisfaction ?? 0,
    })),
    optimizationLog: (doc.optimizationLog ?? []).map((l: any) => ({
      at: l.at,
      trigger: l.trigger,
      summary: l.summary,
    })),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  };
}
