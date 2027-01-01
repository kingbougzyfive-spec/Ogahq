import Link from "next/link";
import { journey } from "@/lib/journey";

export const metadata = { title: "Buy property in Nigeria from abroad | Ogahq", description: "A step by step remote property journey for Nigerians in the diaspora." };
const about = ["Tell us the city, budget and purpose.", "Compare options and see which checks are recorded.", "An independent person visits and reports what they see.", "Title documents are searched at the relevant land registry.", "Your own lawyer reviews before you commit.", "Pay in stages, by traceable transfer, against a written agreement.", "Collect documents and keys, and plan management."];

export default function Diaspora() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-3xl font-bold">Buy in Nigeria from abroad</h1>
      <p className="mt-2 text-muted">Create an account, send a request while signed in, and follow each step online.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2">
        {journey.map((step, i) => <li key={step} className="glass p-4"><strong>{i + 1}. {step}</strong><p className="mt-1 text-sm text-muted">{about[i]}</p></li>)}
      </ol>
      <h2 className="mt-8 text-xl font-bold">Protect your money</h2>
      <p className="mt-2">Never pay before independent inspection and title checks. Use a lawyer who does not work for the seller. Inspectors and lawyers are independent professionals with their own fees.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/register" className="rounded-full bg-accent px-5 py-3 text-paper">Create account</Link><Link href="/find-property" className="glass px-5 py-3">Send a request</Link></div>
    </main>
  );
}
