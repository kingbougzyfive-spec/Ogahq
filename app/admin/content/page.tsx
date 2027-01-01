import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { addContent, removeContent } from "./actions";
const field = "mt-1 block w-full p-2";

export default async function Content() {
  await requireAdmin();
  const db = await getDb();
  const [people, articles] = await Promise.all(["professionals", "articles"].map((c) => db.collection(c).find().sort({ createdAt: -1 }).limit(100).toArray()));
  const list = (kind: "professionals" | "articles", items: typeof people) => items.map((i) => <form key={String(i._id)} action={removeContent.bind(null, kind, String(i._id))} className="flex justify-between border-t border-line py-2"><span>{i.name ?? i.title}</span><button className="underline">Remove</button></form>);
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold">Content</h1>
      <h2 className="mt-6 font-bold">Add a professional</h2>
      <form action={addContent.bind(null, "professionals")} className="space-y-2">
        {([["name", "Name"], ["role", "Profession"], ["city", "City"], ["about", "About"], ["checked", "What you checked (or: nothing yet)"]] as const).map(([n, l]) => <label key={n} className="block">{l}<input name={n} required className={field} /></label>)}
        <label className="flex gap-2"><input type="checkbox" name="consent" required />They agreed to be listed</label>
        <button className="rounded-full bg-accent px-4 py-2 text-paper">Publish profile</button>
      </form>
      {list("professionals", people)}
      <h2 className="mt-6 font-bold">Write a guide</h2>
      <form action={addContent.bind(null, "articles")} className="space-y-2">
        <label className="block">Title<input name="title" required className={field} /></label>
        <label className="block">Text<textarea name="body" required rows={8} className={field} /></label>
        <button className="rounded-full bg-accent px-4 py-2 text-paper">Publish guide</button>
      </form>
      {list("articles", articles)}
    </main>
  );
}
