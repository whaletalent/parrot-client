import { expect, test } from "@playwright/test";
import { SITE } from "./support";

test("picks an emoji in the playground and sends it", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.goto(SITE);
  await page.locator("#design").scrollIntoViewIfNeeded();
  const chat = page.locator("#design parrot-chat");
  await expect(chat).toHaveAttribute("token", /^ey/);
  await expect(chat.locator("[part=banner]")).toHaveCount(0);

  const stamp = `emoji-${Date.now()}`;
  const input = chat.locator("[part=input]");
  await input.fill(`${stamp} `);

  const button = chat.getByRole("button", { name: "Emoji", exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const picker = chat.getByRole("dialog", { name: "Emoji" });
  await picker.getByRole("textbox", { name: "Search emoji" }).fill("parrot");
  await expect(picker.locator('[aria-live="polite"]')).toHaveText("1 emoji");
  await picker.getByRole("button", { name: "parrot" }).click();

  // Inserted at the caret, focus back in the input, picker still open.
  await expect(input).toHaveValue(`${stamp} 🦜`);
  await expect(input).toBeFocused();
  await expect(picker).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);

  await input.press("Enter");
  const mine = chat.locator("[part~=message-own] [part=text]", {
    hasText: stamp,
  });
  await expect(mine).toHaveText(`${stamp} 🦜`);
  expect(errors).toEqual([]);
});
