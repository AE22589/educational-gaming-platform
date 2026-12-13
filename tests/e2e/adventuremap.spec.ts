import { expect, test } from "@playwright/test";

const basePath = process.env.GITHUB_ACTIONS === "true" ? "/educational-gaming-platform" : "";

test("shows the current section at every ten-level boundary and caps progress at 70", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${basePath}/myfriend/`);
  await page.getByRole("button", { name: "Elegir a El Gatito" }).click();
  await page.getByLabel("Elige un nombre para tu amigo").fill("Luna");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page.getByRole("heading", { name: "Luna", exact: true })).toBeVisible();

  const mapPath = `${basePath}/adventuremap/`;
  const checkpoints = page.getByRole("list", { name: "Niveles de la sección" }).getByRole("listitem");
  const background = page.getByRole("region", { name: /.+/ }).locator("img[src*='/adventuremap/']");
  const themes = ["forest", "ocean", "garden", "cave", "dino", "castle", "space"];
  const next = page.locator('[aria-current="step"]');

  for (const [stars, section, first, last, expectedMilestones] of [
    [30, 1, 1, 10, 0],
    [32, 1, 1, 10, 0],
    [33, 1, 1, 10, 1],
    [65, 1, 1, 10, 1],
    [66, 1, 1, 10, 2],
    [99, 1, 1, 10, 2],
    [100, 1, 1, 10, 0],
    [250, 1, 1, 10],
    [750, 1, 1, 10],
    [999, 1, 1, 10],
    [1000, 2, 11, 20],
    [2000, 3, 21, 30],
    [3000, 4, 31, 40],
    [4000, 5, 41, 50],
    [5000, 6, 51, 60],
    [6000, 7, 61, 70],
    [6999, 7, 61, 70],
    [7000, 7, 61, 70],
    [7237, 7, 61, 70],
  ] as const) {
    await page.evaluate((amount) => {
      const storageKey = "tier-abenteuer.profile.v1";
      const snapshot = JSON.parse(localStorage.getItem(storageKey)!);
      const key = "test-adventure-stars";
      snapshot.rewardLedger = [{
        key, runId: "test-run", kind: "practice-question", amount, timestamp: new Date().toISOString(),
      }];
      snapshot.processedRewardKeys = [key];
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    }, stars);
    await page.goto(mapPath);

    await expect(page.getByText(`${stars} estrellas ganadas`)).toBeVisible();
    await expect(page.getByText(`Sección ${section} de 7`)).toBeVisible();
    await expect(page.getByText(`Niveles ${first} a ${last}`)).toBeVisible();
    await expect(background).toHaveAttribute("src", `${basePath}/adventuremap/github-level-map.webp`);
    await expect.poll(() => background.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(checkpoints).toHaveCount(10);
    await expect(checkpoints.first()).toContainText(`Nivel ${first},`);
    await expect(checkpoints.last()).toContainText(`Nivel ${last},`);

    const level = Math.min(70, Math.floor(stars / 100));
    const activeStep = checkpoints.nth(Math.min(70, level + 1) - first);
    const friend = activeStep.getByRole("img", { name: "Luna" });
    if (expectedMilestones !== undefined) {
      const meter = activeStep.getByRole("img", { name: `${expectedMilestones} de 3 estrellas` });
      await expect(meter.locator("[data-filled]")).toHaveCount(3);
      await expect(meter.locator('[data-filled="true"]')).toHaveCount(expectedMilestones);
    }
    await expect(checkpoints.getByRole("img", { name: "3 de 3 estrellas" })).toHaveCount(Math.max(0, level - first + 1));
    await expect(friend).toHaveAttribute("src", `${basePath}/myfriend/kitten-room.webp`);
    await expect.poll(() => friend.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("img", { name: "Luna" })).toHaveCount(1);
    await expect(page.getByRole("heading", { name: `Nivel ${level}`, exact: true })).toBeVisible();
    if (level < 70) {
      await expect(next).toContainText(`Nivel ${level + 1}, siguiente`);
      await expect(page.getByLabel(`Progreso al nivel ${level + 1}`, { exact: true })).toHaveAttribute("value", String(stars % 100));
      await expect(page.getByText(`Te faltan ${100 - stars % 100} estrellas`)).toBeVisible();
    } else {
      await expect(next).toHaveCount(0);
      await expect(page.getByLabel("Aventura completada")).toHaveAttribute("value", "100");
      await expect(checkpoints.filter({ hasText: ", completado" })).toHaveCount(10);
    }

    if (stars > 0 && stars % 1000 === 0 && stars < 7000) {
      await page.screenshot({ path: test.info().outputPath(`adventure-${themes[section - 1]}.png`) });
    }
    if (stars === 66) {
      await page.screenshot({ fullPage: true, path: test.info().outputPath("adventure-star-milestones.png") });
    }
    if (stars === 750) {
      await page.setViewportSize({ width: 360, height: 800 });
      await expect(friend).toBeInViewport({ ratio: 0.9 });
      await expect(checkpoints.first()).not.toBeInViewport();
      await page.screenshot({ fullPage: true, path: test.info().outputPath("adventure-mobile-progress.png") });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    if (stars === 30) {
      const boardHeight = await page.getByRole("region", { name: "Bosque Encantado" }).evaluate((board) => board.getBoundingClientRect().height);
      expect(boardHeight).toBeGreaterThanOrEqual(515);
      expect(boardHeight).toBeLessThanOrEqual(540);
      const row = await checkpoints.evaluateAll((items) => items.map((item) => {
        const { x, y } = item.getBoundingClientRect();
        return { x, y };
      }));
      expect(row.map(({ x }) => x)).toEqual(row.map(({ x }) => x).sort((a, b) => a - b));
      expect(new Set(row.map(({ y }) => y)).size).toBe(1);
      await expect(page.getByRole("button", { name: /see the big map/i })).toHaveCount(0);
      await page.screenshot({ fullPage: true, path: test.info().outputPath("adventure-desktop.png") });
      await page.setViewportSize({ width: 360, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await page.screenshot({ fullPage: true, path: test.info().outputPath("adventure-mobile.png") });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
  }
});
