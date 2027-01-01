import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { checks, naira, type Listing } from "@/lib/data";
import { currentUser } from "@/lib/guard";
import { setSaved } from "@/app/account/actions";
import { siteUrl } from "@/lib/site";
import { RememberViewed } from "@/app/recently-viewed";
import CostCalculator from "@/app/cost-calculator";
import EnquiryForm from "@/app/enquiry-form";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return {};
  const p = await (await getDb()).collection<Listing>("properties").findOne({ _id: new ObjectId(id), published: true });
  if (!p) return { robots: { index: false } };
  const title = `${p.title} in ${p.area}, ${p.city}`;
  const description = p.description.slice(0, 155);
  return { title, description, alternates: { canonical: `/properties/${id}` }, openGraph: { title, description } };
}

export default async function Property({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const p = await (await getDb()).collection<Listing>("properties").findOne({ _id: new ObjectId(id), published: true });
  if (!p) notFound();
  const photos = await (await getDb()).collection("propertyMedia").find({ propertyId: id }, { projection: { _id: 1 } }).toArray();
  const user = await currentUser();
  const saved = user?.role === "customer" && (await (await getDb()).collection("savedProperties").findOne({ userId: user.id, propertyId: id }));
  const similar = await (await getDb()).collection<Listing>("properties").find({ published: true, type: p.type, city: p.city, _id: { $ne: p._id } }).limit(3).toArray();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-3xl font-semibold">{p.title}</h1>
      <p className="mt-2">{p.area}, {p.city}<br />{naira(p.price)} ({p.type})<br />{p.bedrooms ? <>{p.bedrooms} bedrooms<br /></> : null}Advertised by {p.advertiser}</p>
      {photos.map((m, i) => <img key={String(m._id)} src={`/photos/${m._id}`} alt={`${p.title}, photo ${i + 1}`} className="mt-4 w-full rounded" />)}
      <p className="mt-4 whitespace-pre-line">{p.description}</p>
      {user?.role === "customer" && <form action={setSaved.bind(null, id, !saved)}><button className="mt-4 underline">{saved ? "Remove from saved" : "Save property"}</button></form>}
      <h2 className="mt-8 text-xl font-semibold">Property Passport</h2>
      <ul>{checks.map((c) => <li key={c} className="border-b border-line py-2">{c}: {p.checks.includes(c) ? "recorded" : "not recorded"}</li>)}</ul>
      <p className="mt-2 text-sm text-muted">These checks do not prove ownership or guarantee title.</p>
      <p className="mt-4 flex flex-wrap gap-4 text-sm">Share:{[["WhatsApp", "https://wa.me/?text="], ["Facebook", "https://www.facebook.com/sharer/sharer.php?u="], ["X", "https://twitter.com/intent/tweet?url="]].map(([name, base]) => <a key={name} className="underline" target="_blank" rel="noreferrer" href={base + encodeURIComponent(`${siteUrl()}/properties/${id}`)}>{name}</a>)}</p>
      {similar.length > 0 && <section className="mt-6"><h2 className="text-xl font-semibold">Similar in {p.city}</h2>{similar.map((s) => <a key={String(s._id)} href={`/properties/${s._id}`} className="block border-b border-line py-2">{s.title}, {naira(s.price)}</a>)}</section>}
      <RememberViewed id={id} title={p.title} />
      <CostCalculator price={p.price} />
      <h2 className="mt-8 text-xl font-semibold">Enquire</h2>
      <EnquiryForm propertyId={id} {...await searchParams} />
    </main>
  );
}
