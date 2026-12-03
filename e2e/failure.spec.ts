import { expect, test } from "@playwright/test";
import { FIXTURES, newRoom, signToken, SITE } from "./support";

test("server down shows the banner and the host page stays usable", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  // The bundle loads, but every WebSocket to the room server is refused.
  await page.routeWebSocket(/\/ws(\?|$)/, (ws) => ws.close());
  const token = signToken(newRoom(), "Ana");
  await page.goto(`${FIXTURES}/host.html?token=${token}`);

  const banner = page.locator("parrot-chat [part=banner]");
  await expect(banner).toHaveText("Chat unavailable right now.");
  await expect(page.locator("parrot-chat [part=send-button]")).toBeDisabled();

  await page.locator("#host-button").click();
  await page.locator("#host-button").click();
  await expect(page.locator("#host-clicks")).toHaveText("2");
  expect(errors).toEqual([]);
});

test("an unreachable bundle leaves the site usable", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.route(/\/v1\/parrot\.js$/, (route) => route.abort());
  await page.goto(SITE);
  // The playground loads its widget as the section comes near.
  await page.locator("#design").scrollIntoViewIfNeeded();

  await expect(page.getByText("Parrot is unreachable")).toBeVisible();
  // The rest of the page still works: the Mode control toggles.
  const dark = page
    .getByRole("group", { name: "Mode" })
    .getByRole("button", { name: "Dark" });
  await dark.click();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});
