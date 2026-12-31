"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { contactKey, type Lead } from "@/lib/data";
import { canContact, channels, generateDraft, promptVersion } from "@/lib/draft";

async function eligible(id: string) {
  const { user } = await requireAdmin();
  const db = await getDb();
  const lead = await db.collection<Lead>("leads").findOne({ _id: new ObjectId(id) });
  if (!lead) redirect("/admin/leads");
  const suppressed = !!(await db.collection("suppressionRecords").findOne({ key: contactKey(lead.contact) }));
  if (!canContact(lead, suppressed)) redirect("/admin/leads");
  return { db, user, lead };
}

export async function createDraft(id: string, form: FormData) {
  const channel = channels.find((c) => c === form.get("channel")) ?? "email";
  const { db, user, lead } = await eligible(id);
  const drafts = db.collection("outreachDrafts");
  const today = await drafts.countDocuments({ createdAt: { $gt: new Date(Date.now() - 86_400_000) } });
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-6";
  let failed = !key || today >= 50;
  if (!failed) {
    try {
      const result = await generateDraft(channel, lead, key!, model);
      await drafts.insertOne({ ...result, leadId: id, channel, model, promptVersion, approved: false, createdBy: user.id, createdAt: new Date() });
    } catch {
      failed = true;
    }
  }
  if (failed) redirect(`/admin/leads/${id}?error=1`);
  revalidatePath(`/admin/leads/${id}`);
}

export async function approveDraft(id: string, draftId: string, form: FormData) {
  const { db, user } = await eligible(id); // re-checked: an objection may have arrived since drafting
  const draft = String(form.get("draft") ?? "").trim().slice(0, 3000);
  if (!draft) return;
  await db.collection("outreachDrafts").updateOne({ _id: new ObjectId(draftId), leadId: id }, { $set: { draft, approved: true, approvedBy: user.id, approvedAt: new Date() } });
  await db.collection("auditLogs").insertOne({ action: "draft.approve", userId: user.id, at: new Date() });
  revalidatePath(`/admin/leads/${id}`);
}
