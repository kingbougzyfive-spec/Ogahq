import Link from "next/link";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import SignOut from "./sign-out";

export default async function Admin() {
  await requireAdmin();
  const db = await getDb();
  const items = [["listings", "properties", "Listings"], ["enquiries", "enquiries", "Enquiries"], ["leads", "leads", "Leads"]];
  const counts = await Promise.all(items.map(([, c]) => db.collection(c).countDocuments()));
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Command centre</h1>
      {items.map(([path, , label], i) => <Link key={path} href={`/admin/${path}`} className="mt-3 block rounded border border-line p-4">{label}: {counts[i]}</Link>)}
      <nav className="mt-8 flex flex-wrap gap-6"><Link className="underline" href="/admin/intelligence">Market intelligence</Link><Link className="underline" href="/admin/content">Content</Link><Link className="underline" href="/admin/reports">Reports</Link><Link className="underline" href="/admin/partners">Partners</Link><Link className="underline" href="/admin/security">Change password</Link><SignOut /></nav>
    </main>
  );
}
