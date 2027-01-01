import { connection } from "next/server";
import { getDb } from "@/lib/db";

export const metadata = { title: "Property professionals | Ogahq" };

export default async function Professionals() {
  await connection();
  const all = await (await getDb()).collection("professionals").find().sort({ city: 1 }).limit(100).toArray();
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-3xl font-bold">Property professionals</h1>
      <p className="mt-2 text-muted">Surveyors, lawyers, inspectors, agents and more. Confirm credentials yourself before hiring.</p>
      {all.length === 0 && <p className="mt-4">Profiles are being added.</p>}
      {all.map((p) => <article key={String(p._id)} className="mt-4 border-t border-line pt-3"><h2 className="font-bold">{p.name}</h2><p className="text-accent">{p.role}, {p.city}</p><p>{p.about}</p><p className="text-sm text-muted">Checked: {p.checked}</p></article>)}
    </main>
  );
}
