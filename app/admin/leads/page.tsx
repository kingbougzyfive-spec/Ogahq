import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { contactKey, type Lead } from "@/lib/data";
import { stages } from "@/lib/match";
import { addLead, suppress, updateLead } from "../actions";
const field = "mt-1 block w-full rounded border border-line bg-transparent p-2";
const labels = { title: "Lead title", location: "Location", contact: "Contact (optional)", sourceUrl: "Source link (optional)", snippet: "Short source note", permission: "Permission basis for contact (blank if none)" };

export default async function Leads() {
  await requireAdmin();
  const db = await getDb();
  const all = await db.collection<Lead>("leads").find().sort({ createdAt: -1 }).limit(100).toArray();
  const stopped = new Set((await db.collection("suppressionRecords").find().toArray()).map((r) => r.key));
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Leads</h1>
      <form action={addLead} className="mt-4 space-y-3">
        {Object.entries(labels).map(([n, l]) => <label key={n} className="block">{l}<input name={n} required={["title", "location", "snippet"].includes(n)} className={field} /></label>)}
        <button className="rounded bg-accent px-4 py-2 text-paper">Add lead</button>
      </form>
      {all.map((l) => {
        const blocked = l.stage === "do-not-contact" || stopped.has(contactKey(l.contact));
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
        const overdue = !!l.due && l.due < today && !["won", "lost", "do-not-contact"].includes(l.stage ?? "");
        return (
          <article key={String(l._id)} className="mt-4 border-t border-line pt-3">
            <strong>{l.title}</strong>, {l.location}{overdue && <span className="font-semibold"> (follow-up overdue)</span>}<p>{l.snippet}</p>
            {l.sourceUrl && <a className="underline" href={l.sourceUrl} rel="noreferrer" target="_blank">Source</a>}
            {blocked ? <p>Do not contact.</p> : l.permission && l.contact ? (
              <a className="block underline" href={`/admin/leads/${l._id}`}>Write a draft for {l.contact}</a>
            ) : <p className="text-muted">No draft: record a contact and permission basis first.</p>}
            {l.contact && !blocked && <form action={suppress.bind(null, l.contact)}><button className="underline">Mark do not contact</button></form>}
            <form action={updateLead.bind(null, String(l._id))} className="mt-3 grid gap-2">
              <select name="stage" defaultValue={l.stage ?? "discovered"} aria-label="Stage" className={field}>{stages.map((s) => <option key={s}>{s}</option>)}</select>
              <input name="nextAction" defaultValue={l.nextAction} placeholder="Next action" aria-label="Next action" maxLength={200} className={field} />
              <input name="due" type="date" defaultValue={l.due} aria-label="Follow-up date" className={field} />
              <button className="text-left underline">Save</button>
            </form>
          </article>
        );
      })}
    </main>
  );
}
