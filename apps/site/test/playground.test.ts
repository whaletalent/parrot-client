import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONTRACT } from "@parrot/elements/contract";
import { presets } from "../src/playground/presets";
import {
  applyValues,
  resetToken,
  sanitizeValue,
  type TokenValues,
} from "../src/playground/tokens";
import { createTokenSource } from "../src/playground/token-source";
import { toCss } from "../src/playground/copy-css";

describe("playground", () => {
  it("toCss emits only changed tokens", () => {
    expect(toCss({})).toBe("");
    expect(toCss({ "--parrot-accent": "#3d2fc4", "--parrot-radius": "" })).toBe(
      "parrot-chat, parrot-unread-badge, parrot-presence {\n  --parrot-accent: #3d2fc4;\n}",
    );
  });

  it("Scrawl preset only uses CONTRACT tokens", () => {
    const known: readonly string[] = CONTRACT.tokens;
    expect(Object.keys(presets.Scrawl).length).toBeGreaterThan(0);
    for (const preset of Object.values(presets))
      for (const name of Object.keys(preset)) expect(known).toContain(name);
    expect(presets.Neutral).toEqual({});
  });

  it("applying a preset sets CSS variables on the wrapper", () => {
    const wrapper = document.createElement("div");
    applyValues(wrapper, presets.Scrawl);
    expect(wrapper.style.getPropertyValue("--parrot-accent")).toBe(
      presets.Scrawl["--parrot-accent"],
    );
    applyValues(wrapper, presets.Neutral);
    expect(wrapper.style.getPropertyValue("--parrot-accent")).toBe("");
  });
});

describe("token source", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const make = (fetchToken: () => Promise<string>) => {
    const onToken = vi.fn();
    const onUnavailable = vi.fn();
    const src = createTokenSource({ fetchToken, onToken, onUnavailable });
    return { src, onToken, onUnavailable };
  };

  it("concurrent calls make one fetch", async () => {
    const f = vi.fn().mockResolvedValue("t");
    const { src, onToken } = make(f);
    src.request();
    src.request();
    src.request();
    await vi.advanceTimersByTimeAsync(0);
    expect(f).toHaveBeenCalledTimes(1);
    expect(onToken).toHaveBeenCalledWith("t");
  });

  it("a repeat within 5s does not fetch again until the interval passes", async () => {
    const f = vi.fn().mockResolvedValue("t");
    const { src } = make(f);
    src.request();
    await vi.advanceTimersByTimeAsync(1000);
    src.request();
    await vi.advanceTimersByTimeAsync(3000);
    expect(f).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1500);
    expect(f).toHaveBeenCalledTimes(2);
    src.stop();
  });

  it("failures back off exponentially, capped, and recover", async () => {
    let fail = true;
    const f = vi.fn(async () => {
      if (fail) throw new Error("429");
      return "ok";
    });
    const { src, onUnavailable, onToken } = make(f);
    src.request();
    await vi.advanceTimersByTimeAsync(0);
    expect(f).toHaveBeenCalledTimes(1);
    expect(onUnavailable).toHaveBeenLastCalledWith(true);
    await vi.advanceTimersByTimeAsync(9_000);
    expect(f).toHaveBeenCalledTimes(1); // waiting 10s
    await vi.advanceTimersByTimeAsync(1_500);
    expect(f).toHaveBeenCalledTimes(2); // next wait 20s
    await vi.advanceTimersByTimeAsync(19_000);
    expect(f).toHaveBeenCalledTimes(2);
    fail = false;
    await vi.advanceTimersByTimeAsync(1_500);
    expect(f).toHaveBeenCalledTimes(3);
    expect(onUnavailable).toHaveBeenLastCalledWith(false);
    expect(onToken).toHaveBeenCalledWith("ok");
    src.stop();
  });

  it("caps the backoff at 60s", async () => {
    const f = vi.fn().mockRejectedValue(new Error("x"));
    const { src } = make(f);
    src.request();
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    const before = f.mock.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(f.mock.calls.length - before).toBe(1);
    src.stop();
  });
});

describe("token reset and sanitising", () => {
  it("reset removes the token from values and from toCss", () => {
    const values: TokenValues = { ...presets.Scrawl };
    const after = resetToken(values, "--parrot-accent");
    expect("--parrot-accent" in after).toBe(false);
    expect(toCss(after)).not.toContain("--parrot-accent:");
    expect(toCss(values)).toContain("--parrot-accent:");
  });

  it("strips ; { } from free-text values", () => {
    expect(sanitizeValue("12px; } body { x: y")).toBe("12px  body  x: y");
    expect(toCss({ "--parrot-radius": sanitizeValue("4px;}") })).toBe(
      "parrot-chat, parrot-unread-badge, parrot-presence {\n  --parrot-radius: 4px;\n}",
    );
  });
});
