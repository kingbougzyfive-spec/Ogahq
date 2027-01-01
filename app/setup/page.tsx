import Link from "next/link";
import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { setupAdmin } from "./actions";

export const metadata = { title: "Admin setup | Ogahq", robots: { index: false } };
const errors: Record<string, string> = { settings: "Add ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_SECRET (32+ characters) in Vercel, then redeploy.", secret: "That secret does not match.", password: "Use 12 to 128 characters.", taken: "That email already has an account. Choose another ADMIN_BOOTSTRAP_EMAIL." };

export default async function Setup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  const done = await (await getDb()).collection("users").findOne({ role: "super_admin" });
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-6 py-10">
      <h1 className="text-2xl font-bold">Admin setup</h1>
      {done ? <p className="mt-4">Setup is complete. <Link className="underline" href="/login">Sign in</Link>.</p> : (
        <form action={setupAdmin} className="mt-4 space-y-3">
          {error && <p role="alert">{errors[error] ?? "Setup failed."}</p>}
          <label className="block">Bootstrap secret<input name="secret" type="password" required className="mt-1 w-full p-3" /></label>
          <label className="block">New admin password<input name="password" type="password" minLength={12} maxLength={128} required className="mt-1 w-full p-3" /></label>
          <button className="bg-accent px-5 py-3 text-paper">Create admin</button>
        </form>
      )}
    </main>
  );
}
