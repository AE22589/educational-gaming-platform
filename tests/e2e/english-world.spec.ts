import data from "../../src/features/curriculum/curriculum.generated.json" with { type: "json" };
import { expect, test } from "@playwright/test";

test("English World has two rows of five desktop cards and links illustrated units", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/englishworld/");
  const cards = page.locator(".english-unit-grid article");
  await expect(cards).toHaveCount(10);
  await expect(page.getByText("Let's Learn the Basics!")).toBeVisible();
  const rowSizes = await cards.evaluateAll((items) => {
    const rows = new Map<number, number>();
    for (const item of items) {
      const top = item.getBoundingClientRect().top;
      rows.set(top, (rows.get(top) ?? 0) + 1);
    }
    return Array.from(rows.values());
  });
  expect(rowSizes).toEqual([5, 5]);
  const bounds = await cards.evaluateAll((items) => items.map((item) => {
    const { left, right, width, height } = item.getBoundingClientRect();
    return { left, right, width, height };
  }));
  expect(bounds[0]!.left).toBeCloseTo(bounds[5]!.left, 1);
  for (const card of bounds) {
    expect(card.width).toBeCloseTo(bounds[0]!.width, 1);
    expect(card.height).toBeCloseTo(bounds[0]!.height, 1);
  }

  await page.screenshot({ path: "test-results/english-world-desktop.png", fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/english-world-mobile.png", fullPage: true });
  const animals = cards.filter({ hasText: "Amazing Animal World!" });
  await expect(animals.getByRole("link")).toHaveAttribute("href", /\/unit\/english-2-b1-s03\/$/);
});

test("Sports sorting covers 16 workbook terms plus gymnastics", async ({ page }) => {
  await page.goto("/englishworld/sports/");
  await page.getByRole("button", { name: /Play, Go, Do, Wear/ }).click();
  const play = page.locator("#unit-game");
  const go = new Set(["swimming", "cycling", "skateboarding"]);
  const wear = new Set(["helmet", "gloves", "knee pads", "elbow pads"]);
  const sports = data.units.find(({ id }) => id === "english-2-b1-s01")!;
  const expectedGroups = [...sports.vocabulary.map(({ word }) =>
    go.has(word.toLowerCase()) ? "Go" : wear.has(word.toLowerCase()) ? "Wear" : "Play"), "Do"];
  for (const [round, group] of expectedGroups.entries()) {
    await expect(play.getByText(`Ronda ${round + 1} de 17`)).toBeVisible();
    await play.getByRole("button", { name: group, exact: true }).click();
    await play.getByRole("button", { name: "Next →" }).click();
  }
  await expect(play.getByText("Juego completado")).toBeVisible();
  await expect(page.getByRole("img", { name: /Best score: 17 of 17/ })).toBeVisible();
});

test("Seasons opens eight eligible games and uses its own workbook vocabulary", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/englishworld/seasons/");
  const menu = page.getByRole("region", { name: "Juegos de inglés" });
  const vocabularyTab = page.getByRole("tab", { name: "Vocabulario" });
  const grammarTab = page.getByRole("tab", { name: "Gramática" });
  await expect(vocabularyTab).toHaveAttribute("aria-selected", "true");
  await expect(menu.getByRole("button")).toHaveCount(7);
  await expect(menu.getByRole("button", { name: "Picture Match" })).toBeVisible();
  await page.screenshot({ path: "test-results/seasons-mobile.png", fullPage: true });

  const play = page.locator("#unit-game");
  await expect(menu.getByRole("button", { name: "Build a Phrase" })).toHaveCount(0);
  await vocabularyTab.focus();
  await vocabularyTab.press("ArrowRight");
  await expect(grammarTab).toBeFocused();
  await expect(grammarTab).toHaveAttribute("aria-selected", "true");
  await expect(menu.getByRole("button")).toHaveCount(1);
  await menu.getByRole("button", { name: "Build a Phrase" }).click();
  await expect(play.getByRole("heading", { name: "Build a Phrase" })).toBeVisible();
  await expect(play.getByText("Ronda 1 de 22")).toBeVisible();
  await vocabularyTab.click();
  await expect(play).toBeHidden();
  for (const name of [
    "Mystery Word", "See It, Hear It, Spell It",
    "Letter Scramble", "Word Hunt", "Look & Find", "Weather, Season or Activity?",
  ]) {
    await menu.getByRole("button", { name: new RegExp(name.replace("?", "\\?")) }).click();
    await expect(play.getByRole("heading", { name })).toBeVisible();
    await expect(play.getByText(name === "Word Hunt" ? "Ronda 1 de 6" : "Ronda 1 de 22")).toBeVisible();
  }
  const first = data.units.find(({ id }) => id === "english-2-b1-s02")!.vocabulary[0]!;
  await expect(play.getByText(first.word.toLowerCase(), { exact: true })).toBeVisible();
  const group = ["spring", "summer", "autumn", "winter"].includes(first.word.toLowerCase())
    ? "Season" : first.word.includes(" ") ? "Activity" : "Weather";
  await play.getByRole("button", { name: group, exact: true }).click();
  await expect(play.getByText("¡Muy bien!")).toBeVisible();

  await menu.getByRole("button", { name: /Look & Find/ }).click();
  await expect(play.getByText(first.translation, { exact: true })).toBeVisible();
  const missing = (first.word.match(/[aeiou]/g) ?? first.word.match(/[a-z]/g) ?? []).slice(0, 2).join("");
  await play.getByRole("textbox", { name: "Letras que faltan" }).fill(missing);
  await play.getByRole("button", { name: "Check" }).click();
  await play.getByRole("button", { name: first.translation, exact: true }).click();
  await expect(play.getByText("¡Lo encontraste!")).toBeVisible();
});

test("Seasons Word Hunt finishes the final two-word board", async ({ page }) => {
  await page.goto("/englishworld/seasons/");
  await page.getByRole("button", { name: /Word Hunt/ }).click();
  const play = page.locator("#unit-game");
  const cells = play.getByRole("group", { name: "Cuadrícula de letras" }).getByRole("button");
  for (let round = 0; round < 6; round++) {
    const targets = await play.getByRole("listitem").allTextContents();
    expect(targets).toHaveLength(round === 5 ? 2 : 4);
    for (const target of targets) {
      const word = target.replaceAll(" ", "").toUpperCase();
      const endpoints = await cells.evaluateAll((buttons, value) => {
        const columns = buttons.length / 8;
        for (let start = 0; start < buttons.length; start++) {
          for (const step of [1, -1, columns, -columns]) {
            const end = start + step * (value.length - 1);
            if (end < 0 || end >= buttons.length) continue;
            if (Math.abs(step) === 1 && Math.floor(end / columns) !== Math.floor(start / columns)) continue;
            const letters = Array.from(value, (_, index) => buttons[start + index * step]?.textContent).join("");
            if (letters === value) return [start, end] as const;
          }
        }
        return null;
      }, word);
      expect(endpoints).not.toBeNull();
      await cells.nth(endpoints![0]).click();
      await cells.nth(endpoints![1]).click();
    }
    await play.getByRole("button", { name: "Continuar →" }).click();
  }
  await expect(play.getByText("Juego completado")).toBeVisible();
  await expect(page.getByRole("img", { name: /Best score: 22 of 22/ })).toBeVisible();
});
