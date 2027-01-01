import { betterAuth, type BetterAuthOptions } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { hash, verify } from "@node-rs/argon2";
import { MongoClient } from "mongodb";
import { env } from "./env";

export function createAuth(database: BetterAuthOptions["database"], secret: string, onSignIn?: (userId: string) => Promise<void>) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return betterAuth({
    database,
    secret,
    // Same-site requests are allowed on whichever address serves the app (preview links, custom domain).
    trustedOrigins: (request?: Request) => {
      const host = request?.headers.get("host");
      return host ? [`https://${host}`] : [];
    },
    baseURL: process.env.APP_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000"),
    emailAndPassword: {
      enabled: true,
      // Public sign-up creates customers only: "role" cannot be set by the caller.
      minPasswordLength: 8,
      password: { hash: (p) => hash(p), verify: ({ hash: h, password }) => verify(h, password) },
    },
    user: {
      modelName: "users",
      additionalFields: { role: { type: "string", defaultValue: "customer", input: false } },
    },
    session: { modelName: "sessions", expiresIn: 60 * 60 * 8 },
    rateLimit: { enabled: true, storage: "database" },
    databaseHooks: { session: { create: { after: async (s) => { await onSignIn?.(s.userId); } } } },
    plugins: [twoFactor({ issuer: "Ogahq" }), nextCookies()],
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  if (!instance) {
    const { MONGODB_URI, MONGODB_DB, AUTH_SECRET } = env();
    const db = new MongoClient(MONGODB_URI).db(MONGODB_DB);
    instance = createAuth(mongodbAdapter(db), AUTH_SECRET, async (userId) => {
      await db.collection("auditLogs").insertOne({ action: "session.created", userId, at: new Date() });
    });
  }
  return instance;
}
