import { describe, expect, it } from "vitest";
import { loadSnippet, placeSnippet, tokenSnippet } from "../src/lib/snippets";

/** What a reader sees: the highlighted HTML as text. */
const text = (html: string) => {
  const el = document.createElement("pre");
  el.innerHTML = html;
  return el.textContent;
};

describe("how-it-works snippets", () => {
  it("loads the bundle from the configured Parrot URL", () => {
    expect(text(loadSnippet("https://parrot.test"))).toBe(
      '<!-- in your page -->\n<script type="module"\n  src="https://parrot.test/v1/parrot.js"></script>',
    );
  });

  it("escapes the URL", () => {
    expect(loadSnippet('https://x.test/"><img>')).not.toContain("<img>");
  });

  it("signs a token the server accepts: iat set, short expiry", () => {
    const code = text(tokenSnippet());
    expect(code).toContain(".setIssuedAt()");
    expect(code).toContain('.setExpirationTime("2m")');
    expect(code).toContain('.setProtectedHeader({ alg: "HS256" })');
  });

  it("places the chat open, with the badge and presence elsewhere", () => {
    const code = text(placeSnippet());
    expect(code).toContain(
      '<parrot-chat token="eyJhbGciOi…" open></parrot-chat>',
    );
    expect(code).toContain("<parrot-unread-badge></parrot-unread-badge>");
    expect(code).toContain("<parrot-presence></parrot-presence>");
  });
});
