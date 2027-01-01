import Story from "../story";
import { checks } from "@/lib/data";

export const metadata = { title: "How it works | Ogahq" };
const faq = [["Should I pay before viewing?", "No. View it, or send someone you trust, first."], ["Does a recorded check prove ownership?", "No. Each check records only what it says."], ["Who inspects and reviews documents?", "Independent qualified professionals."]];

export default function How() {
  return (
    <Story eyebrow="How it works" title="See what is known, and what is not" intro="Every listing carries a Property Passport so you can decide what to ask next." cta={["Browse listings", "/#listings"]} steps={[["Search", "Filter by city, budget and type."], ["Compare", "Put up to four listings side by side."], ["Follow", "Signed-in customers can track their request."]]}>
      <section><h2 className="text-xl font-bold">The five checks</h2><ul className="glass mt-3 p-5">{checks.map((c) => <li key={c} className="py-1">{c}</li>)}</ul></section>
      <section><h2 className="text-xl font-bold">Before you pay</h2>{faq.map(([q, a]) => <details key={q} className="glass mt-2 px-4 py-3"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}</section>
    </Story>
  );
}
