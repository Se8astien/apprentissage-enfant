import { test, expect } from "@playwright/test";

const FAUTES = /saje|clazze|outaux|pronoun|\bwhere\b|\bsound\b|undefined|Rellis|arrondie /;

const JEUX = [
  ["orthopuzzleCE1", "ce1"], ["orthopuzzleCE2", "ce2"], ["orthopuzzleCM1", "cm1"], ["orthopuzzleCM2", "cm2"],
  ...["amisDesmots", "vocabReseaux", "homophonesAvances", "ponctuationPuzzle"]
    .flatMap((jeu) => ["cp", "ce1", "ce2", "cm1", "cm2"].map((niveau) => [jeu, niveau])),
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
        expect(question).toContain(`= ${attendu}`);
      }
    }
  });
}
