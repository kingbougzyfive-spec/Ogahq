import Link from "next/link";
import { connection } from "next/server";
import { getDb } from "@/lib/db";

export const metadata = { title: "Property guides | Ogahq" };

export default async function Guides() {
  await connection();
  const all = await (await getDb()).collection("articles").find().sort({ createdAt: -1 }).limit(50).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold">Guides</h1>
      {all.length === 0 && <p className="mt-4">Guides are coming soon.</p>}
      {all.map((a) => <Link key={String(a._id)} href={`/guides/${a._id}`} className="mt-3 block border-t border-line pt-3 font-semibold">{a.title} →</Link>)}
    </main>
  );
}
