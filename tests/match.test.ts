import { test } from "node:test";
import assert from "node:assert/strict";
import { match } from "../lib/match";

const flat = { city: "Lagos", type: "rent", price: 4_000_000 };

test("matches with reasons and lists what is missing", () => {
  assert.deepEqual(match({ city: " lagos ", budget: 5_000_000 }, flat), { reasons: ["same city", "asking price within budget"], missing: ["type"] });
});
test("rejects over-budget, wrong city and empty requests", () => {
  assert.equal(match({ city: "Lagos", budget: 1 }, flat), null);
  assert.equal(match({ city: "Abuja" }, flat), null);
  assert.equal(match({}, flat), null);
});
