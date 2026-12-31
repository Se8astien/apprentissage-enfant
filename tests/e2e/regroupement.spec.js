import { test, expect } from "@playwright/test";

async function ouvrir(page, niveau, extra = {}) {
  await page.addInitScript((prefs) => {
    for (const [k, v] of Object.entries(prefs)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, {
    "maths-cp-genre": "fille", "maths-cp-niveau": niveau, "renard-nom": "Foxy",
    "rgpd-consent": "refuse", "landing-seen": "1", ...extra,
  });
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
}

test("les étoiles et les statistiques d'un ancien jeu se retrouvent sur la nouvelle carte", async ({ page }) => {
  await ouvrir(page, "ce2", {
    "maitrise-homophones": "[true,true,false]",
    "maths-cp-etoiles": "42",
    "badges-obtenus": '["premier_pas"]',
    "stats-questions": '{"homophones":{"bonnes":8,"total":10}}',
    "am-jeux-recents": '["homophones"]',
  });
  await expect(page.locator('.grille-jeux[data-tabs="jeux"] .carte-jeu[data-jeu="orthopuzzle"] .maitrise-stars')).toHaveText("★★☆");
  await expect(page.locator('#jeux-recents-grille .carte-jeu[data-jeu="orthopuzzle"]')).toHaveCount(1);
  const garde = await page.evaluate(() => ({ ...localStorage }));
  expect(garde["maths-cp-etoiles"]).toBe("42");
  expect(JSON.parse(garde["badges-obtenus"])).toContain("premier_pas");
  expect(JSON.parse(garde["stats-questions"]).orthopuzzle).toMatchObject({ bonnes: 8, total: 10 });
});

test("une carte regroupée propose tous ses jeux et compte pour un seul", async ({ page }) => {
  await ouvrir(page, "ce1");
  await page.locator('.carte-jeu[data-jeu="durees"]').first().evaluate((b) => b.click());
  await expect(page.locator("#zone-question")).not.toBeEmpty();
  const r = await page.evaluate(async () => {
    const etat = await import("/app-state.js");
    const { resoudreLanceur } = await import("/games-registry.js");
    const lancer = await resoudreLanceur("durees");
    const titres = new Set();
    for (let i = 0; i < 40; i++) { await lancer(); titres.add(etat.elTitre.textContent); }
    return { titres: titres.size, jeu: etat.getJeuCourant() };
  });
  expect(r).toEqual({ titres: 3, jeu: "durees" });
});
