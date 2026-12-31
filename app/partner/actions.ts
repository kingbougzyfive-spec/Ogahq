"use server";
import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { listing } from "@/lib/data";

export async function submitListing(form: FormData) {
  const { user } = await requirePartner();
  // The advertiser name comes from the account, so it cannot be spoofed.
  const data = listing.parse({ ...Object.fromEntries(form), advertiser: user.name });
  const evidence = String(form.get("evidence") ?? "").trim().slice(0, 500);
  const db = await getDb();
  await db.collection("properties").insertOne({ ...data, evidence, ownerId: user.id, checks: [], published: false, createdAt: new Date() });
  await db.collection("auditLogs").insertOne({ action: "listing.submit", userId: user.id, at: new Date() });
  revalidatePath("/partner");
}
