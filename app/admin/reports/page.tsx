import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";

export default async function Reports() {
  await requireAdmin();
  const db = await getDb();
  const since = { $gt: new Date(Date.now() - 30 * 86_400_000) };
  const figures = await Promise.all([
    db.collection("enquiries").countDocuments({ createdAt: since }),
    db.collection("properties").countDocuments({ published: true }),
    db.collection("properties").countDocuments({ published: false }),
    db.collection("outreachDrafts").countDocuments({ approved: false }),
    db.collection("users").countDocuments({ role: "partner" }),
  ]);
  const stages = await db.collection("leads").aggregate<{ _id: string | null; n: number }>([{ $group: { _id: "$stage", n: { $sum: 1 } } }]).toArray();
  const labels = ["Enquiries in the last 30 days", "Live listings", "Unpublished listings", "Drafts awaiting approval", "Partners"];
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Reports</h1>
      {labels.map((l, i) => <p key={l} className="border-b border-line py-2">{l}: {figures[i]}</p>)}
      <h2 className="mt-8 text-xl font-semibold">Leads by stage</h2>
      {stages.map((s) => <p key={String(s._id)} className="border-b border-line py-2">{s._id ?? "discovered"}: {s.n}</p>)}
      <a href="/admin/export" className="mt-6 inline-block underline">Download leads (CSV)</a>
    </main>
  );
}
