import { expect, test } from "@playwright/test";
import { SITE } from "./support";

test.use({ viewport: { width: 1440, height: 900 } });

// A deep link lands on its section, just below the sticky nav, even though
// the sections arrive in a lazy chunk and How it works grows when it pins.
for (const id of ["design", "pieces"]) {
  test(`a deep link to #${id} lands on the section`, async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (e) => errors.push(e));
    await page.goto(`${SITE}#${id}`);
    const section = page.locator(`#${id}`);
    await expect(section).toBeAttached();
    const nav = await page
      .locator("header.nav")
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const top = () =>
      section.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const below = (t: number) => t - nav;
    await expect.poll(async () => below(await top())).toBeGreaterThan(-4);
    // Settled, not passing by luck on the way: still there a second later.
    await page.waitForTimeout(1000);
    expect(below(await top())).toBeGreaterThan(-4);
    expect(below(await top())).toBeLessThan(100);
    expect(errors).toEqual([]);
  });
}

test("a malformed hash does not throw", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.goto(`${SITE}#%E0%A4%A`);
  await expect(page.locator("#design")).toBeAttached();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
