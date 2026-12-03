import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, type Browser, type Page } from "@playwright/test";

export const WORKER = "http://localhost:8787";
export const FIXTURES = "http://localhost:4175";
export const REACT_HOST = "http://localhost:4174";
export const SITE = "http://localhost:4173/parrot-client/";

/** `DEMO_SECRET` from the Worker's local `.dev.vars` (written by serve-worker.mjs if missing). */
function demoSecret(): string {
  const vars = readFileSync(
    new URL("../apps/worker/.dev.vars", import.meta.url),
    "utf8",
  );
  const line = vars.split("\n").find((l) => l.startsWith("DEMO_SECRET="));
  if (!line) throw new Error("DEMO_SECRET missing from apps/worker/.dev.vars");
  return line.slice("DEMO_SECRET=".length).trim();
}

const b64url = (data: string | Buffer) =>
  Buffer.from(data).toString("base64url");

/** A playground token like the Worker's `/demo/token`, but for a room we pick. */
export function signToken(room: string, nick: string): string {
  const iat = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({
      iss: "playground",
      sub: randomUUID(),
      room,
      nick,
      color: "#1f5fa8",
      iat,
      exp: iat + 240,
    }),
  );
  const sig = createHmac("sha256", demoSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

/** A fresh room per test, so tests never see each other's messages. */
export const newRoom = () => `e2e-${randomUUID().slice(0, 8)}`;

/** Opens the plain fixture host as `nick` in `room`, in its own browser context. */
export async function openHost(
  browser: Browser,
  room: string,
  nick: string,
  opts: { open?: boolean; page?: string } = {},
): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const params = new URLSearchParams({ token: signToken(room, nick) });
  if (opts.open === false) params.set("open", "0");
  await page.goto(`${FIXTURES}/${opts.page ?? "host.html"}?${params}`);
  await expectOnline(page);
  return page;
}

/** Fixture pages mirror the last `parrot:status` onto `<html data-parrot-status>`. */
export async function expectOnline(page: Page): Promise<void> {
  await expect(page.locator("html")).toHaveAttribute(
    "data-parrot-status",
    "online",
  );
  await expect(page.locator("parrot-chat [part=banner]")).toHaveCount(0);
}

export async function send(page: Page, text: string): Promise<void> {
  const input = page.locator("parrot-chat [part=input]");
  await input.fill(text);
  await input.press("Enter");
}
