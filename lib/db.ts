import mongoose from "mongoose";

/** Thrown whenever the database is missing from the config or can't be reached. */
export class DatabaseUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "DatabaseUnavailableError";
  }
}

type ConnectionCache = {
  promise: Promise<typeof mongoose> | null;
  failedAt: number;
};

// Survives hot reloads in development, so we don't open a connection per edit.
const globalForDb = globalThis as typeof globalThis & { dbCache?: ConnectionCache };
const cache: ConnectionCache = (globalForDb.dbCache ??= { promise: null, failedAt: 0 });

/** How long to wait for a server before giving up on a request. */
const CONNECT_TIMEOUT_MS = 4_000;
/** After a failure, answer immediately for this long instead of making every visitor wait. */
const RETRY_AFTER_MS = 20_000;

export async function dbConnect(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new DatabaseUnavailableError("MONGODB_URI is not set. Add it to .env.local and restart the server.");
  }

  if (mongoose.connection.readyState === 1) return mongoose;

  if (Date.now() - cache.failedAt < RETRY_AFTER_MS) {
    throw new DatabaseUnavailableError("The database was unreachable a moment ago. Retrying shortly.");
  }

  cache.promise ??= mongoose.connect(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS,
  });

  try {
    const connection = await cache.promise;
    cache.failedAt = 0;
    return connection;
  } catch (cause) {
    cache.failedAt = Date.now();
    console.warn(`[db] Could not connect to MongoDB: ${cause instanceof Error ? cause.message : String(cause)}`);
    throw new DatabaseUnavailableError("Could not connect to the database.", { cause });
  } finally {
    // Never keep a settled promise: a rejected one would otherwise fail every later request.
    cache.promise = null;
  }
}
