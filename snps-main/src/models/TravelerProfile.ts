import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { INTERESTS } from "@/lib/constants";

const VibeSchema = new Schema(
  {
    pace: {
      type: String,
      enum: ["relaxed", "balanced", "packed"],
      required: true,
    },
    interests: {
      type: [String],
      enum: INTERESTS.map((i) => i.value),
      default: [],
    },
    budget: { type: Number, min: 0, max: 3, required: true },
    group: {
      type: String,
      enum: ["solo", "couple", "family", "friends"],
      required: true,
    },
  },
  { _id: false },
);

/** Anonymous, password-less traveler identified by an httpOnly cookie uuid. */
const TravelerProfileSchema = new Schema(
  {
    travelerId: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "Traveler" },
    vibe: { type: VibeSchema, required: true },
  },
  { timestamps: true },
);

export type TravelerProfileDoc = InferSchemaType<typeof TravelerProfileSchema>;

export const TravelerProfileModel: Model<TravelerProfileDoc> =
  (models.TravelerProfile as Model<TravelerProfileDoc>) ||
  model<TravelerProfileDoc>("TravelerProfile", TravelerProfileSchema);

export { VibeSchema };
