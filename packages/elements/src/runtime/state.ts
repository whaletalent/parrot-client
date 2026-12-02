import type { ChatMessage, ErrorCode, User } from "@parrot/protocol";
import { reactive } from "vue";

export type Status =
  "idle" | "connecting" | "online" | "offline" | "unavailable" | "needs-token";

/** A message as shown: server messages, plus local optimistic ones in flight or failed. */
export type ViewMessage = ChatMessage & { pending?: true; failed?: true };

export type ParrotState = {
  status: Status;
  you: User | null;
  users: User[];
  messages: ViewMessage[];
  unread: number;
  lastReadId: string | null;
  error: ErrorCode | null;
};

export function createState(): ParrotState {
  return reactive<ParrotState>(blank()) as ParrotState;
}

export function resetState(state: ParrotState, status: Status): void {
  Object.assign(state, blank(), { status });
}

function blank(): ParrotState {
  return {
    status: "idle",
    you: null,
    users: [],
    messages: [],
    unread: 0,
    lastReadId: null,
    error: null,
  };
}

const isLocal = (m: ViewMessage) => m.pending === true || m.failed === true;

/** Newest id the server assigned (ids are fixed-width and sort by time). */
export function newestServerId(messages: ViewMessage[]): string | null {
  let newest: string | null = null;
  for (const m of messages)
    if (!isLocal(m) && (newest === null || m.id > newest)) newest = m.id;
  return newest;
}

/** Applies a server message: replaces our optimistic copy, or appends. */
export function applyMessage(state: ParrotState, message: ChatMessage): void {
  if (state.messages.some((m) => !isLocal(m) && m.id === message.id)) return;
  const i = message.clientId
    ? state.messages.findIndex(
        (m) => m.pending === true && m.clientId === message.clientId,
      )
    : -1;
  if (i >= 0) state.messages.splice(i, 1, message);
  else state.messages.push(message);
}

/** The server rejected the oldest message in flight (it answers in order). */
export function failOldestPending(state: ParrotState): void {
  const i = state.messages.findIndex((m) => m.pending === true);
  if (i < 0) return;
  const { pending: _pending, ...rest } = state.messages[i]!;
  void _pending;
  state.messages.splice(i, 1, { ...rest, failed: true });
}

/** After a (re)welcome: history wins; local messages not echoed become failed. */
export function mergeHistory(state: ParrotState, history: ChatMessage[]): void {
  const echoed = new Set(history.map((m) => m.clientId).filter(Boolean));
  const local = state.messages
    .filter((m) => isLocal(m) && !(m.clientId && echoed.has(m.clientId)))
    .map((m) => {
      const { pending: _pending, ...rest } = m;
      void _pending;
      return { ...rest, failed: true as const };
    });
  state.messages = [...history, ...local];
}
