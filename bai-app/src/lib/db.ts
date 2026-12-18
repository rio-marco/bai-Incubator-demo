import mongoose from "mongoose";

const DATABASE_URL = process.env.DATABASE_URL;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};
global.mongooseCache = cache;

export async function connectDB() {
  if (!DATABASE_URL) {
    throw new Error("Database connection failed.");
  }
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(DATABASE_URL, { bufferCommands: false });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
