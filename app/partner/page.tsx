import Link from "next/link";
import { requirePartner } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { naira, types, type Listing } from "@/lib/data";
import SignOut from "../admin/sign-out";
import { submitListing } from "./actions";
const field = "mt-1 block w-full rounded border border-line bg-paper p-2";

export default async function Partner() {
  const { user } = await requirePartner();
  const mine = await (await getDb()).collection<Listing & { ownerId: string }>("properties").find({ ownerId: user.id }).sort({ createdAt: -1 }).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{user.name}</h1>
      <nav className="mt-3 flex gap-6"><Link className="underline" href="/partner/security">Change password</Link><SignOut /></nav>
      <h2 className="mt-8 text-xl font-semibold">Submit a listing</h2>
      <form action={submitListing} className="mt-3 space-y-3">
        {["title", "city", "area", "price"].map((n) => <label key={n} className="block capitalize">{n}<input name={n} type={n === "price" ? "number" : "text"} required className={field} /></label>)}
        <label className="block">Bedrooms (blank for land)<input name="bedrooms" type="number" min={0} className={field} /></label>
        <label className="block">Type<select name="type" className={field}>{types.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="block">Description<textarea name="description" required className={field} /></label>
        <label className="block">Evidence you can show (authority to advertise, title documents held)<textarea name="evidence" maxLength={500} className={field} /></label>
        <button className="rounded bg-accent px-4 py-2 text-paper">Send for review</button>
      </form>
      <h2 className="mt-8 text-xl font-semibold">Your listings</h2>
      {mine.map((p) => <p key={String(p._id)} className="border-t border-line py-3">{p.title}, {naira(p.price)}: {p.published ? "live" : "awaiting review"}</p>)}
    </main>
  );
}
