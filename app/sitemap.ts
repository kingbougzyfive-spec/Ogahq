import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const live = await (await getDb()).collection("properties").find({ published: true }, { projection: { _id: 1 } }).limit(5000).toArray();
  return [...["", "/find-property", "/diaspora", "/buy", "/rent", "/land", "/commercial", "/areas", "/how-it-works", "/tools", "/partners", "/about", "/professionals", "/guides", "/privacy", "/terms"].map((p) => ({ url: base + p })), ...live.map((p) => ({ url: `${base}/properties/${p._id}` }))];
}
