import { describe, expect, it } from "vitest";
import config from "../vite.config";
import source from "../src/lib/laser-flow.ts?raw";

describe("site build", () => {
  it("is served under the repository's Pages path", () => {
    expect(config.base).toBe("/parrot-client/");
  });

  it("keeps legal comments, so the LaserFlow chunk carries its licence", () => {
    const output = config.build?.rolldownOptions?.output;
    expect(output && !Array.isArray(output) && output.comments).toMatchObject({
      legal: true,
    });
    expect(source.startsWith("/*! @license")).toBe(true);
    expect(source).toContain("Copyright (c) 2026 David Haz");
    expect(source).toContain("Commons Clause");
  });
});
