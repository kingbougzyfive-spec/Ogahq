import { ObjectId, type Binary } from "mongodb";
import { getDb } from "@/lib/db";

/** Photos are served only while their listing is published. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = new Response("Not found", { status: 404 });
  if (!ObjectId.isValid(id)) return missing;
  const db = await getDb();
  const photo = await db.collection<{ propertyId: string; data: Binary }>("propertyMedia").findOne({ _id: new ObjectId(id) });
  if (!photo || !(await db.collection("properties").findOne({ _id: new ObjectId(photo.propertyId), published: true }))) return missing;
  return new Response(new Uint8Array(photo.data.buffer), {
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=300" },
  });
}
