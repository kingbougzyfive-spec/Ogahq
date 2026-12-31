import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryAdapter } from "better-auth/adapters/memory";
import { createAuth } from "../lib/auth";
import { createAccount, createSuperAdmin } from "../lib/create-admin";

const password = "correct-horse-battery";
const setup = () => {
  const data: Record<string, any[]> = { users: [], sessions: [], account: [], verification: [], twoFactor: [], rateLimit: [] };
  return { data, auth: createAuth(memoryAdapter(data), "x".repeat(40)) };
};

test("public sign-up can only create customers", async () => {
  const { auth, data } = setup();
  // Asking for a privileged role must be refused or ignored, never granted.
  await auth.api.signUpEmail({ body: { email: "a@b.com", password, name: "A", role: "super_admin" } as never }).catch(() => {});
  await auth.api.signUpEmail({ body: { email: "c@d.com", password, name: "C" } });
  assert.ok(data.users.length >= 1);
  assert.ok(data.users.every((u) => u.role === "customer"));
});

test("super admin gets an Argon2id hash and can sign in", async () => {
  const { auth, data } = setup();
  await createSuperAdmin(auth, "Boss@Example.com", password);
  assert.equal(data.users[0].role, "super_admin");
  assert.match(data.account[0].password, /^\$argon2id\$/);
  const result = await auth.api.signInEmail({ body: { email: "boss@example.com", password } });
  assert.equal(result.user.email, "boss@example.com");
  await assert.rejects(auth.api.signInEmail({ body: { email: "boss@example.com", password: "wrong-password-123" } }));
});

test("partner accounts get only the partner role", async () => {
  const { auth, data } = setup();
  await createAccount(auth, "agency@example.com", password, "partner", "Agency");
  assert.equal(data.users[0].role, "partner");
  const result = await auth.api.signInEmail({ body: { email: "agency@example.com", password } });
  assert.equal(result.user.name, "Agency");
});
