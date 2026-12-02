import { describe, expect, it } from "vitest";
import { CONTRACT } from "@parrot/elements/contract";
import { presets } from "../src/playground/presets";
import { applyValues } from "../src/playground/tokens";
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
