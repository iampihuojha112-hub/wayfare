import mongoose from "mongoose";

/**
 * Cached Mongoose connection.
 *
 * Next.js dev mode hot-reloads modules on every save; without caching we would
 * open a new connection per reload and exhaust the Atlas pool. We stash the
 * connection promise on `globalThis` so it survives reloads.
 */

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _wayfareMongoose: MongooseCache | undefined;
}

const cache: MongooseCache =
  global._wayfareMongoose ?? (global._wayfareMongoose = { conn: null, promise: null });

/** Connect (or reuse a connection) to MongoDB. Throws a clear error if unset. */
export async function dbConnect(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (see .env.example) before running Wayfare.",
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        // Keep the connection lean for serverless/Vercel.
        maxPoolSize: 10,
      })
      .then((m) => m);
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw friendlyMongoError(err);
  }

  return cache.conn;
}

/** Turn cryptic driver errors into actionable guidance. */
function friendlyMongoError(err: unknown): Error {
  const msg = err instanceof Error ? err.message : String(err);
  if (/bad auth|authentication failed|auth ?failed/i.test(msg)) {
    return new Error(
      "MongoDB authentication failed. Check the username/password in MONGODB_URI (.env.local) — the password placeholder must be replaced with your real Atlas password.",
    );
  }
  if (/ENOTFOUND|querySrv|getaddrinfo|ECONNREFUSED|timed out|ETIMEDOUT/i.test(msg)) {
    return new Error(
      "Couldn't reach MongoDB. Verify the cluster host in MONGODB_URI and that your IP is allow-listed in Atlas (Network Access).",
    );
  }
  return err instanceof Error ? err : new Error(msg);
}
