import { test, expect } from "@playwright/test";
import { readFileSync } from "fs";

const SERVEUR = "https://stats.test";

async function preparer(page, { consentement } = {}) {
  const envois = [];
  await page.route("**/app-mesure.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: readFileSync("app-mesure.js", "utf8").replace(/const STATS_URL = ".*?"/, `const STATS_URL = "${SERVEUR}"`),
    })
  );
  await page.route(`${SERVEUR}/**`, (route) => {
    envois.push(...JSON.parse(route.request().postData()).e);
    return route.fulfill({ status: 204 });
  });
  await page.addInitScript((c) => {
    localStorage.setItem("maths-cp-genre", "fille");
    localStorage.setItem("maths-cp-niveau", "cp");
    localStorage.setItem("renard-nom", "Foxy");
    localStorage.setItem("landing-seen", "1");
    if (c && !localStorage.getItem("rgpd-consent")) localStorage.setItem("rgpd-consent", c);
  }, consentement);
  return envois;
}

const vider = (page) => page.evaluate(() => window.dispatchEvent(new Event("pagehide")));

async function jouerUneQuestion(page) {
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
  await page.evaluate(() => document.querySelector('.carte-jeu[data-jeu="addition"]').click());
  await page.locator(".zone-choix .btn-choix").first().waitFor();
  await page.evaluate(() => document.querySelector(".zone-choix .btn-choix").click());
  await vider(page);
}

test("une partie est comptée sans donnée personnelle", async ({ page }) => {
  const envois = await preparer(page);
  await jouerUneQuestion(page);
  await expect.poll(() => envois.length).toBeGreaterThanOrEqual(4);
  expect(envois).toContainEqual({ t: "vue", page: "/" });
  expect(envois).toContainEqual({ t: "visite", source: "direct" });
  expect(envois.filter((e) => e.t === "partie")).toEqual([{ t: "partie", jeu: "addition", niveau: "cp" }]);
  expect(envois.filter((e) => e.t === "bonne" || e.t === "erreur")).toHaveLength(1);
  expect(JSON.stringify(envois)).not.toContain("Foxy");
});

test("rien n'est envoyé après un refus", async ({ page }) => {
  const envois = await preparer(page, { consentement: "refuse" });
  await jouerUneQuestion(page);
  await page.waitForTimeout(300);
  expect(envois).toEqual([]);
});

test("les pages SEO sont mesurées et la politique permet de refuser", async ({ page }) => {
  const envois = await preparer(page);
  await page.goto("/jeux-educatifs-cp.html");
  await vider(page);
  await expect.poll(() => envois).toContainEqual({ t: "vue", page: "/jeux-educatifs-cp.html" });
  await page.goto("/politique-confidentialite.html");
  await page.locator("#btn-refuser-mesure").click();
  await expect(page.locator("#refus-mesure-ok")).toContainText("plus aucune mesure");
  envois.length = 0;
  await page.goto("/jeux-educatifs-cp.html");
  await vider(page);
  await page.waitForTimeout(300);
  expect(envois).toEqual([]);
});

test("aucune requête ne part vers Google et la police est servie par le site", async ({ page }) => {
  const externes = [];
  page.on("request", (r) => {
    if (/google|gstatic/.test(new URL(r.url()).hostname)) externes.push(r.url());
  });
  await page.addInitScript(() => localStorage.setItem("rgpd-consent", "accepte"));
  for (const chemin of ["/index.html", "/jeux-cm1-cm2.html", "/politique-confidentialite.html"]) {
    await page.goto(chemin, { waitUntil: "networkidle" });
    if (!chemin.includes("politique")) {
      expect(await page.evaluate(async () => (await document.fonts.load("600 16px Fredoka", "Bonjour")).length)).toBe(1);
    }
  }
  expect(externes).toEqual([]);
  await page.goto("/index.html");
  await expect(page.locator("#banner-rgpd")).toHaveCount(0);
});
