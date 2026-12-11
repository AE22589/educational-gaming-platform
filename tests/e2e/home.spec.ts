import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 320, height: 568 },
  { width: 768, height: 700 },
  { width: 1280, height: 720 },
]) {
  test(`home screens stay usable at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const welcome = page.getByRole("region", { name: "Welcome to Chispitas!" });
    const picker = page.getByRole("region", { name: "¡Elige tu curso para empezar tu aventura!" });
    const worlds = page.locator("#home-worlds");
    await expect(welcome.getByText(/Stars/)).toBeVisible();
    await expect(welcome).toBeInViewport({ ratio: 1 });
    await expect(picker).toBeInViewport({ ratio: 1 });
    await expect(worlds).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height);

    await picker.getByRole("button", { name: /Primaria 2/ }).click();
    await expect(picker).toBeHidden();
    await expect(worlds.locator(".home-tile-title")).toHaveText([
      "Science World", "English World", "Social Science World", "My Little Friend",
    ]);
    await expect(page.getByRole("link", { name: "Explorar el mapa" })).toHaveAttribute(
      "href", "https://ae22589.github.io/educational-gaming-platform/adventuremap/",
    );
    await expect(worlds).toBeInViewport({ ratio: 1 });
    if (viewport.width === 320) {
      const support = page.getByRole("region", { name: "Tu aventura" });
      const artwork = support.locator("img");
      await expect(artwork).toHaveCount(3);
      await expect.poll(() => artwork.evaluateAll((images) => images.every((image) =>
        (image as HTMLImageElement).naturalWidth > 0 && image.getBoundingClientRect().width > 0))).toBe(true);
      const logo = await page.locator(".chispitas-brand").boundingBox();
      expect(logo?.x).toBeLessThanOrEqual(12);
      const heights = await worlds.getByRole("link").evaluateAll((cards) =>
        cards.map((card) => card.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(76);
      const practiceCard = support.getByRole("article").filter({
        has: page.getByRole("heading", { name: "Practica para tu examen" }),
      });
      await practiceCard.scrollIntoViewIfNeeded();
      await expect(practiceCard.getByRole("heading")).toBeInViewport({ ratio: 1 });
      await expect(practiceCard.getByText("Elige las palabras de tu examen y practícalas con juegos.")).toBeInViewport({ ratio: 1 });
      await expect(practiceCard.getByRole("link", { name: "Empezar a practicar" })).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: "test-results/home-mobile-320.png", fullPage: true });
    } else {
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height);
    }
  });
}

test("Social Science World opens the six Primary 2 workbook sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Welcome to Chispitas!" }).getByText(/Stars/)).toBeVisible();
  await page.getByRole("button", { name: /Primaria 2/ }).click();
  await page.getByRole("link", { name: "Social Science World: Explorar", exact: true }).click();
  await expect(page).toHaveURL(/\/socialscienceworld\/?$/);
  await expect(page.getByRole("heading", { name: "Social Science World", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(6);
  await expect(page.getByText("Explora los lugares más sorprendentes de la Tierra y sus paisajes.")).toBeVisible();
  const sections = page.getByRole("link", { name: "Explorar sección" });
  await expect(sections).toHaveCount(6);
  const cards = page.getByRole("article").filter({ has: sections });
  await expect(cards.locator("img")).toHaveCount(6);
  const grid = cards.first().locator("..");
  await expect.poll(() => grid.evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(" ").length,
  )).toBe(3);
  await expect.poll(() => cards.locator("img").evaluateAll((images) =>
    images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0),
  )).toBe(true);
  for (let index = 0; index < 6; index++) {
    await sections.nth(index).click();
    await expect(page).toHaveURL(new RegExp(`/unit/socialscience-2-b3-s0${index + 1}/?$`));
    await expect(page.getByRole("heading", { name: "Vocabulario" })).toBeVisible();
    await expect(page.getByRole("tablist")).toHaveCount(0);
    const menu = page.getByRole("region", { name: "Juegos de vocabulario" });
    const gameNames = ["Picture Match", "Picture Drop", "Mystery Word", "See It, Hear It, Spell It", "Letter Scramble", "Word Hunt"];
    if (index === 0) gameNames.push("Label the Picture");
    await expect(menu.getByRole("button").locator("strong")).toHaveText(gameNames);
    if (index === 0) {
      await menu.screenshot({ path: "test-results/social-science-games-desktop.png" });
      for (const name of ["Picture Match", "See It, Hear It, Spell It", "Letter Scramble", "Word Hunt"]) {
        await menu.getByRole("button", { name: new RegExp(`^${name}`) }).click();
        await expect(page.getByRole("region", { name, exact: true })).toBeVisible();
      }
      await expect(page.getByRole("group", { name: "Cuadrícula de letras" })).toBeVisible();
    }
    await menu.getByRole("button", { name: /Mystery Word/ }).click();
    await expect(page.getByText("Elige la letra que falta.", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Volver a las secciones" }).click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => grid.evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(" ").length,
  )).toBe(1);
  await sections.first().click();
  const mobileMenu = page.getByRole("region", { name: "Juegos de vocabulario" });
  await expect(mobileMenu.getByRole("button")).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await mobileMenu.screenshot({ path: "test-results/social-science-games-mobile.png" });
});

for (const width of [320, 360, 480, 680, 681, 768, 950, 951, 1280, 1920]) {
  test(`home navigation and layout fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const navigation = page.getByRole("navigation", { name: "Navegación principal" });
    const navigationItems = navigation.locator(".chispitas-nav-item");
    await expect(navigationItems).toHaveCount(3);
    await expect(navigationItems.nth(0)).toContainText("About Chispitas");
    await expect(navigationItems.nth(1)).toContainText("Contact Us");
    await expect(navigationItems.nth(2)).toContainText("Log in/Register");
    await expect(navigation.getByRole("link", { name: "Home" })).toHaveCount(0);
    await expect(navigation.getByText("My Profile", { exact: false })).toHaveCount(0);
    await expect(navigation.getByText("Science", { exact: true })).toHaveCount(0);
    // Contact Us opens the form and About Chispitas retains its placeholder.
    await expect(navigation.getByRole("link", { name: /Contact Us/ })).toBeVisible();
    await expect(navigation.getByRole("link", { name: /About Chispitas/ })).toBeVisible();
    await expect(navigation.getByRole("link", { name: /Contact Us/ })).toContainText("Contacto");
    await expect(navigation.getByText("¡Muy pronto!", { exact: false })).toHaveCount(1);
    await expect(navigation.getByRole("link", { name: /Log in\/Register/ })).toBeVisible();
    const subtitleColors = await navigation.locator("small").evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).color),
    );
    expect(new Set(subtitleColors)).toEqual(new Set(["rgb(94, 112, 138)"]));

    const contactArt = navigation.locator('img[src*="contact-dragon-envelope"]');
    await expect.poll(() => contactArt.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

    const layout = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>(".chispitas-nav");
      const navRect = nav?.getBoundingClientRect();
      const items = [...document.querySelectorAll<HTMLElement>(".chispitas-nav-item")];
      return {
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        navWidth: nav?.scrollWidth ?? Infinity,
        navClientWidth: nav?.clientWidth ?? 0,
        navItemsFit: Boolean(navRect && items.every((item) => {
          const rect = item.getBoundingClientRect();
          return rect.left >= navRect.left && rect.right <= navRect.right;
        })),
      };
    });
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.navWidth).toBeLessThanOrEqual(layout.navClientWidth);
    expect(layout.navItemsFit).toBe(true);
  });
}

