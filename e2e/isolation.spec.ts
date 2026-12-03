import { expect, test, type Page } from "@playwright/test";
import { newRoom, openHost, REACT_HOST, send, signToken } from "./support";

/** The light-scheme default of --parrot-accent (#117f4c, Parrot green in its text-bearing shade). */
const DEFAULT_ACCENT = "rgb(17, 127, 76)";

/** Computed styles that a leaking `all: unset` would wipe; sizes are left out (rem follows the host). */
const SHADOW_PROPS = [
  "background-color",
  "border-top-style",
  "cursor",
  "display",
  "resize",
  "white-space",
] as const;

async function shadowStyles(page: Page) {
  return page.locator("parrot-chat").evaluate((el, props) => {
    const root = el.shadowRoot!;
    const pick = (sel: string) => {
      const cs = getComputedStyle(root.querySelector(sel)!);
      return Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)]));
    };
    return {
      composer: pick("[part=composer]"),
      input: pick("[part=input]"),
      send: pick("[part=send-button]"),
      powered: pick("[part=powered-by]"),
    };
  }, SHADOW_PROPS);
}

test("host css does not leak in", async ({ browser }) => {
  const room = newRoom();
  const plain = await openHost(browser, room, "Plain");
  const page = await openHost(browser, room, "Ana", {
    page: "hostile-host.html",
  });
  // Sanity: the hostile sheet really hit the host's own button.
  await expect(page.locator("#host-button")).toHaveCSS("cursor", "auto");

  // Shadow styles survive: the widget's parts compute exactly as they do on
  // a plain host page.
  expect(await shadowStyles(page)).toEqual(await shadowStyles(plain));
  // ...and they are the real defaults: with no --parrot-accent set, the send
  // button has the default accent fill (guards light-dark() in the bundle).
  for (const p of [plain, page])
    await expect(p.locator("parrot-chat [part=send-button]")).toHaveCSS(
      "background-color",
      DEFAULT_ACCENT,
    );

  const chat = page.locator("parrot-chat");
  const input = chat.locator("[part=input]");
  const box = await input.boundingBox();
  expect(box?.width).toBeGreaterThan(100);
  expect(box?.height).toBeGreaterThan(20);

  await send(page, "still works");
  await expect(chat.locator("[part~=message] [part=text]")).toHaveText([
    "still works",
  ]);
  await expect(input).toHaveValue("");
  await expect(
    plain.locator("parrot-chat [part~=message] [part=text]"),
  ).toHaveText(["still works"]);
});

test("widget css does not leak out", async ({ browser }) => {
  const page = await openHost(browser, newRoom(), "Ana");
  // The host's own <button> keeps its UA look: the widget's `button` rule
  // (pointer cursor, no border) stays inside the shadow root.
  const hostButton = page.locator("#host-button");
  await expect(hostButton).toHaveCSS("cursor", "default");
  await expect(hostButton).not.toHaveCSS("border-top-style", "none");
});

test("react host receives parrot:message events", async ({ browser }) => {
  const room = newRoom();
  const ctx = await browser.newContext();
  const react = await ctx.newPage();
  await react.goto(`${REACT_HOST}/?token=${signToken(room, "React")}`);
  await expect(react.locator("html")).toHaveAttribute(
    "data-parrot-status",
    "online",
  );

  const other = await openHost(browser, room, "Bia");
  await send(other, "hello React");
  await expect(react.getByTestId("react-events")).toContainText(
    "Bia: hello React",
  );

  await send(react, "hello Bia");
  await expect(react.getByTestId("react-events").locator("li")).toHaveText([
    "Bia: hello React",
    "React: hello Bia",
  ]);
  await expect(
    other.locator("parrot-chat [part~=message] [part=text]").last(),
  ).toHaveText("hello Bia");
});
