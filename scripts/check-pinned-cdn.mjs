import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CDN = "apps/worker/cdn/";
const PINNED = /^apps\/worker\/cdn\/(v\d+\.\d+\.\d+)\//;

/**
 * Paths changed/deleted under a pinned folder that already exists on the base.
 * `pinnedOnBase` holds folder paths like "apps/worker/cdn/v1.0.0".
 */
export function findPinnedChanges(changedPaths, pinnedOnBase) {
  return changedPaths.filter((p) => {
    const m = PINNED.exec(p);
    return m !== null && pinnedOnBase.has(`${CDN}${m[1]}`);
  });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const base = process.argv[2] ?? "origin/main";
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
  const changed = git("diff", "--name-status", `${base}...HEAD`)
    .split("\n")
    .filter(Boolean)
    // status<TAB>path[<TAB>newpath for renames]; any listed path counts
    .flatMap((l) => l.split("\t").slice(1));
  const pinnedOnBase = new Set(
    git("ls-tree", "-r", "--name-only", base, "--", CDN)
      .split("\n")
      .map((p) => PINNED.exec(p)?.[1])
      .filter(Boolean)
      .map((v) => `${CDN}${v}`),
  );
  const bad = findPinnedChanges(changed, pinnedOnBase);
  if (bad.length > 0) {
    console.error("Pinned CDN versions are immutable; these paths changed:");
    for (const p of bad) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log("No pinned CDN versions modified.");
}
