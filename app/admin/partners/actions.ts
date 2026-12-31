"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/guard";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createAccount } from "@/lib/create-admin";

export async function addPartner(form: FormData) {
  const { user } = await requireAdmin();
  const data = z.object({ name: z.string().trim().min(2).max(120), email: z.email(), password: z.string().min(12).max(128) }).parse(Object.fromEntries(form));
  const db = await getDb();
  if (await db.collection("users").findOne({ email: data.email.toLowerCase() })) throw new Error("That email already has an account.");
  await createAccount(getAuth(), data.email, data.password, "partner", data.name);
  await db.collection("auditLogs").insertOne({ action: "partner.create", userId: user.id, at: new Date() });
  revalidatePath("/admin/partners");
}

export async function removePartner(email: string) {
  const { user } = await requireAdmin();
  const ctx = await getAuth().$context;
  const found = await ctx.internalAdapter.findUserByEmail(String(email));
  if (!found || (found.user as { role?: string }).role !== "partner") return;
  const db = await getDb();
  await db.collection("properties").updateMany({ ownerId: found.user.id }, { $set: { published: false } });
  await ctx.internalAdapter.deleteUserSessions(found.user.id);
  await ctx.internalAdapter.deleteUser(found.user.id);
  await db.collection("auditLogs").insertOne({ action: "partner.remove", userId: user.id, at: new Date() });
  revalidatePath("/admin/partners");
}
