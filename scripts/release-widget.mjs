import { cp, mkdir, readFile, rm, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SEMVER = /^\d+\.\d+\.\d+$/;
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
  const channel = join(cdnDir, `v${version.split(".")[0]}`);
  await mkdir(cdnDir, { recursive: true });
  await cp(distDir, pinned, { recursive: true });
  await rm(channel, { recursive: true, force: true });
  await cp(distDir, channel, { recursive: true });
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
