import { getAuth } from "./auth";
import { createSuperAdmin } from "./create-admin";
import { getDb } from "./db";

/**
 * ADMIN_EMAIL and ADMIN_PASSWORD are the source of truth for the owner's account:
 * it is created, or its password brought into line, whenever the login page loads.
 * Returns a message to show when that cannot happen.
 */
export async function ensureAdmin(): Promise<string | null> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  try {
    const users = (await getDb()).collection("users");
    if (!email || !password || password.length < 8) {
      if (await users.findOne({ role: "super_admin" })) return null;
      return "No admin yet: add ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in Vercel for Production, then redeploy.";
    }
    const ctx = await getAuth().$context;
    const found = await ctx.internalAdapter.findUserByEmail(email, { includeAccounts: true });
    if (found && (found.user as { role?: string }).role === "super_admin") {
      const hash = found.accounts.find((a) => a.providerId === "credential")?.password;
      if (hash && (await ctx.password.verify({ hash, password }))) return null;
      await ctx.internalAdapter.updatePassword(found.user.id, await ctx.password.hash(password));
      await ctx.internalAdapter.deleteUserSessions(found.user.id);
    } else {
      // Anyone could have registered this address publicly, so it is replaced, never promoted.
      if (found) await ctx.internalAdapter.deleteUser(found.user.id);
      await createSuperAdmin(getAuth(), email, password);
    }
    await (await getDb()).collection("auditLogs").insertOne({ action: "admin.synced", at: new Date() });
    return null;
  } catch (error) {
    console.error("Admin setup failed:", error instanceof Error ? error.message : "unknown");
    return "Admin setup could not reach the database. Check MONGODB_URI and Atlas Network Access.";
  }
}
