import "server-only";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import { TRAVELER_COOKIE } from "@/lib/constants";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Read the anonymous traveler id from the httpOnly cookie, or mint a fresh one.
 * Returns the id plus whether it was newly created (so callers can seed a
 * TravelerProfile only on first contact).
 */
export async function getOrCreateTravelerId(): Promise<{
  travelerId: string;
  created: boolean;
}> {
  const store = await cookies();
  const existing = store.get(TRAVELER_COOKIE)?.value;
  if (existing) return { travelerId: existing, created: false };

  const travelerId = uuidv4();
  store.set(TRAVELER_COOKIE, travelerId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
    secure: process.env.NODE_ENV === "production",
  });
  return { travelerId, created: true };
}

/** Read the traveler id without creating one (for read-only pages). */
export async function readTravelerId(): Promise<string | null> {
  const store = await cookies();
  return store.get(TRAVELER_COOKIE)?.value ?? null;
}
