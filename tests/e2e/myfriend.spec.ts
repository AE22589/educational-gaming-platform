import { expect, test } from "@playwright/test";

for (const [hour, time] of [[10, "day"], [21, "night"]] as const) {
  test(`water cave shows ${time} artwork on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.install({ time: new Date(2026, 0, 1, hour, 0, 0) });
    await page.goto("/myfriend/");
    await page.getByRole("button", { name: "Elegir a La Criatura del Agua" }).click();
    await page.getByLabel("Elige un nombre para tu amigo").fill("Nami");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByRole("button", { name: "Visitar la cueva" }).click();
    await expect(page.locator(".cave-art")).toHaveAttribute("src", new RegExp(`/water-cave/${time}\\.webp`));
    await expect.poll(() => page.locator(".cave-art").evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("img", { name: "La criatura del agua duerme en la arena." })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: test.info().outputPath(`water-mobile-${time}.png`) });
  });
}

for (const [width, height] of [[1280, 800], [390, 844]] as const) {
  test(`opens Friend details and the matching Star Shop rooms at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/myfriend/");
    await expect(page.getByRole("heading", { name: "Elige a tu pequeño amigo" })).toBeVisible();
    await expect(page.getByText("¡Un amigo especial te espera para explorar y jugar!")).toBeVisible();
    const options = page.getByRole("button", { name: /^Elegir a / });
    await expect(options).toHaveCount(10);
    for (const option of await options.all()) await expect(option).toBeEnabled();

    for (const [option, name, art] of [
      ["Chispitas", "Draco", "dragon-cave/cave-day.webp"],
      ["La Criatura del Agua", "Nami", "water-cave/day.webp"],
    ] as const) {
      await page.getByRole("button", { name: `Elegir a ${option}` }).click();
      await page.getByLabel("Elige un nombre para tu amigo").fill(name);
      await page.getByRole("button", { name: "Guardar y continuar" }).click();
      await expect(page.getByRole("heading", { name: name, exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/My Little Friend.*Mi pequeño amigo/);
      for (const label of ["Happiness", "Food", "Cleanliness"]) {
        await expect(page.getByRole("meter", { name: label })).toBeVisible();
      }
      await expect(page.locator("time")).toBeVisible();
      await page.screenshot({ path: test.info().outputPath(`friend-${name}-${width}.png`), fullPage: true });
      await page.getByRole("link", { name: /Star Shop/ }).click();
      await expect(page).toHaveURL(/\/starshop\/$/);
      const room = page.getByRole("group", { name: "Room preview" });
      const background = room.locator(`img[src$="/${art}"]`);
      await expect(background).toBeVisible();
      await expect.poll(() => background.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await room.screenshot({ path: test.info().outputPath(`room-${name}-${width}.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole("link", { name: /My Friend/, exact: false }).filter({ hasText: "←" }).click();
      await expect(page.getByRole("heading", { name: name, exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Cambiar de amigo" }).click();
    }

    await page.getByRole("button", { name: "Elegir a El Gatito" }).click();
    await page.getByLabel("Elige un nombre para tu amigo").fill("Luna");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    const birthday = await page.locator("time").getAttribute("datetime");
    await page.getByRole("button", { name: "Editar nombre" }).click();
    await page.getByLabel("Elige un nombre para tu amigo").fill("Sol");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Sol" })).toBeVisible();
    await expect(page.locator("time")).toHaveAttribute("datetime", birthday!);

    await page.getByRole("button", { name: "Cambiar de amigo" }).click();
    await page.getByRole("button", { name: "Elegir a La Criatura del Agua" }).click();
    await expect(page.getByRole("heading", { name: "Nami" })).toBeVisible();

    await page.getByRole("button", { name: "Cambiar de amigo" }).click();
    await page.getByRole("button", { name: "Elegir a El Gatito" }).click();
    await page.getByRole("link", { name: /Star Shop/ }).click();
    const room = page.getByRole("group", { name: "Room preview" });
    const sprite = room.getByRole("img", { name: "Sol" });
    await expect(sprite).toHaveAttribute("src", /\/myfriend\/kitten-room\.webp$/);
    await expect.poll(() => sprite.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await room.screenshot({ path: test.info().outputPath(`room-kitten-${width}.png`) });
  });
}

for (const avatarId of ["dragon", "kitten"]) {
  test(`opens the saved ${avatarId} directly and preserves its birthday`, async ({ page }) => {
    await page.addInitScript((id) => localStorage.setItem("chispitas.myfriend.v1", JSON.stringify({ avatarId: id, name: "Luna", birthday: "2025-06-01" })), avatarId);
    await page.goto("/myfriend/");
    await expect(page.getByRole("heading", { name: "Luna" })).toBeVisible();
    await expect(page.locator("time")).toHaveAttribute("datetime", "2025-06-01");
  });
}

test("keeps a legacy friend outside the picker accessible after switching", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("chispitas.myfriend.v1", JSON.stringify({ avatarId: "puppy", name: "Luna", birthday: "2025-06-01" })));
  await page.goto("/myfriend/");
  await expect(page.getByRole("heading", { name: "Luna" })).toBeVisible();
  await page.getByRole("button", { name: "Cambiar de amigo" }).click();
  await page.getByRole("button", { name: "Elegir a Chispitas" }).click();
  await page.getByLabel("Elige un nombre para tu amigo").fill("Draco");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByRole("button", { name: "Cambiar de amigo" }).click();
  await page.getByRole("button", { name: "Ver a Luna" }).click();
  await expect(page.locator("time")).toHaveAttribute("datetime", "2025-06-01");
});

for (const viewport of [{ width: 390, height: 568 }, { width: 1280, height: 720 }]) {
  test(`primary header stays consistent across pages at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const header = page.locator(".chispitas-header");
    const appearance = () => header.evaluate((element) => {
      const about = element.querySelector(".chispitas-nav-item--about")!;
      const logo = element.querySelector(".chispitas-mark")!;
      return {
        height: element.getBoundingClientRect().height,
        background: getComputedStyle(element).background,
        tileWidth: about.getBoundingClientRect().width,
        tileHeight: about.getBoundingClientRect().height,
        logoWidth: logo.getBoundingClientRect().width,
        artworkWidth: about.querySelector(".chispitas-nav-art")!.getBoundingClientRect().width,
      };
    });

    await page.goto("/");
    const homeAppearance = await appearance();
    expect(homeAppearance.tileHeight).toBeGreaterThanOrEqual(viewport.width <= 680 ? 64 : 90);
    expect(homeAppearance.artworkWidth).toBe(viewport.width <= 680 ? 40 : 50);
    for (const path of ["/myfriend/", "/shop/", "/avatar/", "/scienceworld/body/", "/login-register/"]) {
      await page.goto(path);
      expect(await appearance(), path).toEqual(homeAppearance);
    }

    await page.goto("/myfriend/");
    const panel = page.getByRole("region", { name: "Elige a tu pequeño amigo" });
    const [headerBox, panelBox] = await Promise.all([header.boundingBox(), panel.boundingBox()]);
    expect(panelBox!.y - (headerBox!.y + headerBox!.height)).toBeGreaterThanOrEqual(5);
  });
}
