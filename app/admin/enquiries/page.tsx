import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { match } from "@/lib/match";
import { naira, type Enquiry, type Listing } from "@/lib/data";
import { markContacted } from "../actions";

export default async function Enquiries() {
  await requireAdmin();
  const all = await (await getDb()).collection<Enquiry>("enquiries").find().sort({ createdAt: -1 }).limit(100).toArray();
  const listings = await (await getDb()).collection<Listing>("properties").find({ published: true }).limit(500).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Enquiries</h1>
      {all.map((e) => (
        <form key={String(e._id)} action={markContacted.bind(null, String(e._id))} className="mt-4 border-t border-line pt-3">
          <p><strong>{e.name}</strong>, {e.contact} ({e.status})<br />{e.message}<br /><span className="text-sm text-muted">{e.propertyId ? `Property ${e.propertyId}` : "Property request"}</span></p>
          {!e.propertyId && listings.flatMap((p) => {
            const m = match({ city: e.city, type: e.type || undefined, budget: Number(e.budget) || undefined }, p);
            return m ? [{ p, m }] : [];
          }).slice(0, 5).map(({ p, m }) => (
            <p key={String(p._id)} className="text-sm">Match: <a className="underline" href={`/properties/${p._id}`}>{p.title}</a>, {naira(p.price)}. Why: {m.reasons.join(", ")}.{m.missing.length > 0 && ` Not stated: ${m.missing.join(", ")}.`}</p>
          ))}
          {e.status === "new" && <button className="underline">Mark contacted</button>}
        </form>
      ))}
    </main>
  );
}
