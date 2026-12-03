import type { RuntimeEvent } from "./runtime/runtime";

/**
 * Dispatches a Parrot event from the host element. Composed and bubbling, so
 * host pages can listen on the element, an ancestor or `document`.
 * (Vue's `emit` is not used: Vue CE events carry an array `detail`.)
 */
export function emitParrot(
  host: HTMLElement,
  name: `parrot:${string}`,
  detail: unknown,
): void {
  host.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}

/** Runtime events every element re-dispatches from itself. */
export const FORWARDED: RuntimeEvent[] = [
  "ready",
  "message",
  "unread",
  "presence",
  "status",
  "error",
];

/** Only `<parrot-chat>` also forwards this one. */
export const CHAT_ONLY_FORWARDED: RuntimeEvent[] = ["token-expiring"];
