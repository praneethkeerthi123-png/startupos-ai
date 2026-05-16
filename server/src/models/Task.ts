import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const taskStatuses = ["Todo", "In Progress", "Review", "Done"] as const;
export const taskPriorities = ["Low", "Medium", "High", "Urgent"] as const;

const taskSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: { type: String, enum: taskStatuses, default: "Todo", index: true },
    priority: { type: String, enum: taskPriorities, default: "Medium", index: true },
    dueDate: { type: Date },
    assignedTo: { type: Schema.Types.ObjectId, ref: "TeamMember" },
    source: { type: String, enum: ["manual", "ai"], default: "manual" }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        const record = ret as Record<string, unknown>;
        delete record.__v;
        return ret;
      }
    }
  }
);

export type ITask = InferSchemaType<typeof taskSchema>;

export const Task = mongoose.model("Task", taskSchema);
