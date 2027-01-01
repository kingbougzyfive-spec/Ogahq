import Link from "next/link";
import { ObjectId } from "mongodb";
import { requireCustomer } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { naira, type Enquiry, type Listing } from "@/lib/data";
import { journey } from "@/lib/journey";
import SignOut from "../admin/sign-out";
import { setSaved } from "./actions";

export default async function Account() {
  const user = await requireCustomer();
  const db = await getDb();
  const ids = (await db.collection<{ userId: string; propertyId: string }>("savedProperties").find({ userId: user.id }).toArray()).map((s) => new ObjectId(s.propertyId));
  const saved = await db.collection<Listing>("properties").find({ _id: { $in: ids }, published: true }).toArray();
  const sent = await db.collection<Enquiry>("enquiries").find({ userId: user.id }).sort({ createdAt: -1 }).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{user.name}</h1>
      <nav className="mt-3 flex gap-6"><Link className="underline" href="/account/security">Change password</Link><SignOut /></nav>
      <h2 className="mt-8 text-xl font-semibold">Saved properties</h2>
      {saved.length === 0 && <p>Nothing saved yet. <Link className="underline" href="/">Search listings</Link>.</p>}
      {saved.map((p) => (
        <form key={String(p._id)} action={setSaved.bind(null, String(p._id), false)} className="flex justify-between gap-3 border-t border-line py-3">
          <Link href={`/properties/${p._id}`}>{p.title}, {naira(p.price)}</Link><button className="underline">Remove</button>
        </form>
      ))}
      <h2 className="mt-8 text-xl font-semibold">Your enquiries</h2>
      {sent.length === 0 && <p>Enquiries you send while signed in appear here.</p>}
      {sent.map((e) => (
        <div key={String(e._id)} className="border-t border-line py-3">
          <p>{e.message}<br /><span className="text-muted">Reference {String(e._id)}</span></p>
          <progress value={(e.step ?? 0) + 1} max={journey.length} className="mt-2 w-full" aria-label="Journey progress" />
          <p className="font-semibold">Step {(e.step ?? 0) + 1} of {journey.length}: {journey[e.step ?? 0]}</p>
          {e.update && <p>{e.update}</p>}
        </div>
      ))}
    </main>
  );
}
