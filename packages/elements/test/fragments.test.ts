import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { nextTick } from "vue";
import { createRuntime, type Runtime } from "../src/runtime/runtime";
import { ParrotChatElement } from "../src/elements/parrot-chat";
import { ParrotPresenceElement } from "../src/elements/parrot-presence";
import { ParrotUnreadBadgeElement } from "../src/elements/parrot-unread-badge";
import { bob, FakeWs, msg, token, welcome } from "./fakes";

const h = vi.hoisted(() => ({ rt: null as Runtime | null }));
vi.mock("../src/runtime/runtime", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/runtime/runtime")>()),
  getRuntime: () => h.rt!,
}));

beforeAll(() => {
  customElements.define("parrot-chat", ParrotChatElement);
  customElements.define("parrot-unread-badge", ParrotUnreadBadgeElement);
  customElements.define("parrot-presence", ParrotPresenceElement);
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

async function flush() {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }
}

async function mount(
  tag: string,
  attrs: Record<string, string> = {},
): Promise<HTMLElement> {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await flush();
  return el;
}

async function goOnline(unread = 0) {
  FakeWs.last().open();
  FakeWs.last().receive(welcome([], unread));
  await flush();
}

const $ = (el: HTMLElement, sel: string) => el.shadowRoot!.querySelector(sel);
const $$ = (el: HTMLElement, sel: string) => [
  ...el.shadowRoot!.querySelectorAll(sel),
];

describe("<parrot-unread-badge>", () => {
  it("badge follows unread and hides at zero", async () => {
    const el = await mount("parrot-unread-badge", { token: token() });
    await goOnline();
    const badge = () => $(el, "[part~=badge]") as HTMLElement;
    expect(badge().hidden).toBe(true);

    FakeWs.last().receive({ type: "message", message: msg(bob, "hi") });
    await flush();
    expect(badge().hidden).toBe(false);
    expect(badge().textContent!.trim()).toBe("1");
    expect(badge().getAttribute("aria-label")).toBe("1 unread messages");

    el.setAttribute("lang", "pt-BR");
    await flush();
    expect(badge().getAttribute("aria-label")).toBe("1 mensagens não lidas");
  });

  it("badge caps at max", async () => {
    const el = await mount("parrot-unread-badge", { token: token(), max: "9" });
    FakeWs.last().open();
    FakeWs.last().receive(welcome([], 12));
    await flush();
    const badge = $(el, "[part~=badge]") as HTMLElement;
    expect(badge.textContent!.trim()).toBe("9+");
    expect(badge.getAttribute("aria-label")).toBe("12 unread messages");
  });

  it("badge defaults to a cap of 99", async () => {
    const el = await mount("parrot-unread-badge", { token: token() });
    FakeWs.last().open();
    FakeWs.last().receive(welcome([], 150));
    await flush();
    expect($(el, "[part~=badge]")!.textContent!.trim()).toBe("99+");
  });
});

describe("<parrot-presence>", () => {
  it("presence lists users", async () => {
    const el = await mount("parrot-presence", { token: token() });
    await goOnline();
    const items = $$(el, "[part~=presence-item]");
    expect(items).toHaveLength(2);
    expect(items[0]!.textContent).toContain("Ana");
    expect(items[1]!.textContent).toContain("Bob");
    const dot = items[1]!.querySelector(".dot") as HTMLElement;
    expect(dot.style.background).toMatch(/#3366ff|rgb\(51, 102, 255\)/);
    expect((items[1] as HTMLElement).style.background).toBe("");
    // The initials are drawn by CSS and kept out of the accessibility tree,
    // so each person is announced once, by nick.
    for (const item of items)
      expect(item.querySelector(".dot")!.getAttribute("aria-hidden")).toBe(
        "true",
      );
  });

  it("presence switches to avatars layout and follows leaves", async () => {
    const el = await mount("parrot-presence", {
      token: token(),
      layout: "avatars",
    });
    await goOnline();
    expect($(el, ".presence")!.classList.contains("avatars")).toBe(true);
    const first = $$(el, "[part~=presence-item]")[0]!;
    // Initials on screen, the nick for assistive tech: read once, as "Ana".
    const shown = first.querySelector(".initials")!;
    expect(shown.textContent).toBe("AN");
    expect(shown.getAttribute("aria-hidden")).toBe("true");
    expect(first.querySelector(".visually-hidden")!.textContent).toBe("Ana");
    FakeWs.last().receive({ type: "left", userId: "u2" });
    await flush();
    expect($$(el, "[part~=presence-item]")).toHaveLength(1);
  });
});

describe("fragments", () => {
  it("a lone badge forwards unread and status on itself", async () => {
    const el = document.createElement("parrot-unread-badge");
    const seen: string[] = [];
    for (const n of ["unread", "status"])
      el.addEventListener(`parrot:${n}`, () => seen.push(n));
    el.setAttribute("token", token({ exp: Math.floor(Date.now() / 1000) + 1 }));
    document.body.append(el);
    await flush();
    await goOnline();
    FakeWs.last().receive({ type: "message", message: msg(bob, "hi") });
    await flush();
    expect(seen).toContain("status");
    expect(seen).toContain("unread");
  });

  it("only the chat forwards token-expiring", async () => {
    const t = token();
    const chat = await mount("parrot-chat", { token: t });
    const badge = await mount("parrot-unread-badge", { token: t });
    const chatSeen: unknown[] = [];
    const badgeSeen: unknown[] = [];
    chat.addEventListener("parrot:token-expiring", (e) => chatSeen.push(e));
    badge.addEventListener("parrot:token-expiring", (e) => badgeSeen.push(e));
    await goOnline();
    FakeWs.last().onclose?.({ code: 4002 });
    await flush();
    expect(chatSeen).toHaveLength(1);
    expect(badgeSeen).toHaveLength(0);
  });

  it("fragments share one connection", async () => {
    const t = token();
    await mount("parrot-chat", { token: t });
    await mount("parrot-unread-badge", { token: t });
    await mount("parrot-presence");
    expect(FakeWs.instances).toHaveLength(1);
  });

  it("a fragment mounted after the connection is online gets its own ready", async () => {
    await mount("parrot-chat", { token: token() });
    await goOnline();
    const seen: string[] = [];
    const el = document.createElement("parrot-presence");
    el.addEventListener("parrot:ready", () => seen.push("ready"));
    document.body.append(el);
    await flush();
    expect(seen).toEqual(["ready"]);
  });
});
