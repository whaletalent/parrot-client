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
import { RECENT_KEY } from "../src/emoji/recent";
import { FakeWs, token, welcome } from "./fakes";

const h = vi.hoisted(() => ({ rt: null as Runtime | null }));
vi.mock("../src/runtime/runtime", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/runtime/runtime")>()),
  getRuntime: () => h.rt!,
}));

beforeAll(() => {
  customElements.define("parrot-chat", ParrotChatElement);
});

beforeEach(() => {
  FakeWs.instances = [];
  localStorage.clear();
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

async function online(attrs: Record<string, string> = {}) {
  const el = document.createElement("parrot-chat");
  el.setAttribute("token", token());
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await flush();
  FakeWs.last().open();
  FakeWs.last().receive(welcome());
  await flush();
  return el;
}

const $ = <T extends Element = HTMLElement>(el: HTMLElement, sel: string) =>
  el.shadowRoot!.querySelector<T & Element>(sel) as T | null;
const $$ = (el: HTMLElement, sel: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(sel),
];
const button = (el: HTMLElement) => $<HTMLButtonElement>(el, ".emoji-button")!;
const dialog = (el: HTMLElement) => $(el, "[role=dialog]");
const search = (el: HTMLElement) => $<HTMLInputElement>(el, ".search")!;
const input = (el: HTMLElement) => $<HTMLTextAreaElement>(el, "[part~=input]")!;
const emoji = (el: HTMLElement) => $$(el, ".em");
const focused = (el: HTMLElement) => el.shadowRoot!.activeElement;

async function open(el: HTMLElement) {
  button(el).click();
  await flush();
}

async function key(target: Element, k: string) {
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }),
  );
  await flush();
}

/** A pointer click (detail 1), unlike `.click()` (detail 0, like Enter). */
async function pointerClick(target: HTMLElement) {
  target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  await flush();
}

async function typeSearch(el: HTMLElement, q: string) {
  search(el).value = q;
  search(el).dispatchEvent(new Event("input"));
  await flush();
}

