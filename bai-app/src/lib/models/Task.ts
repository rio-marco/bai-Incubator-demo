import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const recurringScheduleSchema = new Schema(
  {
    frequency: {
      type: String,
      enum: ["Daily", "Weekly", "Monthly", "Custom"],
    },
    timeZone: { type: String, trim: true, maxlength: 100 },
    startDate: { type: Date },
    endDate: { type: Date, default: null },
    tokenBudgetPerExecution: { type: Number, min: 1, max: 100_000_000 },
    maximumRecurringBudget: { type: String, trim: true, maxlength: 100, default: "" },
  },
  { _id: false },
);

const taskSchema = new Schema(
  {
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 10000,
    },
    sources: {
      type: [String],
      default: [],
      validate: {
        validator: (items: string[]) => items.length <= 50,
        message: "A maximum of 50 sources is allowed.",
      },
    },
    duration: {
      type: String,
      enum: ["one-time", "ongoing"],
      required: true,
    },
    recurringSchedule: {
      type: recurringScheduleSchema,
      default: undefined,
    },
    estimatedTokens: {
      type: Number,
      required: true,
      min: 1,
      max: 10_000_000,
    },
    estimatedCostMin: { type: Number, min: 0, default: null },
    estimatedCostMax: { type: Number, min: 0, default: null },
    selectedAgentId: {
      type: Schema.Types.ObjectId,
      ref: "AIAgent",
      default: null,
    },
    status: {
      type: String,
      enum: [
        "PENDING_AGENT_SELECTION",
        "AGENT_SELECTED",
        "SCHEDULED",
        "IN_PROGRESS",
        "COMPLETED",
        "FAILED",
        "CANCELLED",
      ],
      default: "PENDING_AGENT_SELECTION",
      required: true,
      index: true,
    },
  },
  { timestamps: true, strict: "throw" },
);

taskSchema.index({ clientId: 1, createdAt: -1 });
taskSchema.index({ clientId: 1, duration: 1, status: 1 });

export type TaskDocument = InferSchemaType<typeof taskSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const Task: Model<TaskDocument> =
  (mongoose.models.Task as Model<TaskDocument>) ||
  mongoose.model<TaskDocument>("Task", taskSchema);
