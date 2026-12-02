import { afterEach, beforeAll, describe, expect, it } from "vitest";
import themeCss from "../src/theme.css?raw";
import { CONTRACT } from "../src/contract";
import { register } from "../src/register";
import { getRuntime } from "../src/runtime/runtime";

beforeAll(() => {
  register();
});
afterEach(() => {
  document.body.innerHTML = "";
});

const tick = () => new Promise((r) => setTimeout(r, 0));

describe("contract", () => {
  it("public surface v1 is unchanged", () => {
    expect(CONTRACT).toMatchSnapshot();
  });

  it("every contract part exists in the rendered DOM", async () => {
    // The real runtime, with state set directly so every part is on screen.
    const state = getRuntime().state;
    const ana = { id: "u1", nick: "Ana", color: "#e4572e" };
    const bob = { id: "u2", nick: "Bob", color: "#3366ff" };
    state.status = "online";
    state.you = ana;
    state.users = [ana, bob];
    state.unread = 3;
    state.messages = [
      { id: "000000001", user: ana, text: "hi", ts: 1 },
      { id: "000000002", user: bob, text: "yo", ts: 2 },
    ];
    const html = new Map<string, string>();
    for (const tag of Object.keys(CONTRACT.elements)) {
      const el = document.createElement(tag);
      document.body.append(el);
      await tick();
      html.set(tag, el.shadowRoot!.innerHTML);
    }
    // `banner` and `empty` need other states.
    state.status = "offline";
    state.messages = [];
    const chat = document.createElement("parrot-chat");
    document.body.append(chat);
    await tick();
    html.set(
      "parrot-chat",
      html.get("parrot-chat")! + chat.shadowRoot!.innerHTML,
    );

    for (const [tag, spec] of Object.entries(CONTRACT.elements)) {
      for (const part of spec.parts) {
        const re = new RegExp(`part="(?:[^"]* )?${part}(?: [^"]*)?"`);
        expect(html.get(tag), `${tag} part ${part}`).toMatch(re);
      }
    }
  });

  it("every token appears in theme.css", () => {
    for (const t of CONTRACT.tokens)
      expect(themeCss, t).toMatch(new RegExp(`${t}(?![\\w-])`));
  });
});
