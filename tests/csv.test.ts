import { test } from "node:test";
import assert from "node:assert/strict";
import { csv } from "../lib/csv";

test("quotes cells and defuses formulas", () => {
  assert.equal(csv([["=1+1", 'a "b"']]), '"\'=1+1","a ""b"""');
});
