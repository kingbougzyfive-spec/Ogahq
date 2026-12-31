import { connection } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { checks, naira, type Listing } from "@/lib/data";

export default async function Compare({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  await connection();
  const ids = [(await searchParams).id ?? []].flat().filter((i) => ObjectId.isValid(i)).slice(0, 4);
  const found = ids.length ? await (await getDb()).collection<Listing>("properties").find({ _id: { $in: ids.map((i) => new ObjectId(i)) }, published: true }).toArray() : [];
  const rows: [string, (p: Listing) => string][] = [
    ["Property", (p) => p.title], ["Price", (p) => naira(p.price)], ["Location", (p) => `${p.area}, ${p.city}`], ["Type", (p) => p.type], ["Advertiser", (p) => p.advertiser],
    ...checks.map((c): [string, (p: Listing) => string] => [c, (p) => (p.checks.includes(c) ? "Recorded" : "Not recorded")]),
  ];
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-semibold">Compare properties</h1>
      {found.length < 2 ? <p className="mt-4">Select two to four listings on the homepage.</p> : (
        <div className="mt-6 overflow-x-auto"><table className="text-left">
          <tbody>{rows.map(([label, value]) => <tr key={label} className="border-b border-line align-top"><th className="p-2">{label}</th>{found.map((p) => <td key={String(p._id)} className="min-w-40 p-2">{value(p)}</td>)}</tr>)}</tbody>
        </table></div>
      )}
    </main>
  );
}
