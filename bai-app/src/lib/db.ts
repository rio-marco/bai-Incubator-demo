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

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(DATABASE_URL, { bufferCommands: false })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((error) => {
        cache.promise = null;
        cache.conn = null;
        throw error;
      });
  }

  return cache.promise;
}
