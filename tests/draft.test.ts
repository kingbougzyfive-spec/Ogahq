import { test } from "node:test";
import assert from "node:assert/strict";
import { canContact, generateDraft } from "../lib/draft";

test("contact needs permission and no objection", () => {
  const lead = { contact: "a@b.com", permission: "asked us to reply" };
  assert.equal(canContact(lead, false), true);
  assert.equal(canContact(lead, true), false);
  assert.equal(canContact({ ...lead, permission: "" }, false), false);
  assert.equal(canContact({ ...lead, stage: "do-not-contact" }, false), false);
});

test("contact details are not sent to the AI, and replies are validated", async () => {
  let sent = "";
  const fake = (async (_: unknown, init: RequestInit) => {
    sent = String(init.body);
    return Response.json({ content: [{ type: "text", text: '{"draft":"Hello","factsUsed":[],"missing":[]}' }] });
  }) as typeof fetch;
  const result = await generateDraft("email", { title: "Plot", location: "Lagos", snippet: "Call 0803 123 4567 or a@b.com" }, "k", "m", fake);
  assert.equal(result.draft, "Hello");
  assert.ok(!sent.includes("0803") && !sent.includes("a@b.com"));
});
