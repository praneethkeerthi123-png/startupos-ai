import mongoose from "mongoose";
import { env } from "./env.js";
import { initializeLocalStore, setStoreMode } from "../services/dataStore.js";

export async function connectDatabase() {
  if (!env.MONGODB_URI) {
    await initializeLocalStore();
    setStoreMode("local");
    console.log("Local datastore ready (set MONGODB_URI to use MongoDB)");
    return;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.MONGODB_URI);
    setStoreMode("mongo");
    console.log("MongoDB connected");
  } catch (error) {
    if (env.NODE_ENV === "production") {
      throw error;
    }

    await initializeLocalStore();
    setStoreMode("local");
    console.warn("MongoDB unavailable; using local datastore for development");
  }
}
