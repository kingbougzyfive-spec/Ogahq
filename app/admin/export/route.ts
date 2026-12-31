import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { contactKey, type Lead } from "@/lib/data";
import { csv } from "@/lib/csv";

/** Leads who objected are left out. Source notes and permission text are not exported. */
export async function GET() {
  const { user } = await requireAdmin();
  const db = await getDb();
  const stopped = new Set((await db.collection("suppressionRecords").find().toArray()).map((r) => r.key));
  const leads = (await db.collection<Lead>("leads").find().limit(5000).toArray()).filter((l) => l.stage !== "do-not-contact" && !(l.contact && stopped.has(contactKey(l.contact))));
  await db.collection("auditLogs").insertOne({ action: "leads.export", userId: user.id, count: leads.length, at: new Date() });
  const rows = [["Title", "Location", "Stage", "Next action", "Follow-up date"], ...leads.map((l) => [l.title, l.location, l.stage ?? "discovered", l.nextAction ?? "", l.due ?? ""])];
  return new Response(csv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="leads.csv"', "Cache-Control": "no-store" } });
}
