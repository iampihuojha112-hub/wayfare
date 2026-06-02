import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { VibeSchema } from "@/models/TravelerProfile";

const StopSchema = new Schema(
  {
    poiId: { type: String, required: true },
    order: { type: Number, required: true },
    arriveMin: { type: Number, required: true },
    departMin: { type: Number, required: true },
    travelMinFromPrev: { type: Number, default: 0 },
    note: { type: String, default: "" },
  },
  { _id: false },
);

const DayPlanSchema = new Schema(
  {
    dayIndex: { type: Number, required: true },
    stops: { type: [StopSchema], default: [] },
  },
  { _id: false },
);

const ConstraintsSchema = new Schema(
  {
    rain: { type: Boolean, default: false },
    crowdAvoid: { type: Boolean, default: false },
    latePenalty: { type: Boolean, default: false },
    budgetCap: { type: Number, default: null },
    accessibility: { type: Boolean, default: false },
    pace: {
      type: String,
      enum: ["relaxed", "balanced", "packed"],
      required: true,
    },
  },
  { _id: false },
);

const StatsSchema = new Schema(
  {
    totalDistanceKm: { type: Number, default: 0 },
    totalSpendEstimate: { type: Number, default: 0 },
    poiCount: { type: Number, default: 0 },
    categoryBreakdown: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false },
);

const StaySchema = new Schema(
  {
    quality: { type: String, enum: ["low", "mid", "high"], default: "mid" },
    nights: { type: Number, default: 2 },
    travelers: { type: Number, default: 2 },
  },
  { _id: false },
);

const BudgetSchema = new Schema(
  {
    currency: { type: String, default: "INR" },
    accommodation: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    localTransport: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    misc: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    perPerson: { type: Number, default: 0 },
    perDay: { type: Number, default: 0 },
    travelers: { type: Number, default: 2 },
    nights: { type: Number, default: 2 },
    rooms: { type: Number, default: 1 },
    stayQuality: { type: String, enum: ["low", "mid", "high"], default: "mid" },
  },
  { _id: false },
);

const MemberSchema = new Schema(
  {
    name: { type: String, required: true },
    vibe: { type: VibeSchema, required: true },
    satisfaction: { type: Number, default: 0 },
  },
  { _id: false },
);

const OptimizationLogSchema = new Schema(
  {
    at: { type: String, required: true },
    trigger: { type: String, required: true },
    summary: { type: String, required: true },
  },
  { _id: false },
);

const TripSchema = new Schema(
  {
    travelerId: { type: String, required: true, index: true },
    destinationKey: { type: String, required: true, index: true },
    title: { type: String, required: true },
    days: { type: Number, required: true },
    vibeSnapshot: { type: VibeSchema, required: true },
    status: {
      type: String,
      enum: ["draft", "active", "completed"],
      default: "draft",
    },
    constraints: { type: ConstraintsSchema, required: true },
    itinerary: { type: [DayPlanSchema], default: [] },
    score: { type: Number, default: 0 },
    stats: { type: StatsSchema, default: () => ({}) },
    stay: { type: StaySchema, default: () => ({}) },
    budget: { type: BudgetSchema, default: () => ({}) },
    members: { type: [MemberSchema], default: [] },
    optimizationLog: { type: [OptimizationLogSchema], default: [] },
  },
  { timestamps: true },
);

export type TripDoc = InferSchemaType<typeof TripSchema>;

export const TripModel: Model<TripDoc> =
  (models.Trip as Model<TripDoc>) || model<TripDoc>("Trip", TripSchema);
