import { getAuth } from "./auth";
import { createSuperAdmin } from "./create-admin";
import { getDb } from "./db";

/** Creates the first admin from private server settings. Does nothing once an admin exists. */
export async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) return;
  try {
    const db = await getDb();
    const users = db.collection("users");
    await users.createIndex({ email: 1 }, { unique: true }); // stops two requests creating two accounts
    if (await users.findOne({ $or: [{ role: "super_admin" }, { email }] })) return;
    const user = await createSuperAdmin(getAuth(), email, password);
    await db.collection("auditLogs").insertOne({ action: "admin.bootstrap", userId: user.id, at: new Date() });
  } catch {
    console.error("Admin account was not created. Check the database settings.");
  }
}
