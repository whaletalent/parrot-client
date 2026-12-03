import { test } from "node:test";
import assert from "node:assert/strict";
import { findPinnedChanges } from "./check-pinned-cdn.mjs";

const base = new Set(["apps/worker/cdn/v1.0.0"]);

test("flags a modified pinned file", () => {
  assert.deepEqual(
    findPinnedChanges(["apps/worker/cdn/v1.0.0/parrot.js"], base),
    ["apps/worker/cdn/v1.0.0/parrot.js"],
  );
});

test("allows adding a new pinned folder", () => {
  assert.deepEqual(
    findPinnedChanges(["apps/worker/cdn/v1.0.1/parrot.js"], base),
    [],
  );
});

test("allows changing channel folders and unrelated files", () => {
  assert.deepEqual(
    findPinnedChanges(["apps/worker/cdn/v1/parrot.js", "README.md"], base),
    [],
  );
});
