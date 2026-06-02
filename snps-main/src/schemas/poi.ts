import { z } from "zod";
import { interestSchema } from "@/schemas/profile";

export const poiCategorySchema = z.enum([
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

export const poiSchema = z
  .object({
    destinationKey: z.string().min(2),
    name: z.string().min(2).max(120),
    category: poiCategorySchema,
    lng: z.number().min(-180).max(180),
    lat: z.number().min(-90).max(90),
    vibeTags: z.array(interestSchema).min(1).max(9),
    avgVisitMinutes: z.number().int().min(15).max(360),
    priceTier: z.number().int().min(0).max(3),
    priceEstimate: z.number().min(0).max(100000),
    openHour: z.number().int().min(0).max(23),
    closeHour: z.number().int().min(0).max(23),
    outdoor: z.boolean().default(true),
    rainOk: z.boolean().default(false),
    wheelchair: z.boolean().default(false),
    rating: z.number().min(0).max(5),
    image: z.string().url("Must be a valid image URL"),
    summary: z.string().min(10).max(400),
    /** Optional explicit curve; if omitted the engine seeds one. */
    crowdByHour: z.array(z.number().min(0).max(1)).length(24).optional(),
  })
  .refine((v) => v.closeHour > v.openHour, {
    message: "Closing hour must be after opening hour",
    path: ["closeHour"],
  });

export type POIInput = z.infer<typeof poiSchema>;
