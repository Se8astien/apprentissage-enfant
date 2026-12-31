import { test, expect } from "@playwright/test";

async function ouvrir(page, { niveau = "cp", viewport, extra = {} } = {}) {
  if (viewport) await page.setViewportSize(viewport);
  await page.addInitScript((prefs) => {
    for (const [k, v] of Object.entries(prefs)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, {
    "maths-cp-genre": "fille",
    "maths-cp-niveau": niveau,
    "renard-nom": "Foxy",
    "rgpd-consent": "refuse",
    "apprentissage-difficulte": "1",
    "landing-seen": "1",
    ...extra,
  });
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
}

async function fermerHistoire(page) {
  const jouer = page.locator(".histoire-intro-carte .btn-evolution-fermer");
  await expect(page.locator("#zone-choix .btn-choix").first()).toBeAttached();
  await jouer.click({ timeout: 3000 }).catch(() => { /* jeu sans histoire */ });
  await expect(page.locator(".histoire-intro-carte")).toHaveCount(0);
}

const jeux = '.grille-jeux[data-tabs="jeux"]';

test("l'accueil propose un seul gros bouton Jouer et trois raccourcis", async ({ page }) => {
  await ouvrir(page);
  await expect(page.locator("#btn-jouer")).toBeVisible();
  await expect(page.locator("#btn-jouer-detail")).toContainText("5 questions");
  await expect(page.locator(".menu-hero-btn:visible")).toHaveCount(3);
});

test("Jouer lance une séance qui se termine après 5 questions", async ({ page }) => {
  await ouvrir(page, { extra: { "jeux-masques": "[]" } });
  await page.locator("#btn-jouer").click();
  await expect(page.locator("#ecran-jeu")).toBeVisible();
  await fermerHistoire(page);
  for (let i = 0; i < 5; i++) {
    await page.locator("#zone-choix .btn-choix").first().click();
    await expect(page.locator("#btn-suivant")).toBeVisible({ timeout: 6000 });
    await page.evaluate(() => {
      document.querySelectorAll(".badge-notif-overlay, .evolution-overlay, .mini-lecon-overlay").forEach((o) => o.remove());
      document.getElementById("btn-suivant").click();
    });
  }
  await expect(page.locator(".fin-jeu-carte")).toBeVisible();
});

test("l'onglet Jeux montre 8 conseils puis tout le catalogue à la demande", async ({ page }) => {
  await ouvrir(page);
  await page.locator('.menu-tab[data-tab="jeux"]').click();
  await expect(page.locator(`${jeux} .carte-jeu:visible`)).toHaveCount(8);
  await page.locator('.jeux-cat[data-cats="langues"]').click();
  await expect(page.locator(`${jeux} .carte-jeu[data-jeu="allemand"]`)).toBeVisible();
  await expect(page.locator(`${jeux} .carte-jeu[data-jeu="addition"]`)).toBeHidden();
  await page.locator(".jeux-cat--tout").click();
  expect(await page.locator(`${jeux} .carte-jeu:visible`).count()).toBeGreaterThan(40);
});

test("une mauvaise réponse compte dans les stats du jeu", async ({ page }) => {
  await ouvrir(page);
  await page.locator('.menu-tab[data-tab="jeux"]').click();
  await page.locator(`${jeux} .carte-jeu[data-jeu="addition"]`).click();
  await fermerHistoire(page);
  const [a, b] = (await page.locator("#zone-question").textContent()).match(/(\d+)\s*\+\s*(\d+)/).slice(1).map(Number);
  await page.locator(`#zone-choix .btn-choix:not([data-valeur="${a + b}"])`).first().click();
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem("stats-questions")));
  expect(stats.addition).toMatchObject({ bonnes: 0, total: 1 });
});

test("Mes erreurs ouvre le jeu le plus fragile", async ({ page }) => {
  await ouvrir(page, { extra: { "stats-questions": JSON.stringify({ formes: { bonnes: 1, total: 8 } }) } });
  await page.locator('.menu-tab[data-tab="progres"]').click();
  await page.locator("#btn-mes-erreurs").click();
  await expect(page.locator("#ecran-jeu")).toHaveAttribute("data-jeu-actif", "formes");
});

for (const [nom, viewport] of [
  ["téléphone", { width: 390, height: 844 }],
  ["tablette paysage", { width: 1024, height: 768 }],
  ["tablette portrait", { width: 768, height: 1024 }],
]) {
  test(`addition CP : toutes les réponses visibles sans défiler (${nom})`, async ({ page }) => {
    await ouvrir(page, { viewport });
    await page.locator('.menu-tab[data-tab="jeux"]').click();
    await page.locator(`${jeux} .carte-jeu[data-jeu="addition"]`).click();
    await fermerHistoire(page);
    await expect(page.locator("#aides-jeu")).toBeHidden();
    await expect(page.locator(".toast-progression")).toHaveCount(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const bas = await page.locator("#zone-choix .btn-choix").last().evaluate((b) => b.getBoundingClientRect().bottom);
    expect(bas).toBeLessThanOrEqual(viewport.height);
  });
}
