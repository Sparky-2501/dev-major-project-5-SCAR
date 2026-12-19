import { fileStore } from "./file-store";
import { mongoStore } from "./mongo-store";
import type { Store } from "./types";

/** MongoDB when MONGODB_URI is set, otherwise a local JSON file (development only). */
export function getStore(): Store {
  if (!process.env.MONGODB_URI && process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE)
    throw new Error("MONGODB_URI is not set. A live site needs MongoDB (local files do not work on Vercel).");
  return process.env.MONGODB_URI ? mongoStore : fileStore;
}
export const usingMongo = () => !!process.env.MONGODB_URI;
