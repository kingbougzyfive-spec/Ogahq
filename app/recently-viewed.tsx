"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { id: string; title: string };
const read = (): Item[] => {
  try { return JSON.parse(localStorage.getItem("viewed") ?? "[]"); } catch { return []; }
};

export function RememberViewed({ id, title }: Item) {
  useEffect(() => {
    try { localStorage.setItem("viewed", JSON.stringify([{ id, title }, ...read().filter((v) => v.id !== id)].slice(0, 5))); } catch {}
  }, [id, title]);
  return null;
}

export default function RecentlyViewed() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => setItems(read()), []);
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-xl font-bold">Recently viewed</h2>
      <div className="mt-3 flex flex-wrap gap-2">{items.map((v) => <Link key={v.id} href={`/properties/${v.id}`} className="glass px-4 py-2">{v.title}</Link>)}</div>
    </section>
  );
}
