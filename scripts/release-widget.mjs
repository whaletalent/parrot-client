import { cp, mkdir, readFile, rename, rm, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SEMVER = /^\d+\.\d+\.\d+$/;
const compare = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return x.reduce((d, n, i) => d || n - y[i], 0);
};
const exists = (p) =>
  stat(p).then(
    () => true,
    () => false,
  );

/**
 * Publish the built widget to a pinned folder (v<x.y.z>, immutable) and the
 * moving major channel (v<x>, replaced wholesale).
 * `opts.packageVersion` overrides the version read from packages/elements/package.json (tests).
 */
export async function release(version, distDir, cdnDir, opts = {}) {
  if (!SEMVER.test(version)) {
    throw new Error(`version "${version}" must be x.y.z semver`);
  }
  const packageVersion =
    opts.packageVersion ??
    JSON.parse(
      await readFile(
        new URL("../packages/elements/package.json", import.meta.url),
        "utf8",
      ),
    ).version;
  if (version !== packageVersion) {
    throw new Error(
      `version ${version} differs from packages/elements/package.json (${packageVersion})`,
    );
  }
  const pinned = join(cdnDir, `v${version}`);
  if (await exists(pinned)) {
    throw new Error(`v${version} exists: pinned versions are immutable`);
  }
  for (const f of ["parrot.js", "manifest.json"]) {
    if (!(await exists(join(distDir, f)))) {
      throw new Error(`${distDir} is missing ${f}; build the widget first`);
    }
  }
  const major = version.split(".")[0];
  const channel = join(cdnDir, `v${major}`);
  const copy = opts.copy ?? ((from, to) => cp(from, to, { recursive: true }));

  let updateChannel = true;
  try {
    const current = JSON.parse(
      await readFile(join(channel, "manifest.json"), "utf8"),
    ).version;
    if (SEMVER.test(current) && compare(version, current) < 0) {
      updateChannel = false;
      console.log(
        `v${major} channel already at ${current}; publishing only v${version}`,
      );
    }
  } catch {
    // no channel yet (or unreadable manifest): create/replace it
  }

  // Stage everything first so a failed copy leaves nothing half-published.
  await mkdir(cdnDir, { recursive: true });
  const tag = `${process.pid}-${Date.now()}`;
  const tmpPinned = join(cdnDir, `.tmp-v${version}-${tag}`);
  const tmpChannel = join(cdnDir, `.tmp-v${major}-${tag}`);
  try {
    await copy(distDir, tmpPinned);
    if (updateChannel) await copy(distDir, tmpChannel);
    await rename(tmpPinned, pinned);
    if (updateChannel) {
      await rm(channel, { recursive: true, force: true });
      await rename(tmpChannel, channel);
    }
  } finally {
    await rm(tmpPinned, { recursive: true, force: true });
    await rm(tmpChannel, { recursive: true, force: true });
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const pkg = JSON.parse(
    await readFile(join(root, "packages/elements/package.json"), "utf8"),
  );
  execFileSync("npm", ["run", "build", "-w", "@parrot/elements"], {
    cwd: root,
    stdio: "inherit",
  });
  await release(
    pkg.version,
    join(root, "packages/elements/dist"),
    join(root, "apps/worker/cdn"),
  );
  console.log(`released widget ${pkg.version} to apps/worker/cdn`);
}
