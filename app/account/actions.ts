"use server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { requireCustomer } from "@/lib/guard";
import { getDb } from "@/lib/db";

export async function setSaved(propertyId: string, saved: boolean) {
  const user = await requireCustomer();
  if (!ObjectId.isValid(propertyId)) return;
  const items = (await getDb()).collection("savedProperties");
  const key = { userId: user.id, propertyId };
  if (saved === true) await items.updateOne(key, { $set: key }, { upsert: true });
  else await items.deleteOne(key);
  revalidatePath("/account");
  revalidatePath(`/properties/${propertyId}`);
}