describe("emoji picker", () => {
  it("has a labelled button that opens a labelled dialog", async () => {
    const el = await online();
    const b = button(el);
    expect(b.getAttribute("aria-label")).toBe("Emoji");
    expect(b.getAttribute("aria-haspopup")).toBe("dialog");
    expect(b.getAttribute("aria-expanded")).toBe("false");
    // Left of the input: the composer's first control.
    expect(b.parentElement?.firstElementChild).toBe(b);
    expect(dialog(el)).toBeNull();

    await open(el);
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(dialog(el)!.getAttribute("aria-label")).toBe("Emoji");
    expect(b.getAttribute("aria-controls")).toBe(dialog(el)!.id);
    expect(focused(el)).toBe(search(el));
    expect(emoji(el).length).toBeGreaterThan(10);
    expect(emoji(el)[0]!.getAttribute("aria-label")).toBe("grinning");

    await open(el); // the button toggles
    expect(dialog(el)).toBeNull();
    expect(b.getAttribute("aria-expanded")).toBe("false");
  });

  it('is hidden by emoji="off", also when set later', async () => {
    const off = await online({ emoji: "off" });
    expect(button(off)).toBeNull();
    off.remove();

    const el = await online();
    await open(el);
    el.setAttribute("emoji", "off");
    await flush();
    expect(button(el)).toBeNull();
    expect(dialog(el)).toBeNull();
    el.setAttribute("emoji", "on");
    await flush();
    expect(button(el)).not.toBeNull();
  });

  it("speaks the widget's language", async () => {
    const el = await online({ lang: "pt-BR" });
    await open(el);
    expect(search(el).placeholder).toBe("Buscar emoji");
    expect($$(el, "[role=tab]")[0]!.getAttribute("aria-label")).toBe(
      "Carinhas",
    );
    expect(emoji(el)[0]!.getAttribute("aria-label")).toBe("sorrindo");
  });

  it("names emoji in Portuguese and finds English words too", async () => {
    const el = await online({ lang: "pt-BR" });
    await open(el);
    await typeSearch(el, "coracao");
    expect(emoji(el).map((b) => b.getAttribute("aria-label"))).toContain(
      "coração",
    );
    await typeSearch(el, "dog");
    expect(emoji(el).map((b) => b.getAttribute("aria-label"))).toEqual([
      "cachorro",
    ]);
  });

  it("names emoji in English and finds Portuguese words too", async () => {
    const el = await online({ lang: "en" });
    await open(el);
    await typeSearch(el, "cachorro");
    expect(emoji(el).map((b) => b.getAttribute("aria-label"))).toEqual(["dog"]);
    await typeSearch(el, "joinha");
    expect(emoji(el).map((b) => b.getAttribute("aria-label"))).toEqual([
      "thumbs",
    ]);
  });

  it("closes on Escape and gives focus back to the button", async () => {
    const el = await online();
    await open(el);
    await key(search(el), "Escape");
    expect(dialog(el)).toBeNull();
    expect(focused(el)).toBe(button(el));
  });

  it("closes on Escape from the input, leaving focus there", async () => {
    const el = await online();
    await open(el);
    input(el).focus();
    await key(input(el), "Escape");
    expect(dialog(el)).toBeNull();
    expect(focused(el)).toBe(input(el));
  });

  it("closes on a press outside, returning focus to the button", async () => {
    const el = await online();
    await open(el);
    // Inside the picker: stays open.
    emoji(el)[0]!.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await flush();
    expect(dialog(el)).not.toBeNull();

    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await flush();
    expect(dialog(el)).toBeNull();
    expect(focused(el)).toBe(button(el));
  });

  it("does not steal focus from something focusable pressed outside", async () => {
    const el = await online();
    const other = document.createElement("button");
    document.body.append(other);
    await open(el);
    other.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await flush();
    expect(dialog(el)).toBeNull();
    expect(focused(el)).not.toBe(button(el));
  });

  it("inserts a clicked emoji over the selection and goes back to the input", async () => {
    const el = await online();
    const ta = input(el);
    ta.value = "hi there";
    ta.dispatchEvent(new Event("input"));
    ta.setSelectionRange(3, 8);
    await open(el);
    const parrot = "🦜";
    await typeSearch(el, "parrot");
    await pointerClick(emoji(el)[0]!);
    expect(ta.value).toBe(`hi ${parrot}`);
    expect(focused(el)).toBe(ta);
    expect(ta.selectionStart).toBe(3 + parrot.length);
    // Open for more picks; the next one lands at the caret.
    expect(dialog(el)).not.toBeNull();
    ta.setSelectionRange(0, 0);
    await pointerClick(emoji(el)[0]!);
    expect(ta.value).toBe(`${parrot}hi ${parrot}`);
    expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual([parrot]);
  });

  it("sends what was picked", async () => {
    const el = await online();
    await open(el);
    await typeSearch(el, "pizza");
    await pointerClick(emoji(el)[0]!);
    $<HTMLButtonElement>(el, "[part~=send-button]")!.click();
    await flush();
    expect(
      FakeWs.last()
        .frames()
        .filter((f) => f.type === "message"),
    ).toMatchObject([{ text: "🍕" }]);
  });

  it("does not insert past the message limit", async () => {
    const el = await online();
    const ta = input(el);
    ta.value = "a".repeat(499);
    ta.dispatchEvent(new Event("input"));
    await open(el);
    await pointerClick(emoji(el)[0]!);
    expect(ta.value).toBe("a".repeat(499));
    expect(localStorage.getItem(RECENT_KEY)).toBeNull();
  });

  it("filters as you search, announces the count and says when nothing matches", async () => {
    const el = await online();
    await open(el);
    const live = $(el, "[role=dialog] [aria-live=polite]")!;
    expect(live.textContent).toBe("");
    await typeSearch(el, "heart green");
    expect(emoji(el).map((b) => b.textContent!.trim())).toEqual(["💚"]);
    expect(live.textContent).toBe("1 emoji");
    await typeSearch(el, "heart");
    expect(live.textContent).toBe(`${emoji(el).length} emoji`);
    await typeSearch(el, "qqqzzz");
    expect(emoji(el)).toHaveLength(0);
    expect(live.textContent).toBe("No emoji found");
    expect($(el, ".none")!.textContent!.trim()).toBe("No emoji found");
  });

  it("Enter in the search takes the first result without sending", async () => {
    const el = await online();
    await open(el);
    await typeSearch(el, "pizza");
    await key(search(el), "Enter");
    expect(input(el).value).toBe("🍕");
    expect(focused(el)).toBe(search(el));
    expect(
      FakeWs.last()
        .frames()
        .filter((f) => f.type === "message"),
    ).toHaveLength(0);
  });

  it("moves through the grid with a roving tabindex", async () => {
    const el = await online();
    await open(el);
    const tabStops = () => emoji(el).filter((b) => b.tabIndex === 0);
    expect(tabStops()).toEqual([emoji(el)[0]]);

    await key(search(el), "ArrowDown");
    expect(focused(el)).toBe(emoji(el)[0]);
    await key(emoji(el)[0]!, "ArrowRight");
    expect(focused(el)).toBe(emoji(el)[1]);
    expect(tabStops()).toEqual([emoji(el)[1]]);
    await key(emoji(el)[1]!, "End");
    expect(focused(el)).toBe(emoji(el).at(-1));
    await key(emoji(el).at(-1)!, "ArrowRight"); // stays at the end
    expect(focused(el)).toBe(emoji(el).at(-1));
    await key(emoji(el).at(-1)!, "Home");
    expect(focused(el)).toBe(emoji(el)[0]);
    await key(emoji(el)[0]!, "ArrowDown"); // 8 columns without layout
    expect(focused(el)).toBe(emoji(el)[8]);
    await key(emoji(el)[8]!, "ArrowUp");
    await key(emoji(el)[0]!, "ArrowUp"); // first row: back to the search
    expect(focused(el)).toBe(search(el));
  });

  it("Enter or Space on an emoji inserts it and keeps focus in the grid", async () => {
    const el = await online();
    await open(el);
    await key(search(el), "ArrowDown");
    const first = emoji(el)[0]!;
    first.click(); // what a browser does for Enter or Space: detail 0
    await flush();
    expect(input(el).value).toBe("😀");
    expect(focused(el)).toBe(first);
    expect(dialog(el)).not.toBeNull();
  });

  it("switches categories with the tabs and arrow keys", async () => {
    const el = await online();
    await open(el);
    const tabs = () => $$(el, "[role=tab]");
    expect(tabs().map((t) => t.getAttribute("aria-selected"))).toEqual([
      "true",
      ...Array(6).fill("false"),
    ]);
    const grid = $(el, "[role=tabpanel]")!;
    expect(grid.getAttribute("aria-label")).toBe("Smileys");
    tabs()[0]!.focus();
    await key(tabs()[0]!, "ArrowRight");
    expect(tabs()[1]!.getAttribute("aria-selected")).toBe("true");
    expect(focused(el)).toBe(tabs()[1]);
    expect(grid.getAttribute("aria-label")).toBe("People");
    expect(emoji(el)[0]!.textContent!.trim()).toBe("👋");
    await key(tabs()[1]!, "End");
    expect(grid.getAttribute("aria-label")).toBe("Symbols");
    await key(tabs().at(-1)!, "ArrowRight"); // wraps
    expect(grid.getAttribute("aria-label")).toBe("Smileys");
    tabs()[2]!.click();
    await flush();
    expect(grid.getAttribute("aria-label")).toBe("Animals and nature");
  });

  it("starts on Recent when there is one, ignoring unknown entries", async () => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(["🦜", "nope", "🍕"]));
    const el = await online();
    await open(el);
    const first = $$(el, "[role=tab]")[0]!;
    expect(first.getAttribute("aria-label")).toBe("Recent");
    expect(first.getAttribute("aria-selected")).toBe("true");
    expect(emoji(el).map((b) => b.textContent!.trim())).toEqual(["🦜", "🍕"]);
  });

  it("keeps working when localStorage throws", async () => {
    const get = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("SecurityError");
      });
    const set = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    try {
      const el = await online();
      await open(el);
      await pointerClick(emoji(el)[0]!);
      expect(input(el).value).toBe("😀");
    } finally {
      get.mockRestore();
      set.mockRestore();
    }
  });
});
