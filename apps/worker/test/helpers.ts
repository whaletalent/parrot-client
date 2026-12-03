import { SignJWT } from "jose";
import { env, SELF } from "cloudflare:test";
import { expect } from "vitest";
import { parseServer, type ServerMsg } from "@parrot/protocol";
import type { Env } from "../src/tenants";

export const ORIGIN = "https://whaletalent.github.io";
const SECRETS: Record<string, string> = {
  scrawl: "test-scrawl-secret",
  playground: "test-demo-secret",
};
export const rooms = (env as unknown as Env).ROOMS;
let n = 0;
export const uniqueRoom = () => `room-${Date.now().toString(36)}-${n++}`;

export async function token(
  o: { tenant?: string; room: string; sub?: string; nick?: string } & {
    exp?: number;
  },
) {
  const tenant = o.tenant ?? "scrawl";
  const iat = Math.floor(Date.now() / 1000);
  return new SignJWT({
    sub: o.sub ?? "u1",
    room: o.room,
    nick: o.nick ?? "Ana",
    color: "#aabbcc",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(tenant)
    .setIssuedAt(iat)
    .setExpirationTime(o.exp ?? iat + 120)
    .sign(new TextEncoder().encode(SECRETS[tenant]));
}

export type Client = {
  ws: WebSocket;
  send: (o: unknown) => void;
  next: <T extends ServerMsg["type"]>(
    type: T,
  ) => Promise<Extract<ServerMsg, { type: T }>>;
  seen: ServerMsg[];
  closed: Promise<{ code: number; reason: string }>;
};

export function upgrade(
  tenant: string,
  room: string,
  origin: string | null = ORIGIN,
) {
  const headers: Record<string, string> = { Upgrade: "websocket" };
  if (origin) headers.Origin = origin;
  return SELF.fetch(
    `https://parrot.test/ws?tenant=${encodeURIComponent(tenant)}&room=${encodeURIComponent(room)}`,
    { headers },
  );
}

export async function open(tenant: string, room: string): Promise<Client> {
  const res = await upgrade(tenant, room);
  expect(res.status).toBe(101);
  const ws = res.webSocket!;
  ws.accept();
  const seen: ServerMsg[] = []; // every frame, for "nothing else arrived" checks
  const inbox: ServerMsg[] = []; // frames not yet taken by next()
  const waiters: { type: string; resolve: (m: ServerMsg) => void }[] = [];
  ws.addEventListener("message", (e) => {
    const m = parseServer(String(e.data));
    if (!m) throw new Error(`unparseable server frame: ${String(e.data)}`);
    seen.push(m);
    const w = waiters.findIndex((x) => x.type === m.type);
    if (w >= 0) waiters.splice(w, 1)[0]!.resolve(m);
    else inbox.push(m);
  });
  const closed = new Promise<{ code: number; reason: string }>((resolve) =>
    ws.addEventListener("close", (e) =>
      resolve({ code: e.code, reason: e.reason }),
    ),
  );
  return {
    ws,
    seen,
    closed,
    send: (o) => ws.send(typeof o === "string" ? o : JSON.stringify(o)),
    next: (type) =>
      new Promise((resolve) => {
        const idx = inbox.findIndex((m) => m.type === type);
        if (idx >= 0) resolve(inbox.splice(idx, 1)[0] as never);
        else waiters.push({ type, resolve: resolve as (m: ServerMsg) => void });
      }),
  };
}

export async function join(
  room: string,
  o: { tenant?: string; sub?: string; nick?: string; exp?: number } = {},
) {
  const c = await open(o.tenant ?? "scrawl", room);
  c.send({ type: "auth", token: await token({ ...o, room }) });
  const welcome = await c.next("welcome");
  return { ...c, welcome };
}

export async function say(
  c: Client,
  text: string,
  clientId = crypto.randomUUID(),
) {
  c.send({ type: "message", text, clientId });
  for (;;) {
    const m = await c.next("message");
    if (m.message.clientId === clientId) return m.message;
  }
}

export const stubFor = (tenant: string, room: string) =>
  rooms.get(rooms.idFromName(`${tenant}:${room}`));

/** Count of frames of `type` received so far, after giving stragglers 100 ms. */
export const countOf = async (c: Client, type: ServerMsg["type"]) => {
  await new Promise((r) => setTimeout(r, 100));
  return c.seen.filter((m) => m.type === type).length;
};
