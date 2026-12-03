import { expect, test } from "@playwright/test";
import { newRoom, openHost, send, SITE } from "./support";

test("two browsers chat in the playground", async ({ browser }) => {
  const room = newRoom();
  const ana = await openHost(browser, room, "Ana");
  const bia = await openHost(browser, room, "Bia");

  await send(ana, "hello from Ana");
  const biaLast = bia.locator("parrot-chat [part~=message]").last();
  await expect(biaLast.locator("[part=text]")).toHaveText("hello from Ana");
  await expect(biaLast.locator("[part=author]")).toHaveText("Ana");

  await send(bia, "hi Ana, Bia here");
  const anaMessages = ana.locator("parrot-chat [part~=message]");
  await expect(anaMessages).toHaveCount(2);
  await expect(anaMessages.nth(0)).toHaveAttribute("part", /message-own/);
  await expect(anaMessages.nth(1).locator("[part=text]")).toHaveText(
    "hi Ana, Bia here",
  );
  await expect(anaMessages.nth(1)).not.toHaveAttribute("part", /message-own/);
});

test("the site playground loads the widget with a demo token", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.goto(SITE);
  // The playground loads its widget as the section comes near.
  await page.locator("#design").scrollIntoViewIfNeeded();
  const chat = page.locator("#design parrot-chat");
  await expect(chat).toHaveAttribute("token", /^ey/);
  // Online: the composer is enabled once text is typed, and the visitor is present.
  await expect(page.locator("#design [part=presence-item]")).not.toHaveCount(0);
  await expect(chat.locator("[part=banner]")).toHaveCount(0);
  await chat.locator("[part=input]").fill("smoke");
  await expect(chat.locator("[part=send-button]")).toBeEnabled();
  await expect(page.getByText("Parrot is unreachable")).toHaveCount(0);
  expect(errors).toEqual([]);
});
