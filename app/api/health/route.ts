import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Reports only whether settings are present, never their values or any error text. */
export async function GET() {
  const password = process.env.ADMIN_PASSWORD?.trim();
  const report = {
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    adminEmail: process.env.ADMIN_EMAIL?.trim() ? "set" : "missing",
    adminPassword: !password ? "missing" : password.length < 8 ? "too short" : "set",
    authSecret: (process.env.AUTH_SECRET?.length ?? 0) >= 32 ? "set" : "missing or too short",
  };
  try {
    await (await getDb()).command({ ping: 1 });
    return Response.json({ ...report, database: "connected" });
  } catch {
    return Response.json({ ...report, database: "unavailable" }, { status: 503 });
  }
}
