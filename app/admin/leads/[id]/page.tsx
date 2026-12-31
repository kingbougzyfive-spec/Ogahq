import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { contactKey, type Lead } from "@/lib/data";
import { canContact, channels } from "@/lib/draft";
import { approveDraft, createDraft } from "./actions";
const field = "block w-full rounded border border-line bg-paper p-2";

export default async function Drafts({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const db = await getDb();
  const lead = await db.collection<Lead>("leads").findOne({ _id: new ObjectId(id) });
  if (!lead) notFound();
  const allowed = canContact(lead, !!(await db.collection("suppressionRecords").findOne({ key: contactKey(lead.contact) })));
  const drafts = await db.collection("outreachDrafts").find({ leadId: id }).sort({ createdAt: -1 }).limit(10).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{lead.title}</h1>
      <p>{lead.snippet}</p>
      {(await searchParams).error && <p role="alert">No draft created. Check the API key, or the limit of 50 a day.</p>}
      {!allowed ? <p className="mt-4">Contact is blocked for this lead.</p> : (
        <>
          <form action={createDraft.bind(null, id)} className="mt-4 flex gap-2">
            <select name="channel" aria-label="Channel" className={field}>{channels.map((c) => <option key={c}>{c}</option>)}</select>
            <button className="rounded bg-accent px-4 text-paper">Draft</button>
          </form>
          {drafts.map((d) => (
            <form key={String(d._id)} action={approveDraft.bind(null, id, String(d._id))} className="mt-6 border-t border-line pt-3">
              <p>{d.channel}: {d.approved ? "approved" : "needs review"}</p>
              <textarea name="draft" rows={8} defaultValue={d.draft} aria-label="Draft" className={field} />
              <p className="text-sm text-muted">Facts used: {d.factsUsed.join("; ")}. Missing: {d.missing.join("; ") || "none listed"}.</p>
              <button className="underline">Approve</button>
            </form>
          ))}
        </>
      )}
    </main>
  );
}
