import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";

export default async function Guide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = ObjectId.isValid(id) ? await (await getDb()).collection("articles").findOne({ _id: new ObjectId(id) }) : null;
  if (!a) notFound();
  return <main className="mx-auto max-w-2xl px-6 py-8"><h1 className="text-3xl font-bold">{a.title}</h1><p className="mt-4 whitespace-pre-line">{a.body}</p></main>;
}
