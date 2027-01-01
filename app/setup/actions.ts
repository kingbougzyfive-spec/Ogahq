"use server";
import { timingSafeEqual, createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { createSuperAdmin } from "@/lib/create-admin";
import { getDb } from "@/lib/db";

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function setupAdmin(form: FormData) {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const secret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
  const password = String(form.get("password") ?? "");
  if (!email || !secret || secret.length < 12) redirect("/setup?error=settings");
  if (!same(String(form.get("secret") ?? "").trim(), secret)) redirect("/setup?error=secret");
  if (password.length < 8 || password.length > 128) redirect("/setup?error=password");
  const db = await getDb();
  const users = db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });
  if (await users.findOne({ role: "super_admin" })) redirect("/login");
  if (await users.findOne({ email })) redirect("/setup?error=taken");
  const settings = db.collection<{ _id: string; at: Date }>("systemSettings");
  await settings.insertOne({ _id: "bootstrap", at: new Date() }); // only one request can win
  try {
    const user = await createSuperAdmin(getAuth(), email, password);
    await db.collection("auditLogs").insertOne({ action: "admin.bootstrap", userId: user.id, at: new Date() });
  } catch (error) {
    await settings.deleteOne({ _id: "bootstrap" });
    throw error;
  }
  redirect("/login");
}
