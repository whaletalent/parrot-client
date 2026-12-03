import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cp,
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  readdir,
  stat,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { release } from "./release-widget.mjs";

async function setup(
  files = { "parrot.js": "js1", "manifest.json": '{"version":"1.2.3"}' },
) {
  const root = await mkdtemp(join(tmpdir(), "parrot-release-"));
  const dist = join(root, "dist");
  const cdn = join(root, "cdn");
  await mkdir(dist);
  await mkdir(cdn);
  for (const [name, body] of Object.entries(files))
    await writeFile(join(dist, name), body);
  return { root, dist, cdn };
}

const exists = (p) =>
  stat(p).then(
    () => true,
    () => false,
  );

test("copies pinned before channel", async () => {
  const { dist, cdn } = await setup();
  await release("1.2.3", dist, cdn, { packageVersion: "1.2.3" });
  assert.equal(await readFile(join(cdn, "v1.2.3", "parrot.js"), "utf8"), "js1");
  assert.equal(await readFile(join(cdn, "v1", "parrot.js"), "utf8"), "js1");
  assert.deepEqual((await readdir(join(cdn, "v1"))).sort(), [
    "manifest.json",
    "parrot.js",
  ]);
});

test("refuses to overwrite a pinned version", async () => {
  const { dist, cdn } = await setup();
  await mkdir(join(cdn, "v1.2.3"));
  await assert.rejects(
    release("1.2.3", dist, cdn, { packageVersion: "1.2.3" }),
    /pinned versions are immutable/,
  );
});

test("rejects a version that differs from package.json", async () => {
  const { dist, cdn } = await setup();
  await assert.rejects(
    release("1.2.4", dist, cdn, { packageVersion: "1.2.3" }),
    /package\.json/,
  );
  await assert.rejects(
    release("1.2", dist, cdn, { packageVersion: "1.2" }),
    /semver|x\.y\.z/i,
  );
  assert.equal(await exists(join(cdn, "v1.2.4")), false);
});

test("channel folder is replaced, not merged", async () => {
  const { dist, cdn } = await setup();
  await mkdir(join(cdn, "v1"));
  await writeFile(join(cdn, "v1", "stale.js"), "old");
  await release("1.2.3", dist, cdn, { packageVersion: "1.2.3" });
  assert.equal(await exists(join(cdn, "v1", "stale.js")), false);
  assert.equal(await exists(join(cdn, "v1", "parrot.js")), true);
});

test("an older release in the same major does not downgrade the channel", async () => {
  const { dist, cdn } = await setup({
    "parrot.js": "new",
    "manifest.json": '{"version":"1.2.0"}',
  });
  await release("1.2.0", dist, cdn, { packageVersion: "1.2.0" });
  await writeFile(join(dist, "parrot.js"), "old");
  await writeFile(join(dist, "manifest.json"), '{"version":"1.0.1"}');
  await release("1.0.1", dist, cdn, { packageVersion: "1.0.1" });
  assert.equal(
    JSON.parse(await readFile(join(cdn, "v1", "manifest.json"), "utf8"))
      .version,
    "1.2.0",
  );
  assert.equal(await readFile(join(cdn, "v1", "parrot.js"), "utf8"), "new");
  assert.equal(await readFile(join(cdn, "v1.0.1", "parrot.js"), "utf8"), "old");
});

test("a failed copy leaves nothing behind and allows a retry", async () => {
  const { dist, cdn } = await setup();
  await mkdir(join(cdn, "v1"));
  await writeFile(join(cdn, "v1", "parrot.js"), "prev");
  let n = 0;
  const copy = async (from, to) => {
    if (++n === 2) {
      await mkdir(to);
      throw new Error("disk full");
    }
    await cp(from, to, { recursive: true });
  };
  await assert.rejects(
    release("1.2.3", dist, cdn, { packageVersion: "1.2.3", copy }),
    /disk full/,
  );
  assert.deepEqual((await readdir(cdn)).sort(), ["v1"]);
  assert.equal(await readFile(join(cdn, "v1", "parrot.js"), "utf8"), "prev");
  await release("1.2.3", dist, cdn, { packageVersion: "1.2.3" });
  assert.equal(await readFile(join(cdn, "v1.2.3", "parrot.js"), "utf8"), "js1");
});

test("rejects a dist directory missing parrot.js or manifest.json", async () => {
  const { dist, cdn } = await setup({ "parrot.js": "x" });
  await assert.rejects(
    release("1.2.3", dist, cdn, { packageVersion: "1.2.3" }),
    /manifest\.json/,
  );
  assert.deepEqual(await readdir(cdn), []);
});
