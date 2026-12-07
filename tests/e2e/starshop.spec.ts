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
