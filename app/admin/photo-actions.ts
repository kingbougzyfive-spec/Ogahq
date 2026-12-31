"use server";
import { revalidatePath } from "next/cache";
import { Binary, ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/guard";
import { getDb } from "@/lib/db";

export async function addPhoto(propertyId: string, form: FormData) {
  const { user } = await requireAdmin();
  const file = form.get("photo");
  if (!ObjectId.isValid(propertyId) || !(file instanceof File) || !file.size || file.size > 900_000) throw new Error("Choose a JPEG under 900 KB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new Error("Only JPEG photos are accepted.");
  const db = await getDb();
  if ((await db.collection("propertyMedia").countDocuments({ propertyId })) >= 6) throw new Error("Six photos is the limit.");
  await db.collection("propertyMedia").insertOne({ propertyId, data: new Binary(bytes), createdAt: new Date() });
  await db.collection("auditLogs").insertOne({ action: "photo.add", userId: user.id, at: new Date() });
  revalidatePath("/admin/listings");
}
