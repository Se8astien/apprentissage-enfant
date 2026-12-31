import { test, expect } from "@playwright/test";

const FAUTES = /saje|clazze|outaux|pronoun|\bwhere\b|\bsound\b|undefined|Rellis|arrondie /;

const JEUX = [
  ["orthopuzzleCE1", "ce1"], ["orthopuzzleCE2", "ce2"], ["orthopuzzleCM1", "cm1"], ["orthopuzzleCM2", "cm2"],
  ["comprendreTexte", "cp"], ["comprendreTexte", "ce1"], ["comprendreTexte", "ce2"], ["comprendreTexte", "cm1"], ["comprendreTexte", "cm2"],
  ...["amisDesmots", "vocabReseaux", "homophonesAvances", "ponctuationPuzzle"]
    .flatMap((jeu) => ["cp", "ce1", "ce2", "cm1", "cm2"].map((niveau) => [jeu, niveau])),
  ...["ce1", "ce2", "cm1", "cm2"].map((n) => ["typesPhrases", n]), ...["ce2", "cm1", "cm2"].map((n) => ["prefixesSuffixes", n]),
  ["doublesMalo", "ce1"], ["aller10Malo", "ce2"], ["compensationMalo", "cm1"], ["estimationMalo", "cm2"],
];

for (const [jeu, niveau] of JEUX) {
  test(`${jeu} (${niveau}) : la bonne réponse est juste et toujours proposée`, async ({ page }) => {
    await page.addInitScript((n) => {
      localStorage.setItem("maths-cp-genre", "fille");
      localStorage.setItem("maths-cp-niveau", n);
      localStorage.setItem("renard-nom", "Foxy");
      localStorage.setItem("rgpd-consent", "refuse");
      localStorage.setItem("landing-seen", "1");
    }, niveau);
    await page.goto("/index.html");
    await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });

    const parties = await page.evaluate(async (cle) => {
      const etat = await import("/app-state.js");
      const { resoudreLanceur } = await import("/games-registry.js");
      const lancer = await resoudreLanceur(cle);
      const vues = [];
      for (let i = 0; i < 80; i++) {
        await lancer();
        vues.push({
          bonne: String(etat.getBonneReponse()),
          question: etat.elQuestion.innerText,
          choix: [...etat.elChoix.querySelectorAll("button")].map((b) => b.dataset.valeur ?? b.textContent.trim()),
        });
      }
      return vues;
    }, jeu);

    for (const { bonne, question, choix } of parties) {
      expect(choix).toContain(bonne);
      expect(new Set(choix).size).toBe(choix.length);
      expect(question).not.toMatch(FAUTES);
      if (jeu === "homophonesAvances") expect(question).toContain("___");
      const op = question.match(/^\s*(\d+) ([+−×-]) (\d+) = \?/);
      if (op) {
        const [a, b] = [Number(op[1]), Number(op[3])];
        const attendu = op[2] === "+" ? a + b : op[2] === "×" ? a * b : a - b;
        expect(Number(bonne)).toBe(attendu);
        expect(question, "l'astuce ne donne pas la réponse").not.toMatch(new RegExp(`= ${attendu}(?!\\d)`));
      }
    }
  });
}

const VARIES = [
  ...["ce1", "ce2", "cm1", "cm2"].map((n) => ["typesPhrases", n]), ...["ce2", "cm1", "cm2"].map((n) => ["prefixesSuffixes", n]),
  ["doublesMalo", "ce1"], ["aller10Malo", "ce2"], ["compensationMalo", "cm1"], ["estimationMalo", "cm2"],
  ["conjugaison", "ce1"], ["conjugaison", "ce2"], ["conjugaison", "cm1"], ["conjugaison", "cm2"],
  ["atelierAccords", "ce1"], ["atelierAccords", "ce2"], ["atelierAccords", "cm1"], ["atelierAccords", "cm2"],
  ["fractionsCM", "cm1"], ["grammaire", "ce1"], ["grammaire", "cm1"], ["grammaire", "cm2"],
  ["phraseMobile", "ce1"], ["phraseMobile", "ce2"], ["phraseMobile", "cm1"],
  ["lecturePhrase", "cp"], ["lecturePhrase", "ce1"], ["lecturePhrase", "ce2"],
  ["motsJungle", "ce1"], ["detectiveErreurs", "ce2"], ["orthopuzzleCM1", "cm1"], ["orthopuzzleCM2", "cm2"],
];

test("les jeux proposent au moins 15 questions différentes par classe", async ({ page }) => {
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
  const pauvres = await page.evaluate(async (jeux) => {
    const etat = await import("/app-state.js");
    const { resoudreLanceur } = await import("/games-registry.js");
    const resultat = [];
    for (const [cle, niveau] of jeux) {
      etat.sauverNiveau(niveau);
      etat.setDifficulte(1);
      const lancer = await resoudreLanceur(cle);
      const vues = new Set();
      for (let i = 0; i < 300; i++) {
        await lancer();
        vues.add(`${etat.elQuestion.innerText}|${etat.getBonneReponse()}`);
      }
      if (vues.size < 15) resultat.push(`${cle} ${niveau} : ${vues.size}`);
    }
    return resultat;
  }, VARIES);
  expect(pauvres).toEqual([]);
});

test("conjugaison : au passé composé avec être, « nous » et « vous » prennent un s", async ({ page }) => {
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
  const formes = await page.evaluate(async () => {
    const etat = await import("/app-state.js");
    const { lancerConjugaison } = await import("/games-conjugaison.js");
    etat.sauverNiveau("cm2");
    const vues = new Set();
    for (let i = 0; i < 3000; i++) {
      lancerConjugaison();
      const bonne = etat.getBonneReponse();
      if (/^(sommes|êtes) \S/.test(bonne)) vues.add(bonne);
    }
    return [...vues];
  });
  expect(formes.length).toBeGreaterThan(0);
  expect(formes.filter((f) => !f.endsWith("s"))).toEqual([]);
});
