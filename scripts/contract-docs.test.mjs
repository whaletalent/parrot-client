import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { contractMarkdown, extractBlock } from "./contract-docs.mjs";

test("README contract block equals the generated tables", async () => {
  const readme = await readFile(
    new URL("../README.md", import.meta.url),
    "utf8",
  );
  assert.equal(
    extractBlock(readme),
    await contractMarkdown(),
    "README is stale: run `node scripts/contract-docs.mjs --write`",
  );
});

test("the tables cover every contract entry", async () => {
  const md = await contractMarkdown();
  for (const tag of ["parrot-chat", "parrot-unread-badge", "parrot-presence"]) {
    assert.match(md, new RegExp(`<${tag}>`));
  }
  assert.match(md, /--parrot-danger/);
  assert.match(md, /needs-token/);
});
