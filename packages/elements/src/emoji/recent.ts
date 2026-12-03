/** The recently used emoji, newest first, kept per origin in localStorage. */

export const RECENT_KEY = "parrot:emoji-recent";
export const RECENT_MAX = 16;

type Store = Pick<Storage, "getItem" | "setItem">;

/** `localStorage`, or null where reading it throws (sandboxed frames, privacy modes). */
export function defaultStore(): Store | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** The stored list; anything unreadable or malformed reads as empty. */
export function loadRecent(store: Store | null): string[] {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter((x): x is string => typeof x === "string" && x.length <= 16)
          .slice(0, RECENT_MAX)
      : [];
  } catch {
    return [];
  }
}

/** The list with `char` moved (or added) to the front, capped. */
export const pushRecent = (list: readonly string[], char: string): string[] =>
  [char, ...list.filter((c) => c !== char)].slice(0, RECENT_MAX);

/** Saves the list; a full or blocked storage is ignored (recent is a nicety). */
export function saveRecent(store: Store | null, list: readonly string[]) {
  try {
    store?.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* quota exceeded or storage disabled */
  }
}
