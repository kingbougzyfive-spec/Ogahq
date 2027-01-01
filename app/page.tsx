import Link from "next/link";
import { connection } from "next/server";
import type { Filter } from "mongodb";
import { getDb } from "@/lib/db";
import { checks, naira, types, type Listing } from "@/lib/data";
const field = "p-3";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const q = await searchParams;
  const type = types.find((t) => t === q.type);
  const city = typeof q.city === "string" ? q.city.trim().slice(0, 60) : "";
  const max = Number(q.max);
  const filter: Filter<Listing> = { published: true };
  if (type) filter.type = type;
  if (city) filter.city = { $regex: "^" + city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (max > 0) filter.price = { $lte: max };
  const found = await (await getDb()).collection<Listing>("properties").find(filter).sort({ createdAt: -1 }).limit(30).toArray();
  const covers = await (await getDb()).collection("propertyMedia").aggregate<{ _id: string; photo: unknown }>([{ $match: { propertyId: { $in: found.map((p) => String(p._id)) } } }, { $group: { _id: "$propertyId", photo: { $first: "$_id" } } }]).toArray();
  const cover = new Map(covers.map((c) => [c._id, String(c.photo)]));
  return (
    <main className="home mx-auto max-w-5xl space-y-16 px-4 py-10">
      <section className="py-8 text-center">
        <p className="text-sm font-semibold text-accent">Property discovery for Nigeria</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">Know what has been checked before you view.</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">Homes, land and commercial space, with each verification step shown separately.</p>
        <form action="/#listings" className="glass mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2 p-4">
          <select name="type" defaultValue={type ?? ""} aria-label="Type" className={field}><option value="">All types</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
          <input name="city" defaultValue={city} placeholder="City" aria-label="City" className={field} />
          <input name="max" type="number" defaultValue={max || ""} placeholder="Maximum ₦" aria-label="Maximum price" className={field} />
          <button className="rounded-full bg-accent px-8 py-3 text-paper">Search</button>
        </form>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[["buy", "Buy a home"], ["rent", "Rent"], ["land", "Buy land"], ["commercial", "Commercial"]].map(([t, label]) => (
          <Link key={t} href={`/?type=${t}#listings`} className="glass card p-5 text-lg font-semibold">{label} <span aria-hidden>→</span></Link>
        ))}
      </section>

      <section id="listings" className="scroll-mt-32">
        <h2 className="text-2xl font-bold">Latest listings</h2>
        {found.length === 0 && <div className="glass mt-4 p-6">No listings match yet. <Link className="underline" href="/find-property">Tell us what you need.</Link></div>}
        <form action="/compare">
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((p) => (
              <div key={String(p._id)} className="glass card overflow-hidden">
                <Link href={`/properties/${p._id}`} className="block">
                  {cover.has(String(p._id)) ? <img src={`/photos/${cover.get(String(p._id))}`} alt={p.title} className="h-44 w-full object-cover" /> : <span className="flex h-44 items-center justify-center text-muted">Photo coming soon</span>}
                  <span className="block p-4"><strong>{p.title}</strong><br />{p.area}, {p.city}<br /><span className="text-lg font-bold text-accent">{naira(p.price)}</span><br /><span className="text-sm text-muted">{p.checks.length} of 5 checks recorded</span></span>
                </Link>
                <label className="flex gap-2 px-4 pb-4 text-sm"><input type="checkbox" name="id" value={String(p._id)} />Compare</label>
              </div>
            ))}
          </div>
          {found.length > 1 && <button className="glass mt-4 px-5 py-2">Compare selected</button>}
        </form>
      </section>

      <section id="passport" className="scroll-mt-32">
        <h2 className="text-2xl font-bold">The Property Passport</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-5">{checks.map((c, i) => <div key={c} className="glass p-4"><span className="text-2xl font-bold text-accent">{i + 1}</span><p className="mt-2 text-sm">{c}</p></div>)}</div>
        <p className="mt-3 text-sm text-muted">Each listing shows which of these are recorded. They do not prove ownership or guarantee title.</p>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div id="partners" className="glass scroll-mt-32 p-7"><h2 className="text-2xl font-bold">For developers and agencies</h2><p className="mt-3 text-muted">Submit listings for review and track which are live.</p><Link href="/find-property" className="mt-5 inline-block rounded-full bg-accent px-5 py-3 text-paper">Ask about partnering</Link></div>
        <div id="diaspora" className="glass scroll-mt-32 p-7"><h2 className="text-2xl font-bold">Buying from abroad?</h2><p className="mt-3 text-muted">Tell us your needs. Ask about viewing coordination and introductions to independent inspectors and lawyers.</p><Link href="/find-property" className="mt-5 inline-block rounded-full bg-accent px-5 py-3 text-paper">Send a request</Link></div>
      </section>
    </main>
  );
}
