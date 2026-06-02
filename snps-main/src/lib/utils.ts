import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { GeoPoint, LngLat } from "@/types";
import { TRAVEL_FRICTION, TRAVEL_SPEED_KMH } from "@/lib/constants";

/** Tailwind-aware className combiner. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Great-circle distance between two points, in kilometres. */
export function haversineKm(a: LngLat, b: LngLat): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Convert a road distance into a realistic travel time, in whole minutes. */
export function travelMinutes(km: number): number {
  const hours = (km * TRAVEL_FRICTION) / TRAVEL_SPEED_KMH;
  return Math.max(5, Math.round(hours * 60));
}

/** Extract a {lng,lat} from a stored GeoJSON point. */
export function pointToLngLat(p: GeoPoint): LngLat {
  return { lng: p.coordinates[0], lat: p.coordinates[1] };
}

/** Minutes-from-midnight → "9:05 AM". */
export function formatTime(min: number): string {
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
}

/** Minutes → "1h 20m" / "45m". */
export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h <= 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** "₹1,200" — Indian-grouped integer currency. */
export function formatINR(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

/** Round to a fixed number of decimals, returned as a number. */
export function round(value: number, decimals = 1): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Clamp a number into [min,max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Title-case a key like "destinationKey" or "goa". */
export function titleize(input: string): string {
  return input
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * A tiny, stable, seedable hash → [0,1). Used wherever the engine needs a
 * deterministic "random-looking" value (so demos are reproducible & offline).
 */
export function seededUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // map to [0,1)
  return ((h >>> 0) % 100000) / 100000;
}
