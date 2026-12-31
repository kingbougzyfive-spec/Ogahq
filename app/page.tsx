import Link from "next/link";
import { connection } from "next/server";
import type { Filter } from "mongodb";
import { getDb } from "@/lib/db";
import { naira, types, type Listing } from "@/lib/data";
const field = "rounded border border-line bg-paper p-3";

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
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-semibold">Know what has been checked before you view.</h1>
      <form className="mt-6 flex flex-wrap gap-2">
        <select name="type" defaultValue={type ?? ""} aria-label="Type" className={field}><option value="">All types</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
        <input name="city" defaultValue={city} placeholder="City" aria-label="City" className={field} />
        <input name="max" type="number" defaultValue={max || ""} placeholder="Maximum ₦" aria-label="Maximum price" className={field} />
        <button className="rounded bg-accent px-4 text-paper">Search</button>
      </form>
      {found.length === 0 && <p className="mt-8">No listings match yet. Try another search, or send us a request.</p>}
      <form action="/compare">
      {found.map((p) => (
        <div key={String(p._id)}>
        <Link href={`/properties/${p._id}`} className="mt-4 block rounded border border-line p-4">
          <strong>{p.title}</strong><br />{p.area}, {p.city}<br />{naira(p.price)}<br />
          <span className="text-muted">{p.checks.length} of 5 checks recorded</span>
        </Link>
        <label className="mt-1 flex gap-2 text-sm"><input type="checkbox" name="id" value={String(p._id)} />Compare</label>
        </div>
      ))}
      {found.length > 1 && <button className="mt-4 rounded border border-line px-4 py-2">Compare selected</button>}
      </form>
    </main>
  );
}