for (const width of [360, 768, 1280]) {
  test(`Spanish home and keyboard navigation at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Welcome to Chispitas!",
    );
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Saltar al contenido" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByText("La primera aventura de animales está en preparación.")).toHaveCount(0);
    await page.getByRole("button", { name: /Primaria 2/ }).click();
    await page.getByRole("link", { name: "Science World: Explorar", exact: true }).click();
    const bodyUnit = page.getByRole("article").filter({
      has: page.getByRole("heading", { name: "1 My Amazing Body!", exact: true }),
    });
    await bodyUnit.getByRole("link", { name: "Explore this topic" }).click();
    await page.getByRole("link", { name: "Misión: partes del cuerpo" }).click();
    await expect(page).toHaveURL(/\/scienceworld\/body\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Misión: partes del cuerpo",
    );
    const missionNavigation = page.getByRole("navigation", { name: "Navegación principal" });
    await expect(missionNavigation.locator(".chispitas-nav-item")).toHaveCount(4);
    await expect(missionNavigation.locator(".chispitas-nav-item").first()).toContainText("Home");
    const startMission = page.getByRole("button", { name: "Empezar", exact: true });
    if (await startMission.isVisible()) await startMission.click();
    await missionNavigation.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(missionNavigation.getByRole("link", { name: "Home" })).toHaveCount(0);
    await page.getByRole("link", { name: "Science World: Explorar", exact: true }).click();
    await bodyUnit.getByRole("link", { name: "Explore this topic" }).click();
    await page.getByRole("link", { name: "Misión: partes del cuerpo" }).click();
    await page.getByRole("link", { name: "‹ Volver a las unidades" }).click();
    await expect(page).toHaveURL(/\/scienceworld\/?$/);
    await bodyUnit.getByRole("link", { name: "Explore this topic" }).click();
    await page.getByRole("link", { name: "Misión: partes del cuerpo" }).click();
    await expect(page).toHaveURL(/\/scienceworld\/body\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Misión: partes del cuerpo",
    );
    await page.getByRole("link", { name: "Chispitas" }).first().click();
    await page.getByRole("link", { name: "Visitar tienda" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tienda de estrellas");
    await expect(page.locator(".shop-star-balance strong")).toHaveText("100");
    await page.screenshot({ path: `test-results/shop-${width}.png`, fullPage: true });
    await page.getByRole("button", { name: "Cueva" }).click();
    await expect(page.getByRole("heading", { name: "Manzana" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Cama de hojas" })).toBeVisible();
    await page.getByRole("button", { name: "Todo" }).click();
    await page.locator(".product-apple").getByRole("button", { name: "Comprar" }).click();
    await expect(page.locator(".shop-star-balance strong")).toHaveText("99");
    await expect(page.locator(".shop-pantry")).toContainText("1 manzana");
    await page.reload();
    await expect(page.locator(".shop-star-balance strong")).toHaveText("99");
    await expect(page.locator(".shop-pantry")).toContainText("1 manzana");
    await page.locator(".product-water").getByRole("button", { name: "Comprar" }).click();
    await expect(page.locator(".shop-star-balance strong")).toHaveText("98");
    await expect(page.locator(".shop-pantry")).toContainText("1 agua");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto("/");
    await page
      .getByRole("link", { name: "My Little Friend: Ver amigo", exact: true })
      .click();
    await page.getByRole("button", { name: "Elegir a Chispitas" }).click();
    await page.getByLabel("Elige un nombre para tu amigo").fill("Draco");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByRole("button", { name: "Visitar la cueva" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "La cueva de Chispitas",
    );
    const caveImage = page.locator(".cave-art");
    const dragonImage = page.getByRole("img", { name: /Chispitas duerme enroscado/ });
    await expect(caveImage).toBeVisible();
    await expect(dragonImage).toBeVisible();
    await expect(page.getByRole("button", { name: /Arrastra agua fresca hasta Chispitas/ })).toBeVisible();
    await expect.poll(() => caveImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect.poll(() => dragonImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBe(512);
    expect(
      await page.evaluate(() => localStorage.getItem("tier-abenteuer.profile.v1")),
    ).not.toBeNull();
    expect(errors).toEqual([]);
  });
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`companion cave fits ${viewport.width}×${viewport.height} without scrolling`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/avatar");
    await page.getByRole("button", { name: "Elegir a Chispitas" }).click();
    await page.getByLabel("Elige un nombre para tu amigo").fill("Draco");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByRole("button", { name: "Visitar la cueva" }).click();

    const caveImage = page.locator(".cave-art");
    const dragonImage = page.getByRole("img", { name: /Chispitas duerme enroscado/ });
    await expect(caveImage).toBeVisible();
    await expect(dragonImage).toBeVisible();
    await expect.poll(() => caveImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

    const layout = await page.evaluate(() => {
      const image = document.querySelector<HTMLImageElement>(".cave-art");
      const dragon = document.querySelector<HTMLImageElement>(".cave-dragon");
      const artWindow = document.querySelector<HTMLElement>(".cave-art-window");
      const footer = document.querySelector<HTMLElement>(".chispitas-footer");
      const dragonRect = dragon?.getBoundingClientRect();
      const artRect = artWindow?.getBoundingClientRect();
      return {
        scrollHeight: document.documentElement.scrollHeight,
        viewportHeight: window.innerHeight,
        imageBottom: image?.getBoundingClientRect().bottom ?? Infinity,
        dragonInsideArt: Boolean(dragonRect && artRect && dragonRect.left >= artRect.left && dragonRect.right <= artRect.right && dragonRect.top >= artRect.top && dragonRect.bottom <= artRect.bottom),
        footerBottom: footer?.getBoundingClientRect().bottom ?? Infinity,
      };
    });

    expect(layout.scrollHeight).toBeLessThanOrEqual(layout.viewportHeight);
    expect(layout.imageBottom).toBeLessThanOrEqual(layout.viewportHeight);
    expect(layout.footerBottom).toBeLessThanOrEqual(layout.viewportHeight);
    expect(layout.dragonInsideArt).toBe(true);
  });
}

test("the companion cave follows the 06:00 and 18:00 local-time changes", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 0, 1, 5, 59, 0) });
  await page.goto("/avatar");
  await page.getByRole("button", { name: "Elegir a Chispitas" }).click();
  await page.getByLabel("Elige un nombre para tu amigo").fill("Draco");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByRole("button", { name: "Visitar la cueva" }).click();
  const caveImage = page.locator(".cave-art");
  await expect(page.getByRole("img", { name: /luna.*estrellas/i })).toBeVisible();
  await expect.poll(() => caveImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.clock.runFor(60_000);
  await expect(page.getByRole("img", { name: /luz del día/i })).toBeVisible();
  await expect.poll(() => caveImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.clock.setFixedTime(new Date(2026, 0, 1, 18, 0, 0));
  await page.clock.runFor(30_000);
  await expect(page.getByRole("img", { name: /luna.*estrellas/i })).toBeVisible();
  await expect.poll(() => caveImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test("the body mission has a single Empezar button, no Comenzar button, accepts face drags, and uses the matching round-two art", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/scienceworld/body/");

  const eyeCard = page.getByRole("button", { name: "eye", exact: true });
  const startDemo = page.getByRole("button", { name: "Empezar", exact: true });
  await expect(startDemo).toBeVisible();
  await expect(page.getByRole("button", { name: "Saltar y empezar" })).toHaveCount(0);
  await startDemo.click();
  await expect(eyeCard).toBeEnabled();
  await expect(page.getByRole("button", { name: "Comenzar" })).toHaveCount(0);
  await page.getByRole("button", { name: "Ver ayuda" }).click();
  await expect(page.getByRole("dialog", { name: "Así se juega" })).toBeVisible();
  await page.getByRole("button", { name: "Empezar", exact: true }).click();
  await expect(eyeCard).toBeEnabled();

  const dragWord = async (word: string, targetId: string) => {
    const card = page.getByRole("button", { name: word, exact: true });
    const cardBox = await card.boundingBox();
    const targetBox = await page.locator(`[data-target-id="${targetId}"]`).boundingBox();
    if (!cardBox || !targetBox) throw new Error(`The ${word} card or target is missing.`);
    await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator(`.body-placement-label.body-label-${word}`)).toBeVisible();
    await expect(page.locator(".body-feedback")).toContainText("¡Muy bien!");
  };

  const pronunciation = page.waitForResponse((response) => response.url().endsWith("/audio/en-gb/eye.mp3"));
  await dragWord("eye", "eye-left");
  expect((await pronunciation).ok()).toBe(true);
  await dragWord("mouth", "mouth");
  await dragWord("nose", "nose");
  await page.getByRole("button", { name: "ear", exact: true }).click();
  await expect(page.getByRole("button", { name: "ear", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-target-id="ear-left"]').click();
  await expect(page.locator(".body-placement-label.body-label-ear")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  const fullBody = page.getByRole("img", { name: "La niña de la portada de cuerpo entero, con los brazos extendidos a los lados" });
  await expect(fullBody).toBeVisible();
  await expect.poll(() => fullBody.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBe(1024);
  const headTarget = page.locator('[data-target-id="head"]');
  await expect.poll(() => headTarget.evaluate((target) => getComputedStyle(target).borderWidth)).toBe("0px");
  await page.getByRole("button", { name: "head", exact: true }).click();
  await expect(page.getByRole("button", { name: "head", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-target-id="head"]').click();
  await expect(page.locator(".body-placement-label.body-label-head")).toBeVisible();
  await dragWord("arm", "arm-left");
});
test("feeding the dragon plays the lossless WebP animations and returns to sleep", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/shop/");
  await page.locator(".product-apple").getByRole("button", { name: "Comprar" }).click();
  await expect(page.locator(".shop-pantry")).toContainText("1 manzana");
  await page.locator(".product-water").getByRole("button", { name: "Comprar" }).click();
  await expect(page.locator(".shop-pantry")).toContainText("1 agua");

  const requested: string[] = [];
  page.on("request", (request) => requested.push(request.url()));
  await page.goto("/avatar/");
  await page.getByRole("button", { name: "Elegir a Chispitas" }).click();
  await page.getByLabel("Elige un nombre para tu amigo").fill("Draco");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByRole("button", { name: "Visitar la cueva" }).click();
  const dragon = page.locator(".cave-dragon");
  await expect(dragon).toHaveAttribute("src", /dragon-sleep.webp$/);
  // The feeding animations are fetched in the background before they are needed.
  await expect.poll(() => requested.filter((url) => /dragon-(eats|drinks)-shop-.*.webp$/.test(url)).length, { timeout: 10_000 }).toBe(2);

  for (const [item, alt, file] of [
    ["apple", "Chispitas está comiendo una manzana.", /dragon-eats-shop-apple.webp$/],
    ["water", "Chispitas está bebiendo agua fresca.", /dragon-drinks-shop-water.webp$/],
  ] as const) {
    const source = await page.locator(`.cave-${item}`).boundingBox();
    const target = await dragon.boundingBox();
    if (!source || !target) throw new Error("The consumable or the dragon is missing.");
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
    await page.mouse.up();
    const animation = page.getByRole("img", { name: alt });
    await expect(animation).toHaveAttribute("src", file);
    await expect.poll(() => animation.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("img", { name: /Chispitas duerme enroscado/ })).toBeVisible({ timeout: 8_000 });
  }
});
for (const [link, path, heading, text] of [
  ["About Chispitas", /\/about\/?$/, "Sobre Chispitas", "Pequeñas chispas, grandes descubrimientos"],
] as const) {
  test(`the ${link} tile opens a friendly coming-soon page`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: new RegExp(link) }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByText("¡Muy pronto!", { exact: true })).toBeVisible();
    await expect(page.locator("main").getByText(text, { exact: false })).toBeVisible();
    await expect.poll(() => page.locator("main img").first().evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const navigation = page.getByRole("navigation", { name: "Navegación principal" });
    const navigationItems = navigation.locator(".chispitas-nav-item");
    await expect(navigationItems).toHaveCount(4);
    await expect(navigationItems.first()).toContainText("Home");
    await navigation.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(navigation.getByRole("link", { name: "Home" })).toHaveCount(0);
    await navigation.getByRole("link", { name: new RegExp(link) }).click();
    await expect(page).toHaveURL(path);
    await page.getByRole("link", { name: "Volver al inicio" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
}

for (const width of [360, 1280]) {
  test(`exam preparation opens from the home card at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: /Primaria 2/ }).click();

    const card = page.getByRole("article").filter({
      has: page.getByRole("heading", { name: "Practica para tu examen" }),
    });
    await expect(page.locator('a[href$="/worksheets/"], a[href$="/worksheets"]')).toHaveCount(0);
    await expect(card.getByText("Elige las palabras de tu examen y practícalas con juegos.")).toBeVisible();
    const artwork = card.locator('img[src$="/homepage/worksheet-activities.webp"]');
    await expect(artwork).toBeVisible();
    await artwork.scrollIntoViewIfNeeded();
    await expect.poll(() => artwork.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    if (width === 360) {
      await page.screenshot({ path: "test-results/home-mobile-360.png", fullPage: true });
    }
    await card.getByRole("link", { name: "Empezar a practicar" }).click();
    await expect(page).toHaveURL(/\/exampreparation\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prepara tu examen");
  });

  test(`printable worksheets remain available at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./worksheets/");
    await expect(page).toHaveURL(/\/worksheets\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fichas de actividades para niños");
    await page.mouse.move(0, 0);
    await expect(page.getByRole("button", { name: "Inglés" })).toHaveCSS("background-color", "rgb(184, 160, 255)");
    await expect(page.getByRole("button", { name: "Ciencias" })).toHaveCSS("background-color", "rgb(189, 240, 109)");
    await page.getByRole("button", { name: "Inglés" }).click();
    await expect(page.getByLabel("Curso")).toHaveValue("2");
    await expect(page.getByLabel("Libro")).toHaveCount(0);
    const sectionButtons = page.getByRole("list").filter({ hasText: "¡Practiquemos deportes!" }).getByRole("button");
    await expect(sectionButtons.locator('span[lang="es"]'))
      .toHaveText([
        "¡Aprendamos lo básico!", "¡Practiquemos deportes!", "¡Descubre las estaciones!",
        "¡El increíble mundo de los animales!", "Alrededor del mundo y frutas saludables",
        "Lugares para visitar y cosas que hacer", "¡Un día en la playa!", "¡Viajemos con seguridad!",
        "Mi casa y mis cosas favoritas", "¡Aventuras y recuerdos en familia!",
      ]);
    await expect(sectionButtons.nth(1).locator('span[lang="en"]')).toHaveText("Let's Play Sports!");
    await page.getByRole("button", { name: "¡Practiquemos deportes!" }).click();
    await expect(page.getByText(/Todavía no hay fichas para esta sección/)).toBeVisible();
    await page.getByRole("button", { name: "Volver a secciones" }).click();
    await page.getByRole("button", { name: "Volver a asignaturas" }).click();
    await page.getByRole("button", { name: "Ciencias" }).click();
    await expect(page.getByLabel("Libro")).toHaveCount(0);
    await page.getByRole("button", { name: "¡Hábitos saludables, vida feliz!" }).click();
    await expect(page.getByRole("heading", { level: 2 }).locator('span[lang="en"]'))
      .toHaveText("Healthy Habits, Happy Life!");
    const topics = page.getByLabel("Tema");
    await expect(topics.getByRole("option")).toHaveText([
      "Toda la sección", "La salud y el cuerpo", "Atención sanitaria y enfermedades",
      "Hábitos saludables e higiene", "Alimentos y bebidas", "Grupos de alimentos y nutrición",
      "Comidas y menús", "Accidentes y seguridad", "Sentimientos y emociones",
      "Expresiones de tiempo y frecuencia",
    ]);
    const open = page.getByRole("link", { name: /Abrir e imprimir/ });
    await expect(open).toBeVisible();
    await topics.selectOption("science-2-b2-s02-01");
    await expect(page.getByText(/Todavía no hay fichas para este tema/)).toBeVisible();
    await expect(open).toHaveCount(0);
    await topics.selectOption("science-2-b2-s02-02");
    await expect(open).toBeVisible();
    await expect(open).toHaveAttribute("target", "_blank");
    const href = await open.getAttribute("href");
    const base = process.env.GITHUB_ACTIONS === "true" ? "/educational-gaming-platform" : "";
    expect(href).toBe(`${base}/worksheets/science/science-2-b2-s02/healthcare-and-illnesses/healthcare-and-illnesses.pdf`);
    const pdf = await page.request.get(new URL(href!, page.url()).href);
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const [download] = await Promise.all([
      page.waitForEvent("download"), page.getByRole("link", { name: /Descargar PDF/ }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("healthcare-and-illnesses.pdf");
    expect(await download.failure()).toBeNull();
    await expect(page.getByRole("link", { name: "Volver al inicio" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
