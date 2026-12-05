import data from "../../src/features/curriculum/curriculum.generated.json" with { type: "json" };
import { expect, test } from "@playwright/test";
import { getGrammarPractice } from "../../src/features/curriculum/grammar-practice";

for (const unit of data.units.filter(({ id }) => id.startsWith("english-") && !id.endsWith("s00"))) {
  test(`${unit.title} opens the five unit grammar games`, async ({ page }) => {
    const practice = getGrammarPractice(unit.id)!;
    await page.goto(`/unit/${unit.id}/`);
    await page.getByRole("tab", { name: "Gramática" }).click();
    const menu = page.getByRole("tabpanel", { name: "Gramática" });
    await expect(menu.getByRole("button")).toHaveCount(5);
    const activity = page.locator("#unit-game");
    await menu.getByRole("button", { name: /Build a Phrase/ }).click();
    await expect(activity.getByText(practice.phrases[0]![2], { exact: true })).toBeVisible();
    await expect(activity.getByText(`Ronda 1 de ${practice.phrases.length}`)).toBeVisible();
    for (const [mode, title] of [
      ["fill-blank", "Fill in the Blanks"], ["choose-answer", "Choose the Correct Answer"],
      ["fix-mistake", "Fix the Mistake"], ["grammar-sort", unit.id.endsWith("s01") ? "Go or Play?" : "Grammar Sort"],
    ] as const) {
      await menu.getByRole("button", { name: title }).click();
      const [prompt, answer] = practice[mode][0]!;
      await expect(activity.getByText(prompt.replaceAll("[", "").replaceAll("]", ""), { exact: true })).toBeVisible();
      await activity.getByRole("button", { name: answer, exact: true }).click();
      await expect(activity.getByText("¡Muy bien!", { exact: true })).toBeVisible();
    }
  });
}

test("English grammar activities accept answers, give feedback, and switch between games", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/englishworld/sports/");
  await page.getByRole("tab", { name: "Gramática" }).click();
  await page.getByRole("button", { name: /Fill in the Blanks/ }).click();
  const game = page.locator("#unit-game");
  await expect(game.getByText("I ___ play hockey.")).toBeVisible();
  await game.getByRole("button", { name: "doesn't", exact: true }).click();
  await expect(game.getByText("Casi. ¡Inténtalo otra vez!")).toBeVisible();
  await game.getByRole("button", { name: "don't", exact: true }).click();
  await expect(game.getByText("I don't play hockey.")).toBeVisible();
  await game.getByRole("button", { name: "Continuar →" }).click();
  const sports = getGrammarPractice("english-2-b1-s01")!;
  await expect(game.getByText(`Ronda 2 de ${sports["fill-blank"].length}`)).toBeVisible();
  await page.getByRole("button", { name: /Choose the Correct Answer/ }).click();
  await expect(game.getByText("Have you got a helmet?", { exact: true })).toBeVisible();
  await expect(game.getByText("Choose the correct yes answer.")).toHaveCount(0);
  await game.getByRole("button", { name: "Yes, I have.", exact: true }).click();
  await expect(game.getByText("¡Muy bien!")).toBeVisible();
  await expect(game.getByText(`Ronda 1 de ${sports["choose-answer"].length}`)).toBeVisible();
  await game.getByRole("button", { name: "Continuar →" }).click();
  await expect(game.getByText("Can I play football?", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Yes, you can.", exact: true }).click();
  await expect(game.getByText("¡Muy bien!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Fix the Mistake/ }).click();
  await game.getByRole("button", { name: "plays", exact: true }).click();
  await expect(game.getByText("She plays tennis every Saturday.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Go or Play\?/ }).click();
  await game.getByRole("button", { name: "Play", exact: true }).click();
  await expect(game.getByText("play badminton", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Continuar →" }).click();
  await game.getByRole("button", { name: "Go", exact: true }).click();
  await expect(game.getByText("go swimming", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("Sports phrase tiles mix statements and questions", async ({ page }) => {
  await page.goto("/englishworld/sports/");
  await page.getByRole("tab", { name: "Gramática" }).click();
  await page.getByRole("button", { name: /Build a Phrase/ }).click();
  const game = page.locator("#unit-game");
  const tiles = game.getByRole("group", { name: "Palabras disponibles" });
  for (const [phrase, clue] of [
    ["I play badminton", "Juego al bádminton."],
    ["Have you got a helmet?", "¿Tienes casco?"],
  ] as const) {
    await expect(game.getByText(clue, { exact: true })).toBeVisible();
    expect(await tiles.getByRole("button").allTextContents()).not.toEqual(phrase.split(" "));
    for (const word of phrase.split(" ")) {
      await tiles.getByRole("button", { name: word, exact: true }).click();
    }
    await game.getByRole("button", { name: "Check", exact: true }).click();
    await expect(game.getByText("¡Muy bien!", { exact: false })).toBeVisible();
    await game.getByRole("button", { name: "Continuar →" }).click();
  }
});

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
  const wear = new Set(["helmet", "glove", "gloves", "knee pads", "elbow pads"]);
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

test("Seasons opens eight vocabulary games and uses its own workbook vocabulary", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/englishworld/seasons/");
  const menu = page.getByRole("region", { name: "Juegos de inglés" });
  const vocabularyTab = page.getByRole("tab", { name: "Vocabulario" });
  const grammarTab = page.getByRole("tab", { name: "Gramática" });
  await expect(vocabularyTab).toHaveAttribute("aria-selected", "true");
  await expect(menu.getByRole("button")).toHaveCount(8);
  await expect(menu.getByRole("button", { name: "Picture Match" })).toBeVisible();
  await page.screenshot({ path: "test-results/seasons-mobile.png", fullPage: true });

  const play = page.locator("#unit-game");
  await expect(menu.getByRole("button", { name: "Build a Phrase" })).toHaveCount(0);
  await vocabularyTab.focus();
  await vocabularyTab.press("ArrowRight");
  await expect(grammarTab).toBeFocused();
  await expect(grammarTab).toHaveAttribute("aria-selected", "true");
  await expect(menu.getByRole("button")).toHaveCount(5);
  await menu.getByRole("button", { name: "Build a Phrase" }).click();
  await expect(play.getByRole("heading", { name: "Build a Phrase" })).toBeVisible();
  await expect(play.getByText("Ronda 1 de 6")).toBeVisible();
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
