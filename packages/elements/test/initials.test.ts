import { describe, expect, it } from "vitest";
import { initials } from "../src/elements/initials";

describe("initials", () => {
  it("takes the first two letters, upper-cased, ignoring outer spaces", () => {
    expect(initials("  ana ")).toBe("AN");
    expect(initials("b")).toBe("B");
    expect(initials("")).toBe("");
  });

  it("never splits an emoji", () => {
    expect(initials("a😀")).toBe("A😀");
    expect(initials("😀😀😀")).toBe("😀😀");
    expect(initials("👩‍💻dev")).toBe("👩‍💻D");
    expect(initials("🇧🇷x")).toBe("🇧🇷X");
    expect(initials("é")).toBe("É");
  });

  it("never leaves a lone surrogate", () => {
    for (const nick of ["a😀", "😀x", "x𝒳y"])
      expect(initials(nick)).not.toMatch(/[\uD800-\uDFFF](?![\uDC00-\uDFFF])/u);
  });
});
