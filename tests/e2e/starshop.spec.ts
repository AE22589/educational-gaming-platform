import { expect, test } from "@playwright/test";

test("opens Star Shop from the homepage and saves purchased curtains", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: /Primaria 2/ }).click();
  await expect(page.getByRole("link", { name: /Visitar tienda/ })).toHaveAttribute("href", /\/shop\/?$/);
  await page.getByRole("link", { name: "Abrir Star Shop" }).click();
  await expect(page).toHaveURL(/\/starshop\/?$/);

  await page.getByRole("button", { name: "Curtains", exact: true }).click();
  const curtains = page.getByRole("article").filter({ hasText: "Rose Curtains" });
  const room = page.getByRole("group", { name: "Room preview" });
  const category = page.getByRole("button", { name: "Curtains", exact: true });
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const [categoryBox, roomBox, itemBox] = await Promise.all([
      category.boundingBox(), room.boundingBox(), curtains.boundingBox(),
    ]);
    expect(categoryBox!.y + categoryBox!.height).toBeLessThan(roomBox!.y);
    expect(roomBox!.y + roomBox!.height).toBeLessThan(itemBox!.y);
    for (const name of ["Food", "Happiness", "Cleanliness"]) {
      await expect(page.getByRole("meter", { name })).toBeVisible();
    }
  }
  await curtains.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(page.getByText("Previewing Rose Curtains")).toBeVisible();
  await curtains.getByRole("button", { name: "Buy", exact: true }).click();
  await expect(curtains.getByRole("button", { name: "In Room" })).toBeDisabled();

  await page.reload();
  await page.getByRole("button", { name: "My Collection", exact: true }).click();
  await expect(curtains.getByRole("heading", { name: "Rose Curtains" })).toBeVisible();
  for (const name of ["Food", "Happiness", "Cleanliness"]) {
    await expect(page.getByRole("meter", { name })).toBeVisible();
  }
  await expect(page.getByLabel("88 stars", { exact: true })).toBeVisible();
});

test("shows 16 products in Food, Toys, Cleaning and each Clothes category", async ({ page }) => {
  const base = process.env.GITHUB_ACTIONS === "true" ? "/educational-gaming-platform" : "";
  await page.goto(`${base}/starshop/`);
  await page.getByRole("button", { name: "Food", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(16);
  await expect(page.getByRole("heading", { name: "Paella", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tortilla de Patatas" })).toBeVisible();

  await page.getByRole("button", { name: "Toys", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(16);
  const robot = page.getByRole("article").filter({ hasText: "Toy Robot" });
  await robot.getByRole("button", { name: "Buy" }).click();
  await expect(robot.getByRole("button", { name: "Play", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Cleaning", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(16);
  await expect(page.getByRole("heading", { name: "Wide-Tooth Comb" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Shampoo", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Conditioner", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Give a Shower/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Give a Bath/ })).toBeVisible();
  const comb = page.getByRole("article").filter({ hasText: "Wide-Tooth Comb" });
  await comb.getByRole("button", { name: "Buy" }).click();
  await expect(page.getByLabel("64 stars", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Clothes", exact: true }).click();
  for (const [tab, item] of [
    ["Tops", "Sky Blue Polo"],
    ["Bottoms", "Coral Pleated Skirt"],
    ["Dress-Up", "Flamenco Dress"],
    ["Accessories", "Star Hair Clip"],
  ] as const) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await expect(page.getByRole("article")).toHaveCount(16);
    await expect(page.getByRole("heading", { name: item, exact: true })).toBeVisible();
  }
});

test("spending stars leaves the Adventure Map at its earned level", async ({ page }) => {
  const base = process.env.GITHUB_ACTIONS === "true" ? "/educational-gaming-platform" : "";
  await page.goto(`${base}/starshop/`);
  await expect(page.getByLabel("100 stars", { exact: true })).toBeVisible();

  await page.evaluate(() => {
    const key = "tier-abenteuer.profile.v1";
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    const timestamp = new Date().toISOString();
    snapshot.rewardLedger = Array.from({ length: 200 }, (_, index) => ({
      key: `test-question-${index}`, runId: "test-run", kind: "practice-question", amount: 1, timestamp,
    }));
    snapshot.processedRewardKeys = snapshot.rewardLedger.map((reward: { key: string }) => reward.key);
    localStorage.setItem(key, JSON.stringify(snapshot));
  });

  await page.goto(`${base}/adventuremap/`);
  await expect(page.getByRole("heading", { name: "Nivel 2" })).toBeVisible();
  await page.goto(`${base}/starshop/`);
  await page.getByRole("button", { name: "Food", exact: true }).click();
  const apple = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Apple", exact: true }) });
  await expect(apple.locator(".shop-item-price")).toHaveText("⭐ 10");
  await expect(page.getByText(/\+\d+%/)).toHaveCount(0);
  await apple.getByRole("button", { name: "Buy" }).click();
  await expect(page.getByLabel("90 stars", { exact: true })).toBeVisible();
  await page.goto(`${base}/adventuremap/`);
  await expect(page.getByRole("heading", { name: "Nivel 2" })).toBeVisible();
  await expect(page.getByText("200 estrellas ganadas")).toBeVisible();
});
