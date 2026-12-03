import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { isProxy, nextTick } from "vue";
import { createRuntime, type Runtime } from "../src/runtime/runtime";
import { ParrotChatElement } from "../src/elements/parrot-chat";
import { ana, bob, FakeWs, msg, token, welcome } from "./fakes";

const h = vi.hoisted(() => ({ rt: null as Runtime | null }));
vi.mock("../src/runtime/runtime", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/runtime/runtime")>()),
  getRuntime: () => h.rt!,
}));

const CONTRACT = [
  "header",
  "messages",
  "message",
  "message-own",
  "author",
  "text",
  "time",
  "composer",
  "input",
  "send-button",
  "banner",
  "empty",
  "powered-by",
];

beforeAll(() => {
  customElements.define("parrot-chat", ParrotChatElement);
});

beforeEach(() => {
  FakeWs.instances = [];
  document.documentElement.lang = "";
  h.rt = createRuntime({
    WebSocket: FakeWs,
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
    now: () => Date.now(),
    random: () => 0.5,
    uuid: () => crypto.randomUUID(),
    document: { visibilityState: "visible", addEventListener: () => {} },
    moduleUrl: "https://parrot.example/v1/parrot.js",
  });
});

afterEach(async () => {
  document.body.innerHTML = "";
  h.rt!.setToken(null);
  await nextTick();
});

async function mount(attrs: Record<string, string> = {}): Promise<HTMLElement> {
  const el = document.createElement("parrot-chat");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await flush();
  return el;
}

async function flush() {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }
}

async function online(attrs: Record<string, string> = {}) {
  const el = await mount({ token: token(), ...attrs });
  FakeWs.last().open();
  FakeWs.last().receive(welcome());
  await flush();
  return el;
}

const $ = (el: HTMLElement, sel: string) => el.shadowRoot!.querySelector(sel);
const $$ = (el: HTMLElement, sel: string) => [
  ...el.shadowRoot!.querySelectorAll(sel),
];
const input = (el: HTMLElement) =>
  $(el, "[part~=input]") as HTMLTextAreaElement;
const sendButton = (el: HTMLElement) =>
  $(el, "[part~=send-button]") as HTMLButtonElement;

async function type(el: HTMLElement, text: string) {
  const ta = input(el);
  ta.value = text;
  ta.dispatchEvent(new Event("input"));
  await flush();
}

