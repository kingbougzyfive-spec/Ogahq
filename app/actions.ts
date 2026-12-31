"use server";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { currentUser } from "@/lib/guard";
import { getDb } from "@/lib/db";
import { enquiry, type Enquiry } from "@/lib/data";

export async function sendEnquiry(propertyId: string | null, form: FormData) {
  const back = propertyId && ObjectId.isValid(propertyId) ? `/properties/${propertyId}` : "/find-property";
  const parsed = enquiry.safeParse(Object.fromEntries(form));
  if (!parsed.success || form.get("website")) redirect(`${back}?error=1`);
  const items = (await getDb()).collection<Enquiry>("enquiries");
  const recent = await items.countDocuments({ contact: parsed.data.contact, createdAt: { $gt: new Date(Date.now() - 3600_000) } });
  if (recent >= 3) redirect(`${back}?error=1`);
  const user = await currentUser();
  const { insertedId } = await items.insertOne({ ...parsed.data, propertyId: back === "/find-property" ? null : propertyId, status: "new", userId: user?.id, createdAt: new Date() });
  redirect(`${back}?sent=${insertedId}`);
}
