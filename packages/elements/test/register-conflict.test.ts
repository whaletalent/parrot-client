import { afterEach, describe, expect, it, vi } from "vitest";
import { register } from "../src/register";

afterEach(() => vi.restoreAllMocks());

describe("register", () => {
  it("does not throw when another script owns a name", () => {
    customElements.define("parrot-presence", class extends HTMLElement {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => register()).not.toThrow();
    expect(customElements.get("parrot-chat")).toBeDefined();
    expect(customElements.get("parrot-unread-badge")).toBeDefined();
    expect(warn).toHaveBeenCalled();
  });
});
