import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const aiHistoryTypes = ["meeting_summary", "task_extract", "email", "chat"] as const;

const aiHistorySchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: aiHistoryTypes, required: true, index: true },
    input: { type: Schema.Types.Mixed, required: true },
    output: { type: Schema.Types.Mixed, required: true },
    metadata: {
      model: String,
      demoMode: Boolean
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, unknown>;
        delete record.__v;
        return ret;
      }
    }
  }
);

export type IAIHistory = InferSchemaType<typeof aiHistorySchema>;

export const AIHistory = mongoose.model("AIHistory", aiHistorySchema);
