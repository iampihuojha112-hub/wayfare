import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { POI_CATEGORIES } from "@/lib/constants";

/** A point of interest within a destination. */
const POISchema = new Schema(
  {
    destinationKey: { type: String, required: true, index: true },
    name: { type: String, required: true },
    category: { type: String, enum: POI_CATEGORIES, required: true },
    coords: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true,
      },
      // GeoJSON: [lng, lat]
      coordinates: { type: [Number], required: true },
    },
    vibeTags: { type: [String], default: [] },
    avgVisitMinutes: { type: Number, required: true },
    priceTier: { type: Number, min: 0, max: 3, required: true },
    priceEstimate: { type: Number, required: true },
    openHour: { type: Number, min: 0, max: 23, required: true },
    closeHour: { type: Number, min: 0, max: 23, required: true },
    // 24 floats in [0,1]
    crowdByHour: { type: [Number], required: true },
    weatherSuitability: {
      outdoor: { type: Boolean, default: true },
      rainOk: { type: Boolean, default: false },
    },
    accessibility: {
      wheelchair: { type: Boolean, default: false },
    },
    rating: { type: Number, min: 0, max: 5, required: true },
    image: { type: String, required: true },
    summary: { type: String, required: true },
  },
  { timestamps: true },
);

// Geospatial index for nearest-neighbour / radius queries.
POISchema.index({ coords: "2dsphere" });
POISchema.index({ destinationKey: 1, category: 1 });

export type POIDoc = InferSchemaType<typeof POISchema>;

export const POIModel: Model<POIDoc> =
  (models.POI as Model<POIDoc>) || model<POIDoc>("POI", POISchema);
