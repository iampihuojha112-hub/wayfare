import { z } from "zod";
import { vibeSchema } from "@/schemas/profile";

export const memberSchema = z.object({
  name: z.string().min(1).max(40),
  vibe: vibeSchema,
});

export const stayQualitySchema = z.enum(["low", "mid", "high"]);

export const staySchema = z.object({
  quality: stayQualitySchema,
  nights: z.number().int().min(0).max(30),
  travelers: z.number().int().min(1).max(12),
});

export const generateTripSchema = z.object({
  destinationKey: z.string().min(2),
  title: z.string().min(2).max(80).optional(),
  days: z.number().int().min(1).max(7),
  vibe: vibeSchema,
  /** Stay quality, nights and party size — drives the budget estimate. */
  stay: staySchema.optional(),
  /** Optional group members for blended itineraries. */
  members: z.array(memberSchema).max(6).optional(),
});

export type GenerateTripInput = z.infer<typeof generateTripSchema>;

export const disruptionSchema = z.enum([
  "rain",
  "crowded",
  "late",
  "budget",
  "addMustSee",
  "accessible",
]);

export const reoptimizeSchema = z.object({
  tripId: z.string().min(1),
  trigger: disruptionSchema,
});

export type ReoptimizeInput = z.infer<typeof reoptimizeSchema>;
