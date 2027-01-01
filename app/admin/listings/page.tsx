import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { checks, naira, types, type Listing } from "@/lib/data";
import { addPhoto } from "../photo-actions";
import { addListing, setChecks, setPublished } from "../actions";
const field = "mt-1 block w-full rounded border border-line bg-paper p-2";

export default async function Listings() {
  await requireAdmin();
  const all = await (await getDb()).collection<Listing>("properties").find().sort({ createdAt: -1 }).limit(100).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Listings</h1>
      <form action={addListing} className="mt-4 space-y-3">
        {["title", "city", "area", "price", "advertiser"].map((n) => <label key={n} className="block capitalize">{n}<input name={n} type={n === "price" ? "number" : "text"} required className={field} /></label>)}
        <label className="block">Bedrooms (blank for land)<input name="bedrooms" type="number" min={0} className={field} /></label>
        <label className="block">Type<select name="type" className={field}>{types.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="block">Description<textarea name="description" required className={field} /></label>
        {checks.map((c) => <label key={c} className="flex gap-2"><input type="checkbox" name="checks" value={c} />{c}</label>)}
        <button className="rounded bg-accent px-4 py-2 text-paper">Save as draft</button>
      </form>
      {all.map((p) => (
        <div key={String(p._id)} className="mt-3 border-t border-line pt-3">
        <form action={setPublished.bind(null, String(p._id), !p.published)} className="flex justify-between gap-3">
          <span>{p.title}, {naira(p.price)} ({p.published ? "live" : "draft"})</span>
          <button className="underline">{p.published ? "Unpublish" : "Publish"}</button>
        </form>
        <p className="text-sm text-muted">{p.advertiser}. {(p as Listing & { evidence?: string }).evidence}</p>
        <form action={setChecks.bind(null, String(p._id))} className="mt-2 text-sm">
          {checks.map((c) => <label key={c} className="flex gap-2"><input type="checkbox" name="checks" value={c} defaultChecked={p.checks.includes(c)} />{c}</label>)}
          <button className="underline">Save checks</button>
        </form>
        <form action={addPhoto.bind(null, String(p._id))} className="mt-2 flex flex-wrap gap-2 text-sm">
          <input type="file" name="photo" accept="image/jpeg" required aria-label="JPEG photo under 900 KB" />
          <button className="underline">Add photo (JPEG, under 900 KB)</button>
        </form>
        </div>
      ))}
    </main>
  );
}
