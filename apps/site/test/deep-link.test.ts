import { afterEach, describe, expect, it, vi } from "vitest";
import { hashTarget, scrollToHash } from "../src/lib/deep-link";

describe("hashTarget", () => {
  it("returns the decoded id", () => {
    expect(hashTarget("#design")).toBe("design");
    expect(hashTarget("#caf%C3%A9")).toBe("café");
  });

  it("ignores no hash and the top of the page", () => {
    expect(hashTarget("")).toBeNull();
    expect(hashTarget("#")).toBeNull();
    expect(hashTarget("#top")).toBeNull();
  });

  it("ignores a malformed hash instead of throwing", () => {
    expect(hashTarget("#%E0%A4%A")).toBeNull();
  });
});

describe("scrollToHash", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("jumps to the target a frame later, without smooth scrolling", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    document.body.innerHTML = '<section id="design"></section>';
    const el = document.getElementById("design")!;
    const scroll = vi.fn();
    el.scrollIntoView = scroll;
    scrollToHash("#design");
    expect(scroll).not.toHaveBeenCalled();
    frames.shift()!(0);
    expect(scroll).toHaveBeenCalledWith({ behavior: "instant" });
  });

  it("does nothing for a malformed hash", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame");
    expect(() => scrollToHash("#%E0%A4%A")).not.toThrow();
    expect(raf).not.toHaveBeenCalled();
  });
});
