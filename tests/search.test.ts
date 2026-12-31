import { test } from "node:test";
import assert from "node:assert/strict";
import { search } from "../lib/search";

test("cleans snippets and drops unsafe links", async () => {
  const fake = (async () => Response.json({ web: { results: [
    { title: "<strong>Plot</strong>", url: "https://example.com/a", description: "x" },
    { title: "Bad", url: "javascript:alert(1)" },
  ] } })) as typeof fetch;
  assert.deepEqual(await search("plot", "k", fake), [{ url: "https://example.com/a", title: "Plot", description: "x" }]);
});
