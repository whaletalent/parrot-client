import { describe, expect, it } from "vitest";
import {
  ALL_EMOJI,
  CATEGORIES,
  findEmoji,
  searchEmoji,
} from "../src/emoji/data";
import { insertAt } from "../src/emoji/insert";
import {
  defaultStore,
  loadRecent,
  pushRecent,
  RECENT_KEY,
  RECENT_MAX,
  saveRecent,
} from "../src/emoji/recent";
import { STRINGS } from "../src/i18n";

describe("emoji data", () => {
  it("has a curated set of 150 to 250 emoji, each once", () => {
    expect(ALL_EMOJI.length).toBeGreaterThanOrEqual(150);
    expect(ALL_EMOJI.length).toBeLessThanOrEqual(250);
    const chars = ALL_EMOJI.map((e) => e.char);
    expect(new Set(chars).size).toBe(chars.length);
  });

  it("gives every emoji lowercase keywords and no ZWJ or skin tones", () => {
    for (const e of ALL_EMOJI) {
      expect(e.char, e.char).toMatch(/^\p{Extended_Pictographic}️?$/u);
      expect(e.keywords.length, e.char).toBeGreaterThan(0);
      for (const k of e.keywords) expect(k, e.char).toMatch(/^[a-z-]+$/);
    }
  });

  it("has non-empty categories, each with an icon and a name in every language", () => {
    expect(CATEGORIES.length).toBe(7);
    for (const c of CATEGORIES) {
      expect(c.emoji.length, c.id).toBeGreaterThan(0);
      expect(c.icon).toBe(c.emoji[0]!.char);
      for (const t of Object.values(STRINGS))
        expect(t.emojiCategories[c.id], c.id).toBeTruthy();
    }
  });

  it("finds an emoji by its character", () => {
    expect(findEmoji("🦜")?.keywords[0]).toBe("parrot");
    expect(findEmoji("x")).toBeUndefined();
  });
});

describe("searchEmoji", () => {
  const chars = (q: string) => searchEmoji(q).map((e) => e.char);

  it("matches keyword prefixes, case-insensitively", () => {
    expect(chars("parr")).toEqual(["🦜"]);
    expect(chars("PIZZA")).toEqual(["🍕"]);
    expect(chars("heart")).toEqual(
      expect.arrayContaining(["❤️", "💚", "💙", "💔", "😍"]),
    );
  });

  it("needs every word to match", () => {
    expect(chars("heart green")).toEqual(["💚"]);
    expect(chars("  thumbs   up ")).toEqual(["👍"]);
  });

  it("matches the emoji itself and nothing for an empty query", () => {
    expect(chars("🍕")).toEqual(["🍕"]);
    expect(chars("")).toEqual([]);
    expect(chars("   ")).toEqual([]);
    expect(chars("zzzqqq")).toEqual([]);
  });

  it("keeps category order", () => {
    const all = ALL_EMOJI.map((e) => e.char);
    const found = chars("heart");
    expect(found).toEqual(
      [...found].sort((a, b) => all.indexOf(a) - all.indexOf(b)),
    );
  });
});

describe("recent emoji", () => {
  const memory = (init?: string) => {
    const data = new Map<string, string>();
    if (init !== undefined) data.set(RECENT_KEY, init);
    return {
      data,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    };
  };

  it("moves a pick to the front without duplicates", () => {
    expect(pushRecent([], "😀")).toEqual(["😀"]);
    expect(pushRecent(["😀", "🍕", "🦜"], "🦜")).toEqual(["🦜", "😀", "🍕"]);
  });

  it(`keeps at most ${RECENT_MAX}`, () => {
    let list: string[] = [];
    for (const e of ALL_EMOJI.slice(0, 20)) list = pushRecent(list, e.char);
    expect(list).toHaveLength(RECENT_MAX);
    expect(list[0]).toBe(ALL_EMOJI[19]!.char);
  });

  it("round-trips through storage", () => {
    const store = memory();
    saveRecent(store, ["🦜", "🍕"]);
    expect(store.data.get(RECENT_KEY)).toBe('["🦜","🍕"]');
    expect(loadRecent(store)).toEqual(["🦜", "🍕"]);
  });

  it("reads missing, malformed or hostile data as empty or filtered", () => {
    expect(loadRecent(null)).toEqual([]);
    expect(loadRecent(memory())).toEqual([]);
    expect(loadRecent(memory("{nope"))).toEqual([]);
    expect(loadRecent(memory('{"a":1}'))).toEqual([]);
    expect(loadRecent(memory(`[1,"🦜",null,"${"x".repeat(40)}"]`))).toEqual([
      "🦜",
    ]);
    const long = JSON.stringify(Array.from({ length: 40 }, () => "🦜"));
    expect(loadRecent(memory(long))).toHaveLength(RECENT_MAX);
  });

  it("survives a storage that throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(loadRecent(broken)).toEqual([]);
    expect(() => saveRecent(broken, ["🦜"])).not.toThrow();
  });

  it("finds no store where localStorage itself throws", () => {
    const desc = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get: () => {
        throw new Error("SecurityError");
      },
    });
    try {
      expect(defaultStore()).toBeNull();
    } finally {
      if (desc) Object.defineProperty(globalThis, "localStorage", desc);
    }
  });
});

describe("insertAt", () => {
  it("inserts at the caret and puts the caret after it", () => {
    expect(insertAt("hi there", 2, 2, "🦜", 500)).toEqual({
      value: "hi🦜 there",
      caret: 2 + "🦜".length,
    });
    expect(insertAt("", 0, 0, "😀", 500)).toEqual({ value: "😀", caret: 2 });
  });

  it("replaces the selection, whichever way it was made", () => {
    expect(insertAt("hi there", 3, 8, "🍕", 500)?.value).toBe("hi 🍕");
    expect(insertAt("hi there", 8, 3, "🍕", 500)?.value).toBe("hi 🍕");
  });

  it("clamps a caret outside the text", () => {
    expect(insertAt("hi", 9, 9, "!", 500)).toEqual({ value: "hi!", caret: 3 });
  });

  it("refuses an insertion past the limit, counting like the counter", () => {
    expect(insertAt("a".repeat(498), 498, 498, "😀", 500)?.value).toBe(
      "a".repeat(498) + "😀",
    );
    expect(insertAt("a".repeat(499), 499, 499, "😀", 500)).toBeNull();
    // Replacing a selection frees room; surrounding spaces don't count.
    expect(insertAt("a".repeat(500), 0, 2, "😀", 500)).not.toBeNull();
    expect(insertAt(`${"a".repeat(498)}   `, 0, 0, "😀", 500)).not.toBeNull();
  });
});
