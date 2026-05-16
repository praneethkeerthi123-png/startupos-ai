import mongoose, { Schema, type InferSchemaType } from "mongoose";

const teamMemberSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, required: true, trim: true },
    department: { type: String, default: "Product" },
    avatarColor: { type: String, default: "#1e90ff" }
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

teamMemberSchema.index({ owner: 1, email: 1 }, { unique: true });

export type ITeamMember = InferSchemaType<typeof teamMemberSchema>;

export const TeamMember = mongoose.model("TeamMember", teamMemberSchema);
