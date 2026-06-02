import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

/** A city/region you can plan a trip in. */
const DestinationSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    country: { type: String, required: true },
    center: {
      lng: { type: Number, required: true },
      lat: { type: Number, required: true },
    },
    heroImage: { type: String, required: true },
    summary: { type: String, required: true },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type DestinationDoc = InferSchemaType<typeof DestinationSchema>;

export const DestinationModel: Model<DestinationDoc> =
  (models.Destination as Model<DestinationDoc>) ||
  model<DestinationDoc>("Destination", DestinationSchema);
