import { z } from "zod";

const shape = z.object({ web: z.object({ results: z.array(z.object({ title: z.string(), url: z.url({ protocol: /^https?$/ }).catch(""), description: z.string().default("") })) }).optional() });
const plain = (s: string) => s.replace(/<[^>]*>/g, "");

/** Live results only. Brave's standard terms do not allow storing them, so nothing here writes to the database. */
export async function search(query: string, key: string, send: typeof fetch = fetch) {
  const url = "https://api.search.brave.com/res/v1/web/search?" + new URLSearchParams({ q: query, count: "10" });
  const response = await send(url, { headers: { Accept: "application/json", "X-Subscription-Token": key }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Search failed (${response.status})`);
  const data = shape.parse(await response.json());
  return (data.web?.results ?? []).filter((r) => r.url).map((r) => ({ url: r.url, title: plain(r.title), description: plain(r.description) }));
}
