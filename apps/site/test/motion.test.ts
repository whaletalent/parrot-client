import { describe, expect, it } from "vitest";
import {
  bumpUnread,
  createConversation,
  formatClock,
  ME,
  type Line,
} from "../src/lib/conversation";
import { litProgress, wordOpacity } from "../src/lib/word-light";
import { segmentClip } from "../src/lib/segment";

const script: Line[] = [
  { who: "AN", text: "one" },
  { who: "ME", text: "two" },
  { who: "JO", text: "three" },
];

describe("scripted conversation", () => {
  it("formats a clock in seconds as mm:ss", () => {
    expect(formatClock(21 * 60 + 5)).toBe("21:05");
    expect(formatClock(65)).toBe("01:05");
  });

  it("bumps unread up to 9, then wraps to 1", () => {
    expect(bumpUnread(2)).toBe(3);
    expect(bumpUnread(8)).toBe(9);
    expect(bumpUnread(9)).toBe(1);
  });

  it("opens with the first lines already on screen, stamped in order", () => {
    const c = createConversation(script, { opening: 2, clock: 100 });
    expect(c.opening).toEqual([
      { line: script[0], time: formatClock(101) },
      { line: script[1], time: formatClock(102) },
    ]);
  });

  it("plays the rest in a loop: others type first and bump unread, mine do not", () => {
    const c = createConversation(script, { opening: 2, unread: 2, clock: 0 });
    const a = c.next();
    expect(a).toMatchObject({ line: script[2], typing: true, unread: 3 });
    const b = c.next(); // loops back to the start
    expect(b).toMatchObject({ line: script[0], typing: true, unread: 4 });
    const mine = c.next();
    expect(mine.line.who).toBe(ME);
    expect(mine).toMatchObject({ typing: false, unread: 4 });
  });

  it("stamps each message one second after the last", () => {
    const c = createConversation(script, { opening: 0, clock: 59 });
    expect(c.next().time).toBe("01:00");
    expect(c.next().time).toBe("01:01");
  });
});

describe("statement word lighting", () => {
  it("is 0 before the block reaches 85% of the viewport and 1 well past it", () => {
    expect(litProgress(900, 200, 1000)).toBe(0);
    expect(litProgress(850, 200, 1000)).toBe(0);
    expect(litProgress(-1000, 200, 1000)).toBe(1);
  });

  it("grows linearly over the block height plus 35% of the viewport", () => {
    // (0.85*1000 - 575) / (200 + 350) = 0.5
    expect(litProgress(575, 200, 1000)).toBeCloseTo(0.5);
  });

  it("lights words in order, from 0.22 to 1", () => {
    expect(wordOpacity(0, 0, 10)).toBeCloseTo(0.22);
    expect(wordOpacity(1, 9, 10)).toBe(1);
    const p = 0.3; // p*n*1.15 = 3.45
    expect(wordOpacity(p, 0, 10)).toBe(1);
    expect(wordOpacity(p, 3, 10)).toBeCloseTo(0.22 + 0.78 * 0.45);
    expect(wordOpacity(p, 4, 10)).toBeCloseTo(0.22);
  });
});

describe("segmented control highlight", () => {
  it("clips the highlight to the pressed button", () => {
    // Track 200 wide (inset 5px each side), button at 105..195.
    expect(segmentClip(200, 105, 90)).toBe("inset(0 0px 0 100px round 999px)");
    expect(segmentClip(200, 5, 90)).toBe("inset(0 100px 0 0px round 999px)");
  });
});
