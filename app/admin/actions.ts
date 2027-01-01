"use server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/guard";
import { journey } from "@/lib/journey";
import { stages } from "@/lib/match";
import { getDb } from "@/lib/db";
import { checks, contactKey, lead, listing } from "@/lib/data";

async function adminDb(action: string) {
  const { user } = await requireAdmin();
  const db = await getDb();
  await db.collection("auditLogs").insertOne({ action, userId: user.id, at: new Date() });
  return db;
}

export async function addListing(form: FormData) {
  const data = listing.parse(Object.fromEntries(form));
  const done = form.getAll("checks").map(String).filter((c) => checks.includes(c));
  await (await adminDb("listing.create")).collection("properties").insertOne({ ...data, checks: done, published: false, createdAt: new Date() });
  revalidatePath("/admin/listings");
}
export async function setPublished(id: string, published: boolean) {
  await (await adminDb(published ? "listing.publish" : "listing.unpublish")).collection("properties").updateOne({ _id: new ObjectId(id) }, { $set: { published: published === true } });
  revalidatePath("/admin/listings");
}
export async function markContacted(id: string) {
  await (await adminDb("enquiry.contacted")).collection("enquiries").updateOne({ _id: new ObjectId(id) }, { $set: { status: "contacted" } });
  revalidatePath("/admin/enquiries");
}
export async function addLead(form: FormData) {
  const data = lead.parse(Object.fromEntries(form));
  await (await adminDb("lead.create")).collection("leads").insertOne({ ...data, createdAt: new Date() });
  revalidatePath("/admin/leads");
}
export async function suppress(contact: string) {
  const key = contactKey(String(contact));
  if (key) await (await adminDb("contact.suppress")).collection("suppressionRecords").updateOne({ key }, { $set: { key, at: new Date() } }, { upsert: true });
  revalidatePath("/admin/leads");
}

export async function setChecks(id: string, form: FormData) {
  const done = form.getAll("checks").map(String).filter((c) => checks.includes(c));
  await (await adminDb("listing.checks")).collection("properties").updateOne({ _id: new ObjectId(id) }, { $set: { checks: done } });
  revalidatePath("/admin/listings");
}

export async function updateLead(id: string, form: FormData) {
  const stage = String(form.get("stage"));
  const due = String(form.get("due") ?? "");
  if (!stages.includes(stage) || (due && !/^\d{4}-\d{2}-\d{2}$/.test(due))) return;
  const db = await adminDb("lead.update");
  const found = await db.collection("leads").findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { stage, due, nextAction: String(form.get("nextAction") ?? "").slice(0, 200) } });
  const key = contactKey(String(found?.contact ?? ""));
  if (stage === "do-not-contact" && key) await db.collection("suppressionRecords").updateOne({ key }, { $set: { key, at: new Date() } }, { upsert: true });
  revalidatePath("/admin/leads");
}

export async function setJourney(id: string, form: FormData) {
  const step = Number(form.get("step"));
  if (!Number.isInteger(step) || step < 0 || step >= journey.length) return;
  const update = String(form.get("update") ?? "").trim().slice(0, 500);
  await (await adminDb("enquiry.journey")).collection("enquiries").updateOne({ _id: new ObjectId(id) }, { $set: { step, update } });
  revalidatePath("/admin/enquiries");
}
