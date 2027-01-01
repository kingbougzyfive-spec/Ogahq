import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { naira, types, type Listing } from "@/lib/data";
import Story from "../story";

const stories = {
  buy: ["Buying a home", "From first search to keys in hand", "A home is a large decision. Take it one checked step at a time.", ["Set your budget", "Include agency, legal and registration costs, not only the price."], ["Inspect", "See it yourself or send someone independent."], ["Verify, then pay", "Have your lawyer check the title before money moves."]],
  rent: ["Renting", "Find a place without paying twice", "Know the full move-in cost and who you are paying.", ["List every fee", "Ask for rent, agency, legal, caution and service charges in writing."], ["View first", "Check water, power, access and drainage during a visit."], ["Get it written", "Read the tenancy agreement and keep receipts."]],
  land: ["Buying land", "Know the ground before you own it", "Land problems are often hidden in documents and boundaries.", ["Survey", "Have a surveyor confirm the location and boundaries."], ["Search", "Check the title and any government acquisition at the land registry."], ["Agree", "Sign a written agreement prepared or reviewed by your lawyer."]],
  commercial: ["Commercial space", "Premises that work for your business", "Location, permitted use and running costs decide whether a space pays off.", ["Define needs", "Size, access, parking and power."], ["Confirm use", "Check the building is approved for your activity."], ["Negotiate", "Agree term, renewal, repairs and service charge."]],
} as const;

export default async function Category({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = types.find((t) => t === slug);
  if (!category) notFound();
  const [eyebrow, title, intro, ...steps] = stories[category];
  const found = await (await getDb()).collection<Listing>("properties").find({ published: true, type: category }).sort({ createdAt: -1 }).limit(12).toArray();
  return (
    <Story eyebrow={eyebrow} title={title} intro={intro} steps={steps.map((s) => [s[0], s[1]])} cta={["Tell us what you need", "/find-property"]}>
      <section>
        <h2 className="text-xl font-bold">Available now</h2>
        {found.length === 0 && <p className="mt-2 text-muted">Nothing published here yet. Send a request and we will look.</p>}
        <div className="mt-3 grid gap-3 md:grid-cols-3">{found.map((p) => <Link key={String(p._id)} href={`/properties/${p._id}`} className="glass card p-4"><strong>{p.title}</strong><br />{p.area}, {p.city}<br /><span className="font-bold text-accent">{naira(p.price)}</span></Link>)}</div>
      </section>
    </Story>
  );
}
