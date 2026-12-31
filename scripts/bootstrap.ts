import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { getAuth } from "../lib/auth";
import { createSuperAdmin } from "../lib/create-admin";
import { getDb } from "../lib/db";

let hide = false;
const output = new Writable({ write(chunk, _, done) { if (!hide) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: true });
async function ask(question: string) {
  process.stdout.write(question);
  hide = true;
  const answer = await rl.question("");
  hide = false;
  process.stdout.write("\n");
  return answer;
}

async function main() {
  const { ADMIN_BOOTSTRAP_EMAIL: email, ADMIN_BOOTSTRAP_SECRET: secret } = process.env;
  if (!email || !secret || secret.length < 32) throw new Error("Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_SECRET in .env.local.");
  if ((await ask("Bootstrap secret: ")) !== secret) throw new Error("Wrong secret.");
  const password = await ask("New admin password (12+ characters): ");
  if (password.length < 12) throw new Error("Password too short.");

  const db = await getDb();
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  if (await db.collection("users").findOne({ role: "super_admin" })) throw new Error("A super admin already exists.");
  const settings = db.collection<{ _id: string; at: Date }>("systemSettings");
  await settings.insertOne({ _id: "bootstrap", at: new Date() }); // fails if already used
  try {
    const user = await createSuperAdmin(getAuth(), email, password);
    await db.collection("auditLogs").insertOne({ action: "admin.bootstrap", userId: user.id, at: new Date() });
  } catch (error) {
    await settings.deleteOne({ _id: "bootstrap" });
    throw error;
  }
  console.log("Super admin created. Sign in at /login.");
}

main().then(() => process.exit(0), (error) => { console.error(error.message); process.exit(1); });
