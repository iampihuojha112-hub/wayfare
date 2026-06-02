import { z } from "zod";

export const interestSchema = z.enum([
  "heritage",
  "nature",
  "food",
  "nightlife",
  "shopping",
  "adventure",
  "art",
  "relax",
  "spiritual",
]);

export const paceSchema = z.enum(["relaxed", "balanced", "packed"]);

export const groupSchema = z.enum(["solo", "couple", "family", "friends"]);

export const vibeSchema = z.object({
  pace: paceSchema,
  interests: z
    .array(interestSchema)
    .min(1, "Pick at least one interest")
    .max(9),
  budget: z.number().int().min(0).max(3),
  group: groupSchema,
});

export type VibeInput = z.infer<typeof vibeSchema>;
