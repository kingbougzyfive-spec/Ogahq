import Link from "next/link";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { search } from "@/lib/search";
const field = "block w-full rounded border border-line bg-paper p-2";

export default async function Intelligence({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { user } = await requireAdmin();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 200) : "";
  const key = process.env.SEARCH_PROVIDER_API_KEY;
  let results: Awaited<ReturnType<typeof search>> = [];
  let message = key ? "" : "Add SEARCH_PROVIDER_API_KEY (Brave Search API) to use search.";
  if (query && key) {
    const log = (await getDb()).collection("auditLogs");
    if ((await log.countDocuments({ action: "intelligence.search", at: { $gt: new Date(Date.now() - 86_400_000) } })) >= 50) message = "Daily limit of 50 searches reached.";
    else {
      await log.insertOne({ action: "intelligence.search", userId: user.id, at: new Date() });
      try {
        results = await search(query, key);
        if (!results.length) message = "No results.";
      } catch {
        message = "Search failed. Check the API key and your plan.";
      }
    }
  }
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Market intelligence</h1>
      <form className="mt-4 flex gap-2">
        <input name="q" defaultValue={query} required maxLength={200} placeholder="land wanted Port Harcourt" aria-label="Search" className={field} />
        <button className="rounded bg-accent px-4 text-paper">Search</button>
      </form>
      <p className="mt-3 text-sm text-muted">Results are not saved. Open a source, check it, then <Link className="underline" href="/admin/leads">record a lead</Link> in your own words.</p>
      {message && <p role="status" className="mt-4">{message}</p>}
      {results.map((r) => (
        <article key={r.url} className="mt-4 border-t border-line pt-3">
          <a className="underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
          <p>{r.description}</p>
        </article>
      ))}
    </main>
  );
}
