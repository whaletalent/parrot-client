import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONTRACT } from "@parrot/elements/contract";
import {
  applyValues,
  resetToken,
  sanitizeValue,
  type TokenValues,
} from "../src/playground/tokens";
import { createTokenSource } from "../src/playground/token-source";
import { toCss } from "../src/playground/copy-css";
import {
  createDemoTokenFetcher,
  DEMO_TOKEN_KEY,
} from "../src/playground/demo-token";

describe("playground", () => {
  it("toCss emits only changed tokens", () => {
    expect(toCss({})).toBe("");
    expect(toCss({ "--parrot-accent": "#3d2fc4", "--parrot-radius": "" })).toBe(
      "parrot-chat, parrot-unread-badge, parrot-presence {\n  --parrot-accent: #3d2fc4;\n}",
    );
  });

  it("toCss adds the colour scheme last when one is given", () => {
    expect(toCss({}, "dark")).toBe(
      "parrot-chat, parrot-unread-badge, parrot-presence {\n  color-scheme: dark;\n}",
    );
    expect(
      toCss(
        { "--parrot-accent": "#e4574a", "--parrot-own-bubble": "#e4574a" },
        "light",
      ),
    ).toBe(
      "parrot-chat, parrot-unread-badge, parrot-presence {\n  --parrot-accent: #e4574a;\n  --parrot-own-bubble: #e4574a;\n  color-scheme: light;\n}",
    );
  });

  it("applyValues sets CONTRACT tokens on the wrapper and clears the rest", () => {
    const wrapper = document.createElement("div");
    const known: readonly string[] = CONTRACT.tokens;
    const values: TokenValues = {
      "--parrot-accent": "#e4574a",
      "--parrot-radius": "8px",
    };
    for (const name of Object.keys(values)) expect(known).toContain(name);
    applyValues(wrapper, values);
    expect(wrapper.style.getPropertyValue("--parrot-accent")).toBe("#e4574a");
    applyValues(wrapper, {});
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
    const values: TokenValues = {
      "--parrot-accent": "#8a5a2b",
      "--parrot-radius": "4px",
    };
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

describe("demo token fetcher", () => {
  const ok = (token: string) =>
    new Response(JSON.stringify({ token, room: "playground-1" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  it("sends the previous token on refresh and remembers the new one", async () => {
    sessionStorage.clear();
    const calls: (string | null)[] = [];
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      calls.push(typeof init?.body === "string" ? init.body : null);
      return ok(`t${calls.length}`);
    });
    const fetchToken = createDemoTokenFetcher({
      url: "https://parrot.test",
      storage: sessionStorage,
      fetchImpl,
    });
    expect(await fetchToken()).toBe("t1");
    expect(await fetchToken()).toBe("t2");
    expect(fetchImpl.mock.calls[0]![0]).toBe("https://parrot.test/demo/token");
    expect(calls[0]).toBeNull();
    expect(JSON.parse(calls[1]!)).toEqual({ token: "t1" });
    expect(sessionStorage.getItem(DEMO_TOKEN_KEY)).toBe("t2");
  });

  it("starts from the token kept in sessionStorage, so a reload keeps the identity", async () => {
    sessionStorage.setItem(DEMO_TOKEN_KEY, "kept");
    const fetchImpl = vi.fn(async () => ok("fresh"));
    const fetchToken = createDemoTokenFetcher({
      url: "https://parrot.test",
      storage: sessionStorage,
      fetchImpl,
    });
    await fetchToken();
    const init = (fetchImpl.mock.calls[0] as unknown[])[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ token: "kept" });
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
  });

  it("works without storage and throws on a failed response", async () => {
    const fetchImpl = vi.fn(async () => new Response("no", { status: 429 }));
    const fetchToken = createDemoTokenFetcher({
      url: "https://parrot.test",
      storage: null,
      fetchImpl,
    });
    await expect(fetchToken()).rejects.toThrow("demo token 429");
  });
});
