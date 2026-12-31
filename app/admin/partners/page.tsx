import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { addPartner, removePartner } from "./actions";
const field = "mt-1 block w-full rounded border border-line bg-transparent p-2";

export default async function Partners() {
  await requireAdmin();
  const all = await (await getDb()).collection<{ name: string; email: string; role: string }>("users").find({ role: "partner" }).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Partners</h1>
      <form action={addPartner} className="mt-4 space-y-3">
        <label className="block">Organisation name<input name="name" required className={field} /></label>
        <label className="block">Email<input name="email" type="email" required className={field} /></label>
        <label className="block">Temporary password (12+ characters)<input name="password" type="password" minLength={12} required className={field} /></label>
        <button className="rounded bg-accent px-4 py-2 text-paper">Create partner</button>
      </form>
      {all.map((p) => (
        <form key={p.email} action={removePartner.bind(null, p.email)} className="mt-3 flex justify-between gap-3 border-t border-line pt-3">
          <span>{p.name}, {p.email}</span><button className="underline">Remove access</button>
        </form>
      ))}
    </main>
  );
}
