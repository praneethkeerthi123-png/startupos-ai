import bcrypt from "bcryptjs";
import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface IUserFields {
  name: string;
  email: string;
  passwordHash: string;
  companyName: string;
  role: string;
}

export interface IUserMethods {
  comparePassword(password: string): Promise<boolean>;
}

export type IUser = HydratedDocument<IUserFields, IUserMethods>;

type UserModel = Model<IUserFields, object, IUserMethods>;

const userSchema = new Schema<IUserFields, UserModel, IUserMethods>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    companyName: { type: String, required: true, trim: true },
    role: { type: String, default: "Founder" }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, unknown>;
        delete record.passwordHash;
        delete record.__v;
        return ret;
      }
    }
  }
);

userSchema.methods.comparePassword = function comparePassword(password: string) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model<IUserFields, UserModel>("User", userSchema);
