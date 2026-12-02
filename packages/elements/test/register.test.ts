import { afterEach, describe, expect, it, vi } from "vitest";
import { register } from "../src/register";

afterEach(() => vi.restoreAllMocks());

describe("register", () => {
  it("second load warns and keeps the first registration", () => {
    const define = vi.spyOn(customElements, "define");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    register();
    register();
    const names = ["parrot-chat", "parrot-unread-badge", "parrot-presence"];
    for (const name of names) {
      expect(define.mock.calls.filter((c) => c[0] === name)).toHaveLength(1);
      expect(
        warn.mock.calls.filter(
          (c) =>
            c[0] === "[parrot] already registered, keeping the first copy" &&
            (c[1] as { name: string }).name === name,
        ),
      ).toHaveLength(1);
    }
    expect(warn).toHaveBeenCalledTimes(3);
    expect(warn.mock.calls[0]![1]).toMatchObject({
      version: __PARROT_VERSION__,
    });
  });
});
