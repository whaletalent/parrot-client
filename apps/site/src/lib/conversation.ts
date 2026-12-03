/** Who sends a line in the hero's scripted chat; `ME` is the visitor. */
export const ME = "ME";

export interface Line {
  who: string;
  text: string;
}

/** One message the hero chat shows next. */
export interface Beat {
  line: Line;
  /** Others show a typing indicator first; the visitor's own lines do not. */
  typing: boolean;
  /** The unread badge after this message. */
  unread: number;
  time: string;
}

/** Seconds as `mm:ss`, the look of a chat timestamp. */
export const formatClock = (seconds: number): string =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/** The decorative badge counts to 9 and starts over at 1. */
export const bumpUnread = (n: number): number => (n >= 9 ? 1 : n + 1);

export interface ConversationOptions {
  /** Lines already on screen when the hero appears. */
  opening?: number;
  unread?: number;
  /** The clock in seconds; each message is one second later. */
  clock?: number;
}

/**
 * Plays `script` as a looping conversation: the first `opening` lines are
 * on screen from the start, then `next()` returns the following lines
 * forever, wrapping round to the start.
 */
export function createConversation(
  script: readonly Line[],
  { opening = 2, unread = 2, clock = 21 * 60 + 4 }: ConversationOptions = {},
) {
  let step = opening;
  let count = unread;
  let seconds = clock;
  const stamp = () => formatClock(++seconds);
  const first = script.slice(0, opening).map((line) => ({
    line,
    time: stamp(),
  }));
  return {
    opening: first,
    next(): Beat {
      const line = script[step % script.length]!;
      step++;
      const mine = line.who === ME;
      if (!mine) count = bumpUnread(count);
      return { line, typing: !mine, unread: count, time: stamp() };
    },
  };
}
