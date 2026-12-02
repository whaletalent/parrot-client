import { expect, test } from "@playwright/test";
import { newRoom, openHost, send } from "./support";

test("badge counts while the chat is closed and clears when opened", async ({
  browser,
}) => {
  const room = newRoom();
  const reader = await openHost(browser, room, "Reader", { open: false });
  const writer = await openHost(browser, room, "Writer");
  const badge = reader.locator("parrot-unread-badge [part=badge]");
  await expect(badge).toBeHidden();

  await send(writer, "one");
  await expect(badge).toHaveText("1");
  await send(writer, "two");
  await expect(badge).toHaveText("2");
  await expect(badge).toBeVisible();
  // Default theme: accent fill and accent text (light-dark() survives the build).
  await expect(badge).toHaveCSS("background-color", "rgb(37, 99, 235)");
  await expect(badge).toHaveCSS("color", "rgb(255, 255, 255)");

  await reader
    .locator("parrot-chat")
    .evaluate((el) => el.setAttribute("open", ""));
  await expect(badge).toBeHidden();

  // Read state sticks: closing again does not bring the old count back.
  await reader
    .locator("parrot-chat")
    .evaluate((el) => el.removeAttribute("open"));
  await send(writer, "three");
  await expect(badge).toHaveText("1");
});

test("presence shows both users and drops one on close", async ({
  browser,
}) => {
  const room = newRoom();
  const ana = await openHost(browser, room, "Ana");
  const bia = await openHost(browser, room, "Bia");
  // Presence order is not part of the contract, so compare sorted nicks.
  const nicks = (page: typeof ana) => () =>
    page
      .locator("parrot-presence [part=presence-item]")
      .evaluateAll((els) =>
        els.map((el) => (el as HTMLElement).innerText.trim()).sort(),
      );

  await expect.poll(nicks(ana)).toEqual(["Ana", "Bia"]);
  await expect.poll(nicks(bia)).toEqual(["Ana", "Bia"]);

  await bia.context().close();
  await expect.poll(nicks(ana)).toEqual(["Ana"]);
});