describe("<parrot-chat>", () => {
  it("registers with an open shadow root", async () => {
    const el = await mount();
    expect(customElements.get("parrot-chat")).toBe(ParrotChatElement);
    expect(el.shadowRoot).not.toBeNull();
    expect(el.shadowRoot!.mode).toBe("open");
  });

  it("forwards runtime events as composed bubbling CustomEvents", async () => {
    const seen: CustomEvent[] = [];
    const names = ["ready", "message", "unread", "presence", "status"];
    const listener = (e: Event) => seen.push(e as CustomEvent);
    for (const n of names) document.addEventListener(`parrot:${n}`, listener);
    try {
      const el = await online();
      const m = msg(bob, "hello");
      FakeWs.last().receive({ type: "message", message: m });
      await flush();
      const message = seen.find((e) => e.type === "parrot:message")!;
      expect(message.detail).toEqual(m);
      expect(message.bubbles).toBe(true);
      expect(message.composed).toBe(true);
      expect(message.target).toBe(el);
      expect(
        seen.filter((e) => e.type === "parrot:status").map((e) => e.detail),
      ).toEqual(["connecting", "online"]);
      expect(seen.find((e) => e.type === "parrot:ready")!.detail).toEqual({
        you: ana,
        users: [ana, bob],
      });
      expect(seen.find((e) => e.type === "parrot:presence")!.detail).toEqual([
        ana,
        bob,
      ]);
      expect(
        seen.filter((e) => e.type === "parrot:unread").map((e) => e.detail),
      ).toEqual([0, 1]);
    } finally {
      for (const n of names)
        document.removeEventListener(`parrot:${n}`, listener);
    }
  });

  it("forwards server errors and token-expiring", async () => {
    const errors: unknown[] = [];
    const expiring: unknown[] = [];
    const onError = (e: Event) => errors.push((e as CustomEvent).detail);
    const onExpiring = (e: Event) => expiring.push((e as CustomEvent).detail);
    document.addEventListener("parrot:error", onError);
    document.addEventListener("parrot:token-expiring", onExpiring);
    try {
      await online();
      FakeWs.last().receive({
        type: "error",
        code: "rate_limited",
        message: "slow down",
      });
      FakeWs.last().onclose?.({ code: 4002 });
      await flush();
      expect(errors).toEqual([{ code: "rate_limited", message: "slow down" }]);
      expect(expiring).toHaveLength(1);
      expect(expiring[0]).toMatchObject({ exp: expect.any(Number) });
    } finally {
      document.removeEventListener("parrot:error", onError);
      document.removeEventListener("parrot:token-expiring", onExpiring);
    }
  });

  it("shows unavailable and forwards client-side failures with a null code", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const errors: unknown[] = [];
    const onError = (e: Event) => errors.push((e as CustomEvent).detail);
    document.addEventListener("parrot:error", onError);
    try {
      const el = await mount({ token: token(), server: "ftp://nope.example" });
      expect(errors).toEqual([{ code: null, message: "invalid server URL" }]);
      expect($(el, "[part~=banner]")!.textContent).toContain(
        "Chat unavailable",
      );
    } finally {
      document.removeEventListener("parrot:error", onError);
      vi.restoreAllMocks();
    }
  });

  it("renders html as text and wraps long words", async () => {
    const el = await online();
    const evil = "<img src=x onerror=alert(1)>";
    FakeWs.last().receive({ type: "message", message: msg(bob, evil) });
    await flush();
    expect($(el, "img")).toBeNull();
    expect($(el, "[part~=text]")!.textContent).toBe(evil);
    const css = $$(el, "style")
      .map((s) => s.textContent)
      .join("\n");
    expect(css).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it("exposes every part in CONTRACT", async () => {
    const el = await mount({ token: token() });
    const seen = new Set<string>();
    const collect = () => {
      for (const p of CONTRACT) if ($(el, `[part~=${p}]`)) seen.add(p);
    };
    collect(); // connecting: banner + empty state
    for (const name of ["header", "empty", "send-icon"])
      expect($(el, `slot[name=${name}]`), name).not.toBeNull();
    FakeWs.last().open();
    FakeWs.last().receive(welcome([msg(bob, "hi"), msg(ana, "hey")]));
    await flush();
    collect();
    expect([...seen].sort()).toEqual([...CONTRACT].sort());
    const own = $$(el, "[part~=message-own]");
    expect(own).toHaveLength(1);
    expect(own[0]!.getAttribute("part")).toBe("message message-own");
  });

  it("colours only the author with the user's colour", async () => {
    const el = await online();
    FakeWs.last().receive({ type: "message", message: msg(bob, "hi") });
    await flush();
    const styled = $$(el, "[part=messages] [style]");
    expect(styled.length).toBeGreaterThan(0);
    for (const node of styled) {
      expect(node.getAttribute("style")).toContain(bob.color);
      expect(node.getAttribute("part")).toBe("author");
    }
    const message = $(el, "[part~=message]") as HTMLElement;
    expect(message.getAttribute("style")).toBeNull();
  });

  it("shows the room, the online count and faces in the default header", async () => {
    const el = await online();
    const header = $(el, "[part=header]")!;
    expect(header.querySelector(".room")!.textContent).toBe("lobby");
    expect(header.textContent).toContain("2 online");
    const faces = [...header.querySelectorAll(".face")].map((f) =>
      f.textContent!.trim(),
    );
    expect(faces).toEqual(["AN", "BO"]);
  });

  it("keeps every motion behind prefers-reduced-motion: no-preference", async () => {
    const el = await mount();
    const css = $$(el, "style")
      .map((s) => s.textContent)
      .join("\n");
    const outside = css.replace(
      /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*{(?:[^{}]*{[^}]*})*[^{}]*}/g,
      "",
    );
    expect(css).toMatch(/translateY\(10px\) scale\(0?\.97\)/);
    expect(css).toMatch(/scale\(0?\.92\)/);
    expect(outside).not.toMatch(/transition|animation|transform/);
  });

  it("draws an arrow send icon and the logo in powered-by by default", async () => {
    const el = await online();
    expect(sendButton(el).querySelector("svg")).not.toBeNull();
    expect(sendButton(el).getAttribute("aria-label")).toBe("Send");
    const powered = $(el, "[part=powered-by]")!;
    expect(powered.querySelector("svg")).not.toBeNull();
    expect(powered.textContent!.trim()).toBe("powered by Parrot");
  });

  it("resolves lang from attribute, then token, then document", async () => {
    const placeholder = async (attrs: Record<string, string>) => {
      const el = await mount(attrs);
      const p = input(el).placeholder;
      el.remove();
      return p;
    };
    document.documentElement.lang = "en";
    expect(
      await placeholder({ lang: "pt-BR", token: token({ lang: "en" }) }),
    ).toBe("Escreva uma mensagem…");
    expect(await placeholder({ token: token({ lang: "pt-BR" }) })).toBe(
      "Escreva uma mensagem…",
    );
    expect(
      await placeholder({ lang: "en", token: token({ lang: "pt-BR" }) }),
    ).toBe("Write a message…");
    document.documentElement.lang = "pt-PT";
    expect(await placeholder({ token: token() })).toBe("Escreva uma mensagem…");
    document.documentElement.lang = "de";
    expect(await placeholder({ token: token() })).toBe("Write a message…");
  });

  it("disables send while offline", async () => {
    const el = await mount({ token: token() });
    await type(el, "hello");
    expect(sendButton(el).disabled).toBe(true);
    FakeWs.last().open();
    FakeWs.last().receive(welcome());
    await flush();
    expect(sendButton(el).disabled).toBe(false);
    FakeWs.last().fail();
    await flush();
    expect(sendButton(el).disabled).toBe(true);
    expect($(el, "[part~=banner]")!.textContent).toContain("reconnecting");
  });

  it("sends on Enter and keeps Shift+Enter for a new line", async () => {
    const el = await online();
    const ws = FakeWs.last();
    await type(el, "line one");
    const key = (shiftKey: boolean) =>
      input(el).dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          shiftKey,
          bubbles: true,
          cancelable: true,
        }),
      );
    key(true);
    await flush();
    expect(ws.frames().filter((f) => f.type === "message")).toHaveLength(0);
    key(false);
    await flush();
    expect(ws.frames().filter((f) => f.type === "message")).toMatchObject([
      { type: "message", text: "line one" },
    ]);
    expect(input(el).value).toBe("");
    expect($(el, "[part~=message-own]")!.textContent).toContain("line one");
  });

  it("keeps each message's element through the echo and a reconnect", async () => {
    const el = await online();
    const before = msg(bob, "before");
    FakeWs.last().receive({ type: "message", message: before });
    await flush();
    h.rt!.send("mine");
    const clientId = FakeWs.last().frames().at(-1)!.clientId as string;
    await flush();
    const items = () => $$(el, "[part~=message]");
    const [first, own] = items();
    FakeWs.last().receive({
      type: "message",
      message: msg(ana, "mine", clientId),
    });
    await flush();
    // Same nodes: the echo is not remounted, so it does not animate in again.
    expect(items()[0]).toBe(first);
    expect(items()[1]).toBe(own);

    FakeWs.last().fail();
    await new Promise((r) => setTimeout(r, 700)); // first backoff: 500 ms ±20 %
    FakeWs.last().open();
    const stored = { ...h.rt!.state.messages[1]!, clientId: undefined };
    delete stored.key;
    FakeWs.last().receive(welcome([before, stored]));
    await flush();
    expect(items()).toHaveLength(2);
    expect(items()[0]).toBe(first);
    expect(items()[1]).toBe(own);
  });

  it("shows a counter past 450 characters and a too-long notice", async () => {
    const el = await online();
    await type(el, "a".repeat(450));
    expect(el.shadowRoot!.textContent).not.toContain("450/500");
    await type(el, "a".repeat(451));
    expect(el.shadowRoot!.textContent).toContain("451/500");
    await type(el, "a".repeat(501));
    sendButton(el).click();
    await flush();
    expect($(el, "[part~=banner]")!.textContent).toContain("too long");
  });

  it("open attribute marks messages read", async () => {
    const unread: unknown[] = [];
    const onUnread = (e: Event) => unread.push((e as CustomEvent).detail);
    document.addEventListener("parrot:unread", onUnread);
    try {
      const el = await online();
      const m = msg(bob, "unseen");
      FakeWs.last().receive({ type: "message", message: m });
      await flush();
      expect(unread.at(-1)).toBe(1);
      el.setAttribute("open", "");
      await flush();
      expect(unread.at(-1)).toBe(0);
      await vi.waitFor(() =>
        expect(FakeWs.last().frames()).toContainEqual({
          type: "read",
          upTo: m.id,
        }),
      );
    } finally {
      document.removeEventListener("parrot:unread", onUnread);
    }
  });

  it("host styles do not leak in", async () => {
    const hostile = document.createElement("style");
    hostile.textContent =
      "* { color: red !important; border-radius: 0 !important }";
    document.head.append(hostile);
    try {
      const before = document.head.querySelectorAll("style, link").length;
      const el = await mount({ token: token() });
      expect(document.head.querySelectorAll("style, link")).toHaveLength(
        before,
      );
      const css = $$(el, "style")
        .map((s) => s.textContent)
        .join("\n");
      expect(css).toMatch(/--_radius:\s*var\(--parrot-radius,\s*16px\)/); // theme.css
      expect(css).toMatch(/border-radius:\s*var\(--_radius\)/);
    } finally {
      hostile.remove();
    }
  });

  it("forwards plain details that cannot corrupt the widget", async () => {
    const presence: CustomEvent[] = [];
    const onPresence = (e: Event) => presence.push(e as CustomEvent);
    document.addEventListener("parrot:presence", onPresence);
    try {
      await online();
      const detail = presence.at(-1)!.detail as unknown[];
      expect(isProxy(detail)).toBe(false);
      expect(() => structuredClone(detail)).not.toThrow();
      detail.length = 0;
      expect(h.rt!.state.users).toEqual([ana, bob]);
    } finally {
      document.removeEventListener("parrot:presence", onPresence);
    }
  });

  it('treats open as present and not "false"', async () => {
    const el = await online();
    const isOpen = async (value: string | null) => {
      if (value === null) el.removeAttribute("open");
      else el.setAttribute("open", value);
      await flush();
      // Unread stays at zero only while some element has the chat open.
      FakeWs.last().receive({ type: "message", message: msg(bob, "x") });
      await flush();
      return h.rt!.state.unread === 0;
    };
    expect(await isOpen("")).toBe(true);
    expect(await isOpen("true")).toBe(true);
    expect(await isOpen("open")).toBe(true);
    expect(await isOpen("false")).toBe(false);
    expect(await isOpen(null)).toBe(false);
  });

  it("dispatches ready to an element mounted after the chat is online", async () => {
    await online();
    const ready: CustomEvent[] = [];
    const onReady = (e: Event) => ready.push(e as CustomEvent);
    document.addEventListener("parrot:ready", onReady);
    try {
      const late = await mount();
      expect(ready).toHaveLength(1);
      expect(ready[0]!.target).toBe(late);
      expect(ready[0]!.detail).toEqual({ you: ana, users: [ana, bob] });
      expect(isProxy(ready[0]!.detail.users)).toBe(false);
    } finally {
      document.removeEventListener("parrot:ready", onReady);
    }
  });

  it("reads every token from any ancestor, with a fallback", async () => {
    const TOKENS = [
      "font",
      "font-size",
      "text",
      "text-muted",
      "surface",
      "surface-raised",
      "border",
      "accent",
      "accent-text",
      "own-bubble",
      "other-bubble",
      "radius",
      "gap",
      "shadow",
      "focus-ring",
      "danger",
    ];
    const el = await mount();
    const css = $$(el, "style")
      .map((s) => s.textContent)
      .join("\n")
      .replace(/\/\*[\s\S]*?\*\//g, "");
    // Public tokens are only read, never declared, so ancestors can set them.
    expect(css).not.toMatch(/(^|[;{\s])--parrot-[\w-]+\s*:/);
    for (const name of TOKENS)
      expect(css, name).toMatch(
        new RegExp(`--_${name}:\\s*var\\(\\s*--parrot-${name}[\\s,)]`),
      );
    // All but font and font size carry a default; those two inherit.
    for (const name of TOKENS.filter((n) => !n.startsWith("font")))
      expect(css, name).toMatch(new RegExp(`var\\(\\s*--parrot-${name}\\s*,`));
    // Component styles use only the internal variables.
    const component = css.replace(/:host\s*{[^}]*}/, "");
    expect(component).not.toContain("--parrot-");
    expect(css).not.toContain("color-scheme");
  });
});
