import { test, expect } from "@playwright/test";

async function nouveau(page, { nuit = false } = {}) {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.addInitScript((n) => localStorage.setItem("theme-nuit", n), nuit ? "1" : "0");
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
}

for (const niveau of ["cp", "ce1", "ce2", "cm1", "cm2"]) {
  test(`${niveau} : deux touchers suffisent pour arriver à la première question`, async ({ page }) => {
    await nouveau(page);
    await page.locator("#btn-landing-cta").click();
    await page.locator(`.btn-classe[data-niveau="${niveau}"]`).click();
    await expect(page.locator("#zone-choix .btn-choix").first()).toBeVisible();
    await expect(page.locator(".evolution-overlay")).toHaveCount(0);
    await expect(page.locator("#chrono .chrono-svg")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("maths-cp-niveau"))).toBe(niveau);
  });
}

test("les cinq classes tiennent sur un écran de téléphone et se lisent la nuit", async ({ page }) => {
  await nouveau(page, { nuit: true });
  await page.locator("#btn-landing-cta").click();
  const cm2 = await page.locator('.btn-classe[data-niveau="cm2"]').boundingBox();
  expect(cm2.y + cm2.height).toBeLessThanOrEqual(780);
  const clarte = await page.locator(".btn-classe .classe-nom").first().evaluate((e) =>
    getComputedStyle(e).color.match(/\d+/g).slice(0, 3).reduce((s, v) => s + Number(v), 0) / 3);
  expect(clarte).toBeLessThan(110);
});

test("après la première partie, on nomme le renard sans clavier, puis on arrive au menu", async ({ page }) => {
  await nouveau(page);
  await page.locator("#btn-landing-cta").click();
  await page.locator('.btn-classe[data-niveau="ce1"]').click();
  for (let i = 0; i < 5; i++) {
    await page.locator("#zone-choix .btn-choix").first().click();
    await expect(page.locator("#btn-suivant")).toBeVisible({ timeout: 6000 });
    await page.evaluate(() => {
      document.querySelectorAll(".badge-notif-overlay, .evolution-overlay, .mini-lecon-overlay").forEach((o) => o.remove());
      document.getElementById("btn-suivant").click();
    });
  }
  await expect(page.locator(".fin-jeu-carte")).toBeVisible();
  await page.evaluate(async () => (await import("/app-nav.js")).montrerMenu());
  await page.evaluate(() => document.querySelectorAll('[class*="overlay"]').forEach((o) => o.closest(".ecran") || o.remove()));
  await expect(page.locator("#ecran-nommage")).toBeVisible();
  await page.locator('.btn-nom-idee[data-nom="Noisette"]').click();
  await expect(page.locator("#ecran-menu")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("renard-nom"))).toBe("Noisette");
});

test("quitter la première partie mène aussi au nom du renard", async ({ page }) => {
  await nouveau(page);
  await page.locator("#btn-landing-cta").click();
  await page.locator('.btn-classe[data-niveau="cp"]').click();
  await expect(page.locator("#zone-choix .btn-choix").first()).toBeVisible();
  await page.evaluate(async () => (await import("/app-nav.js")).montrerMenu());
  await expect(page.locator("#ecran-nommage")).toBeVisible();
  await page.locator("#input-nom-renard").fill("Zorro");
  await page.locator(".btn-nommage").click();
  await expect(page.locator("#ecran-menu")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("renard-nom"))).toBe("Zorro");
});

test("le minuteur attend la fin de l'histoire, et le titre dit le nom du renard", async ({ page }) => {
  await page.addInitScript(() => {
    for (const [k, v] of Object.entries({ "maths-cp-genre": "fille", "maths-cp-niveau": "ce1", "renard-nom": "Foxy", "rgpd-consent": "refuse" })) localStorage.setItem(k, v);
    localStorage.setItem("landing-seen", "1");
  });
  await nouveau(page);
  await page.locator('.carte-jeu[data-jeu="soustraction"]').first().evaluate((b) => b.click());
  await expect(page.locator(".histoire-intro-carte")).toContainText("Le pique-nique de Foxy");
  await page.waitForTimeout(2200);
  await page.locator(".histoire-intro-carte .btn-evolution-fermer").click();
  await expect(page.locator("#chrono .chrono-sec")).toHaveText(/^(30|29)$/);
});
