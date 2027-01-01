import RecentlyViewed from "./recently-viewed";
import Link from "next/link";
import { connection } from "next/server";
import type { Filter } from "mongodb";
import { getDb } from "@/lib/db";
import { naira, types, type Listing } from "@/lib/data";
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
  const beds = Number(q.beds);
  if (beds > 0) filter.bedrooms = { $gte: beds };
  const found = await (await getDb()).collection<Listing>("properties").find(filter).sort(q.sort === "low" ? { price: 1 } : q.sort === "high" ? { price: -1 } : { createdAt: -1 }).limit(30).toArray();
  const covers = await (await getDb()).collection("propertyMedia").aggregate<{ _id: string; photo: unknown }>([{ $match: { propertyId: { $in: found.map((p) => String(p._id)) } } }, { $group: { _id: "$propertyId", photo: { $first: "$_id" } } }]).toArray();
  const cover = new Map(covers.map((c) => [c._id, String(c.photo)]));
  const db = await getDb();
  const [live, pros, guides] = await Promise.all([db.collection("properties").countDocuments({ published: true }), db.collection("professionals").countDocuments(), db.collection("articles").find().sort({ createdAt: -1 }).limit(3).toArray()]);
  return (
    <main className="home mx-auto max-w-5xl space-y-8 px-4 py-4">
      <section className="py-2 text-center">
        <p className="text-sm font-semibold text-accent">Property discovery for Nigeria</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-bold tracking-tight md:text-4xl">Know what has been checked before you view.</h1>
        <p className="mx-auto mt-2 max-w-xl text-muted">Homes, land and commercial space, with each verification step shown separately.</p>
        <form action="/#listings" className="glass mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2 p-3">
          <select name="type" defaultValue={type ?? ""} aria-label="Type" className={field}><option value="">All types</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
          <input name="city" defaultValue={city} placeholder="City" aria-label="City" className={field} />
          <input name="max" type="number" defaultValue={max || ""} placeholder="Maximum ₦" aria-label="Maximum price" className={field} />
          <select name="beds" defaultValue={beds || ""} aria-label="Bedrooms" className={field}><option value="">Any bedrooms</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ bedrooms</option>)}</select>
          <select name="sort" defaultValue={typeof q.sort === "string" ? q.sort : ""} aria-label="Sort" className={field}><option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
          <button className="rounded-full bg-accent px-8 py-3 text-paper">Search</button>
        </form>
        <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">{["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Enugu", "Benin City", "Uyo", "Kano", "Asaba"].map((c) => <Link key={c} href={`/?city=${encodeURIComponent(c)}#listings`} className="glass px-3 py-1">{c}</Link>)}</div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["buy", "Buy a home"], ["rent", "Rent"], ["land", "Buy land"], ["commercial", "Commercial"]].map(([t, label]) => (
          <Link key={t} href={`/${t}`} className="glass card px-4 py-3 font-semibold">{label} <span aria-hidden>→</span></Link>
        ))}
      </section>

      <section id="listings" className="scroll-mt-32">
        <h2 className="text-xl font-bold">Latest listings</h2>
        {found.length === 0 && <div className="glass mt-4 p-6">No listings match yet. <Link className="underline" href="/find-property">Tell us what you need.</Link></div>}
        <form action="/compare">
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((p) => (
              <div key={String(p._id)} className="glass card overflow-hidden">
                <Link href={`/properties/${p._id}`} className="block">
                  {cover.has(String(p._id)) ? <img src={`/photos/${cover.get(String(p._id))}`} alt={p.title} className="h-36 w-full object-cover" /> : <span className="flex h-36 items-center justify-center text-muted">Photo coming soon</span>}
                  <span className="block p-4"><strong>{p.title}</strong><br />{p.area}, {p.city}<br /><span className="text-lg font-bold text-accent">{naira(p.price)}</span><br /><span className="text-sm text-muted">{p.checks.length} of 5 checks recorded</span></span>
                </Link>
                <label className="flex gap-2 px-4 pb-4 text-sm"><input type="checkbox" name="id" value={String(p._id)} />Compare</label>
              </div>
            ))}
          </div>
          {found.length > 1 && <button className="glass mt-4 px-5 py-2">Compare selected</button>}
        </form>
      </section>

      <section>
        <h2 className="text-xl font-bold">Everything for your property journey</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["/find-property", "Concierge search", "Send your needs once."], ["/areas", "Explore cities", "Start with location."], ["/professionals", "Find professionals", `${pros} listed`], ["/tools", "Calculators", "Savings, loans, yield."], ["/how-it-works", "Property Passport", "See what is checked."], ["/diaspora", "Diaspora desk", "Follow from abroad."], ["/partners", "List with us", "For agencies."], ["/guides", "Guides", "Learn before you pay."]].map(([href, title, text]) => <Link key={href} href={href} className="glass card p-4"><strong>{title}</strong><span className="mt-1 block text-sm text-muted">{text}</span></Link>)}
        </div>
        <p className="mt-3 text-center text-sm text-muted">{live} live listings</p>
      </section>
      {guides.length > 0 && <section><h2 className="text-xl font-bold">Latest guides</h2>{guides.map((a) => <Link key={String(a._id)} href={`/guides/${a._id}`} className="glass mt-2 block px-4 py-3">{a.title}</Link>)}</section>}
      <section>
        <h2 className="text-xl font-bold">Your journey in four steps</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-4">{[["Tell us", "City, budget and purpose."], ["Compare", "Prices and recorded checks."], ["Inspect", "See it, or send someone independent."], ["Verify and pay", "Lawyer review before money moves."]].map(([t, d], i) => <li key={t} className="glass p-4"><span className="font-bold text-accent">0{i + 1}</span><h3 className="font-bold">{t}</h3><p className="text-sm text-muted">{d}</p></li>)}</ol>
      </section>
      <section className="grid gap-3 md:grid-cols-3">{[["Buyers and renters", "Save, compare and follow your enquiries.", "/register", "Create account"], ["Diaspora", "Plan a purchase from abroad, step by step.", "/diaspora", "See the journey"], ["Agencies and developers", "Submit listings for review.", "/partners", "Partner with us"]].map(([t, d, href, cta]) => <div key={t} className="glass card p-5"><h2 className="font-bold">{t}</h2><p className="mt-1 text-sm text-muted">{d}</p><Link href={href} className="mt-3 inline-block font-semibold text-accent">{cta} →</Link></div>)}</section>
      <section>
        <h2 className="text-xl font-bold">Warning signs</h2>
        <ul className="glass mt-3 grid gap-2 p-5 text-sm md:grid-cols-2">{["Pressure to pay today", "No access for inspection", "Documents sent only as photos", "Payment to an unrelated person", "A price far below similar properties", "Reluctance to involve your lawyer"].map((w) => <li key={w}>⚠ {w}</li>)}</ul>
      </section>
      <section className="glass p-6 text-center"><h2 className="text-2xl font-bold">Cannot find it yet?</h2><p className="mt-1 text-muted">Tell us what you need.</p><Link href="/find-property" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 text-paper">Find me a property</Link></section>
      <RecentlyViewed />
    </main>
  );
}
