import { test, expect } from "@playwright/test";

async function ouvrir(page, niveau) {
  await page.addInitScript((n) => {
    localStorage.setItem("maths-cp-genre", "fille");
    localStorage.setItem("maths-cp-niveau", n);
    localStorage.setItem("renard-nom", "Foxy");
    localStorage.setItem("rgpd-consent", "refuse");
    localStorage.setItem("landing-seen", "1");
  }, niveau);
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
  await page.locator('.carte-jeu[data-jeu="rendMonnaie"]').first().evaluate((b) => b.click());
  await expect(page.locator("#rendu-caisse")).toBeVisible();
}

const enCentimes = (texte) => Math.round(Number(texte.replace("€", "").replace(",", ".")) * 100);

async function aRendre(page) {
  return enCentimes(await page.evaluate(async () => (await import("/app-state.js")).getBonneReponse()));
}

for (const niveau of ["cp", "ce1", "ce2", "cm1", "cm2"]) {
  test(`${niveau} : on rend la monnaie avec des pièces et des billets`, async ({ page }) => {
    await ouvrir(page, niveau);
    const montants = (await page.locator("#zone-question .monnaie-ligne strong").allTextContents()).map(enCentimes);
    const donne = montants.pop();
    let reste = await aRendre(page);
    expect(reste).toBe(donne - montants.reduce((s, v) => s + v, 0));
    expect(reste).toBeGreaterThan(0);

    const valeurs = await page.locator("#rendu-caisse .rendu-piece").evaluateAll((l) => l.map((b) => Number(b.dataset.val)));
    if (niveau === "cp") expect(valeurs.every((v) => v % 100 === 0)).toBe(true);
    for (const v of valeurs.sort((a, b) => b - a)) {
      for (; reste >= v; reste -= v) await page.locator(`#rendu-caisse [data-val="${v}"]`).click();
    }
    expect(reste).toBe(0);
    await page.locator(".rendu-valider").click();
    await expect(page.locator("#feedback.ok")).toBeVisible();
  });
}

test("on peut reprendre une pièce, et une mauvaise somme est corrigée", async ({ page }) => {
  await ouvrir(page, "cp");
  await page.locator("#rendu-caisse .rendu-piece").first().click();
  await page.locator("#rendu-tas .rendu-piece").click();
  await expect(page.locator("#rendu-tas .rendu-piece")).toHaveCount(0);

  const reste = await aRendre(page);
  for (let i = 0; i <= reste / 100; i++) await page.locator('#rendu-caisse [data-val="100"]').click();
  await page.locator(".rendu-valider").click();
  await expect(page.locator("#feedback.ok")).toHaveCount(0);
  await expect(page.getByText(/La bonne réponse était/).first()).toBeVisible();
});

test("tout tient sur l'écran d'un téléphone et l'enfant a le temps", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await ouvrir(page, "cm2");
  await expect(page.locator("#chrono .chrono-sec")).toHaveText(/^(8\d|90)$/);
  await page.locator("#rendu-caisse .rendu-piece").first().click();
  const bouton = await page.locator(".rendu-valider").boundingBox();
  expect(bouton.y + bouton.height).toBeLessThanOrEqual(780);
  for (const boite of await page.locator("#rendu-caisse .rendu-piece").evaluateAll((l) => l.map((b) => b.getBoundingClientRect().toJSON()))) {
    expect(Math.min(boite.width, boite.height)).toBeGreaterThanOrEqual(44);
  }
});
