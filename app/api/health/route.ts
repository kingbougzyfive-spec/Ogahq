import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await (await getDb()).command({ ping: 1 });
    return Response.json({ ok: true, database: "connected" });
  } catch {
    // Never return the error: it can reveal connection details.
    return Response.json({ ok: false, database: "unavailable" }, { status: 503 });
  }
}
