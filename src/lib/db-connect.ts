import mongoose from "mongoose";

/** MONGODB_URI is missing: a deployment/config problem, not a runtime blip. */
export class DatabaseConfigError extends Error {
  constructor() {
    super("MONGODB_URI environment variable is not set.");
    this.name = "DatabaseConfigError";
  }
}

/** The database could not be reached or the query failed. */
export class DatabaseUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "DatabaseUnavailableError";
  }
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

// Reuse one connection across hot reloads (dev) and warm serverless invocations.
const globalForMongoose = globalThis as typeof globalThis & {
  __mongooseCache?: MongooseCache;
};
const cached: MongooseCache = (globalForMongoose.__mongooseCache ??= {
  conn: null,
  promise: null,
});

const READY_STATE_DISCONNECTED = 0;

export async function connectToDatabase(): Promise<typeof mongoose> {
  // The URI is read lazily so a missing value never breaks module evaluation
  // (which used to fail `next build` for every route importing this file).
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new DatabaseConfigError();

  // A connection that was established and later dropped must be re-created.
  if (cached.conn && mongoose.connection.readyState === READY_STATE_DISCONNECTED) {
    cached.conn = null;
    cached.promise = null;
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        // Fail fast instead of hanging a serverless function for 30s.
        serverSelectionTimeoutMS: 6000,
        connectTimeoutMS: 6000,
        maxPoolSize: 5,
      })
      .catch((error: unknown) => {
        // Never cache a rejected promise: the next request gets a fresh attempt.
        cached.promise = null;
        throw new DatabaseUnavailableError("Could not connect to MongoDB.", {
          cause: error,
        });
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
