import { LIMITS } from "./limits";

export type User = { id: string; nick: string; color: string };
export type ChatMessage = {
  id: string;
  user: User;
  text: string;
  ts: number;
  clientId?: string;
};
export type ErrorCode =
  | "auth_failed"
  | "token_expired"
  | "rate_limited"
  | "too_long"
  | "empty"
  | "bad_message";

export type ClientMsg =
  | { type: "auth"; token: string }
  | { type: "message"; text: string; clientId: string }
  | { type: "read"; upTo: string };

export type ServerMsg =
  | {
      type: "welcome";
      you: User;
      users: User[];
      history: ChatMessage[];
      unread: number;
    }
  | { type: "joined"; user: User }
  | { type: "left"; userId: string }
  | { type: "message"; message: ChatMessage }
  | { type: "error"; code: ErrorCode; message: string };

const ERROR_CODES: readonly string[] = [
  "auth_failed",
  "token_expired",
  "rate_limited",
  "too_long",
  "empty",
  "bad_message",
];

type Obj = Record<string, unknown>;

function parseJson(raw: string): Obj | null {
  try {
    const v: unknown = JSON.parse(raw);
    return typeof v === "object" && v !== null && !Array.isArray(v)
      ? (v as Obj)
      : null;
  } catch {
    return null;
  }
}

const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

function isUser(v: unknown): v is User {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Obj;
  return isStr(o.id) && isStr(o.nick) && isStr(o.color);
}

function isChatMessage(v: unknown): v is ChatMessage {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Obj;
  return (
    isStr(o.id) &&
    isUser(o.user) &&
    isStr(o.text) &&
    isNum(o.ts) &&
    (o.clientId === undefined || isStr(o.clientId))
  );
}

export function parseClient(raw: string): ClientMsg | null {
  const o = parseJson(raw);
  if (!o) return null;
  switch (o.type) {
    case "auth":
      return isStr(o.token) ? { type: "auth", token: o.token } : null;
    case "message":
      return isStr(o.text) && isStr(o.clientId)
        ? { type: "message", text: o.text, clientId: o.clientId }
        : null;
    case "read":
      return isStr(o.upTo) ? { type: "read", upTo: o.upTo } : null;
    default:
      return null;
  }
}

export function parseServer(raw: string): ServerMsg | null {
  const o = parseJson(raw);
  if (!o) return null;
  switch (o.type) {
    case "welcome":
      return isUser(o.you) &&
        Array.isArray(o.users) &&
        o.users.every(isUser) &&
        Array.isArray(o.history) &&
        o.history.every(isChatMessage) &&
        isNum(o.unread)
        ? {
            type: "welcome",
            you: o.you,
            users: o.users as User[],
            history: o.history as ChatMessage[],
            unread: o.unread,
          }
        : null;
    case "joined":
      return isUser(o.user) ? { type: "joined", user: o.user } : null;
    case "left":
      return isStr(o.userId) ? { type: "left", userId: o.userId } : null;
    case "message":
      return isChatMessage(o.message)
        ? { type: "message", message: o.message }
        : null;
    case "error":
      return isStr(o.code) && ERROR_CODES.includes(o.code) && isStr(o.message)
        ? { type: "error", code: o.code as ErrorCode, message: o.message }
        : null;
    default:
      return null;
  }
}

export function checkText(
  text: unknown,
):
  | { ok: true; text: string }
  | { ok: false; code: "empty" | "too_long" | "bad_message" } {
  if (typeof text !== "string") return { ok: false, code: "bad_message" };
  const trimmed = text.trim();
  if (trimmed.length === 0) return { ok: false, code: "empty" };
  if (trimmed.length > LIMITS.messageMax)
    return { ok: false, code: "too_long" };
  return { ok: true, text: trimmed };
}
