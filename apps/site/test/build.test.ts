import { describe, expect, it } from "vitest";
import config from "../vite.config";
import source from "../src/lib/light-beam.ts?raw";

describe("site build", () => {
  it("is served under the repository's Pages path", () => {
    expect(config.base).toBe("/parrot-client/");
  });

  it("keeps legal comments, so bundled libraries carry their licences", () => {
    const output = config.build?.rolldownOptions?.output;
    expect(output && !Array.isArray(output) && output.comments).toMatchObject({
      legal: true,
    });
  });

  it("ships the hero beam as our own code, under the repository's licence", () => {
    expect(source).not.toMatch(/@license|Commons Clause|react ?bits/i);
  });
});
