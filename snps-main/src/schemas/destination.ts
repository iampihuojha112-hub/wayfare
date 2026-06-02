import { z } from "zod";

export const destinationSchema = z.object({
  key: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  name: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  center: z.object({
    lng: z.number().min(-180).max(180),
    lat: z.number().min(-90).max(90),
  }),
  heroImage: z.string().url("Must be a valid image URL"),
  summary: z.string().min(10).max(400),
  tags: z.array(z.string().min(1)).max(12).default([]),
  isActive: z.boolean().default(true),
});

export type DestinationInput = z.infer<typeof destinationSchema>;
