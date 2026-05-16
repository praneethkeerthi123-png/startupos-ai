import mongoose, { Schema, type InferSchemaType } from "mongoose";

const pendingWorkspaceSchema = new Schema(
  {
    provider: { type: String, enum: ["local", "stripe"], required: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    checkoutUrl: { type: String, required: true },
    status: { type: String, enum: ["pending", "paid", "completed", "expired"], default: "pending", index: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    user: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      passwordHash: { type: String, required: true },
      companyName: { type: String, required: true },
      role: { type: String, default: "Founder" }
    },
    createdUserId: { type: String }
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

export type IPendingWorkspace = InferSchemaType<typeof pendingWorkspaceSchema>;

export const PendingWorkspace = mongoose.model("PendingWorkspace", pendingWorkspaceSchema);
