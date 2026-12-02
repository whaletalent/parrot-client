// Playwright webServer for the Worker: builds the CURRENT elements bundle,
// serves it as the `v1` channel from a throwaway assets dir (never the
// committed release in apps/worker/cdn) and runs `wrangler dev --env dev`.
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const cdn = fileURLToPath(new URL("./.cdn", import.meta.url));
const worker = `${root}apps/worker`;
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

execFileSync(npm, ["run", "build", "-w", "@parrot/elements"], {
  cwd: root,
  stdio: "inherit",
});
rmSync(cdn, { recursive: true, force: true });
mkdirSync(`${cdn}/v1`, { recursive: true });
cpSync(`${root}packages/elements/dist`, `${cdn}/v1`, { recursive: true });

// Local secrets are gitignored; CI (and a fresh clone) gets random ones.
const devVars = `${worker}/.dev.vars`;
if (!existsSync(devVars)) {
  const secret = () => randomBytes(32).toString("hex");
  writeFileSync(
    devVars,
    `DEMO_SECRET=${secret()}\nTENANT_SECRET_SCRAWL=${secret()}\n`,
  );
}

const child = spawn(
  "npx",
  ["wrangler", "dev", "--env", "dev", "--assets", cdn, "--port", "8787"],
  { cwd: worker, stdio: "inherit" },
);
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
child.on("exit", (code) => process.exit(code ?? 0));
