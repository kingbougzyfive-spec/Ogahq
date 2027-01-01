"use server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";

const t = (max: number) => z.string().trim().min(1).max(max);
const shapes = {
  professionals: z.object({ name: t(100), role: t(60), city: t(60), about: t(600), checked: t(300), consent: z.literal("on") }),
  articles: z.object({ title: t(140), body: t(8000) }),
};
type Kind = keyof typeof shapes;

export async function addContent(kind: Kind, form: FormData) {
  const { user } = await requireAdmin();
  if (!Object.hasOwn(shapes, kind)) return;
  const data = shapes[kind].parse(Object.fromEntries(form));
  const db = await getDb();
  await db.collection(kind).insertOne({ ...data, createdAt: new Date() });
  await db.collection("auditLogs").insertOne({ action: `${kind}.create`, userId: user.id, at: new Date() });
  revalidatePath("/admin/content");
}

export async function removeContent(kind: Kind, id: string) {
  const { user } = await requireAdmin();
  if (!Object.hasOwn(shapes, kind)) return;
  const db = await getDb();
  await db.collection(kind).deleteOne({ _id: new ObjectId(id) });
  await db.collection("auditLogs").insertOne({ action: `${kind}.remove`, userId: user.id, at: new Date() });
  revalidatePath("/admin/content");
}
