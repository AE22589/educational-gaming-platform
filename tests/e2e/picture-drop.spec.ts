import { expect, test } from "@playwright/test";

const base = process.env.GITHUB_ACTIONS === "true" ? "/educational-gaming-platform" : "";
const sports = `${base}/unit/english-2-b1-s01/`;

test("Picture Drop checks a dragged label and allows retry", async ({ page }) => {
  await page.goto(sports);
  await page.getByRole("button", { name: /Picture Drop/ }).click();
  const game = page.getByRole("region", { name: "Picture Drop" });
  const badminton = game.getByRole("button", { name: "badminton", exact: true });
  const matchingPicture = game.locator('[data-picture="badminton"]');
  await badminton.dragTo(game.locator('[data-picture="basketball"]'));
  await expect(game.getByRole("status")).toHaveText("Casi. Prueba con otro dibujo.");
  await expect(page.getByText("Stars 0")).toBeVisible();
  await badminton.dragTo(matchingPicture);
  await expect(matchingPicture).toBeDisabled();
  await expect(matchingPicture).toContainText("✓ badminton");
  await expect(page.getByText("Stars 1")).toBeVisible();

  await game.getByRole("button", { name: "basketball", exact: true }).press("Enter");
  await game.locator('[data-picture="basketball"]').press("Space");
  await expect(game.locator('[data-picture="basketball"]')).toBeDisabled();
});

test.describe("Picture Drop on a small touch screen", () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

  test("touch dragging and taps work without horizontal scrolling", async ({ page }) => {
    await page.goto(sports);
    await page.getByRole("button", { name: /Picture Drop/ }).tap();
    const game = page.getByRole("region", { name: "Picture Drop" });
    await expect(game).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    const tile = game.getByRole("button", { name: "badminton", exact: true });
    const target = game.locator('[data-picture="badminton"]');
    await tile.scrollIntoViewIfNeeded();
    const start = await tile.boundingBox();
    const end = await target.boundingBox();
    if (!start || !end) throw new Error("The word tile and picture should be visible");
    const client = await page.context().newCDPSession(page);
    const x = start.x + start.width / 2;
    const y = start.y + start.height / 2;
    const dx = end.x + end.width / 2 - x;
    const dy = end.y + end.height / 2 - y;
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 8; step++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: x + dx * step / 8, y: y + dy * step / 8 }],
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(target).toBeDisabled();
    const fit = await game.locator("[data-picture]").evaluateAll((cards) => cards.every((card) => {
      const label = card.lastElementChild!.getBoundingClientRect();
      const bounds = card.getBoundingClientRect();
      return label.left >= bounds.left && label.right <= bounds.right;
    }));
    expect(fit).toBe(true);
    await game.screenshot({ path: "test-results/picture-drop-mobile.png" });

    for (const word of ["baseball", "basketball", "bat"]) {
      await game.getByRole("button", { name: word, exact: true }).tap();
      await game.locator(`[data-picture="${word}"]`).tap();
    }
    await expect(page.getByText("Stars 4")).toBeVisible();
    await game.getByRole("button", { name: "Siguiente ronda" }).tap();
    await expect(game.getByText("Ronda 2 de 4 · 0 de 4 parejas")).toBeVisible();
  });
});

for (const path of [
  "english-2-b1-s00/subsection/colors",
  "science-2-b2-s01",
  "science-2-b2-s02/subsection/food-and-drinks",
  "socialscience-2-b3-s01",
]) {
  test(`Picture Drop uses illustrated vocabulary at ${path}`, async ({ page }) => {
    await page.goto(`${base}/unit/${path}/`);
    await page.getByRole("button", { name: /Picture Drop/ }).click();
    const game = page.getByRole("region", { name: "Picture Drop" });
    await expect(game.locator("img")).toHaveCount(4);
    for (const picture of await game.locator("img").all()) {
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });
}

test("Picture Drop is omitted on a topic without illustrations", async ({ page }) => {
  await page.goto(`${base}/unit/english-2-b1-s00/subsection/numbers/`);
  await expect(page.getByRole("heading", { name: "Numbers" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Picture Drop/ })).toHaveCount(0);
});
