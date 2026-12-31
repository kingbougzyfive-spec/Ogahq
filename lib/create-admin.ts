import type { createAuth } from "./auth";

export async function createAccount(auth: ReturnType<typeof createAuth>, email: string, password: string, role: "super_admin" | "partner", name: string) {
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");
  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(password);
  const user = await ctx.internalAdapter.createUser({ email: email.toLowerCase(), name, emailVerified: true, role }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: passwordHash });
  return user;
}

export const createSuperAdmin = (auth: ReturnType<typeof createAuth>, email: string, password: string) =>
  createAccount(auth, email, password, "super_admin", "Administrator");
