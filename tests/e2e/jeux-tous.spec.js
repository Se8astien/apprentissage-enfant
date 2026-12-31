import { test, expect } from "@playwright/test";

const SANS_BOUTON_REPONSE = ["phraseOrdre", "abeille", "rendMonnaie"];

for (const niveau of ["cp", "ce1", "ce2", "cm1", "cm2"]) {
  test(`tous les jeux de ${niveau} se lancent et acceptent leur bonne réponse`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.addInitScript((n) => {
      localStorage.setItem("maths-cp-genre", "fille");
      localStorage.setItem("maths-cp-niveau", n);
      localStorage.setItem("renard-nom", "Foxy");
      localStorage.setItem("rgpd-consent", "refuse");
      localStorage.setItem("landing-seen", "1");
    }, niveau);
    let jeuEnCours = "";
    page.on("console", (m) => {
      if (m.text().startsWith("JEU ")) jeuEnCours = m.text();
    });
    await page.goto("/index.html");
    await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });

    const lecture = page.evaluate(async ({ n, speciaux }) => {
      const etat = await import("/app-state.js");
      const { resoudreLanceur } = await import("/games-registry.js");
      const { variantesPour } = await import("/games-groupes.js");
      const cles = [...document.querySelectorAll(".carte-jeu[data-jeu]")]
        .filter((c) => (c.dataset.niveaux || "").split(" ").includes(n))
        .flatMap((c) => [c.dataset.jeu, ...variantesPour(c.dataset.jeu, n)]);
      const problemes = new Map();
      for (const cle of cles) {
        console.log(`JEU ${cle}`);
        await new Promise((r) => setTimeout(r, 0));
        const lancer = await resoudreLanceur(cle);
        const noter = (type) => {
          const id = `${cle} : ${type}`;
          if (!problemes.has(id)) {
            const choix = [...etat.elChoix.querySelectorAll("button")].map((b) => b.innerText.trim()).join(" / ");
            problemes.set(id, `${id} — ${etat.elQuestion.innerText.replace(/\s+/g, " ").slice(0, 160)} [${choix}] => ${etat.getBonneReponse()}`);
          }
        };
        for (const difficulte of [0, 1, 2]) {
          etat.setDifficulte(difficulte);
          for (let i = 0; i < 60; i++) {
            etat.elQuestion.innerHTML = "";
            etat.elChoix.innerHTML = "";
            await lancer();
            const boutons = [...etat.elChoix.querySelectorAll("button")];
            const bonne = String(etat.getBonneReponse());
            const texte = etat.elQuestion.innerText + boutons.map((b) => ` ${b.innerText}`).join("");
            if (!etat.elQuestion.innerHTML) noter("pas de question");
            if (/undefined|NaN|null/.test(texte)) noter("texte cassé");
            if (/\d[.,]\d{4,}/.test(texte)) noter("nombre à rallonge");
            if (/\b(2[4-9]|[3-9]\d)h/.test(texte)) noter("heure impossible");
            if (speciaux.includes(cle)) continue;
            if (etat.elChoix.querySelector("input")) noter("réponse à taper au clavier");
            if (boutons.length < 2) noter("moins de deux réponses");
            if (new Set(boutons.map((b) => b.innerHTML)).size !== boutons.length) noter("réponses en double");
            const juste = boutons.find((b, idx) => (b.dataset.valeur ?? String(idx)) === bonne);
            if (!juste) noter("bonne réponse absente");
            else if (i === 0 && difficulte === 0) {
              etat.setRepondu(false);
              juste.click();
              if (!etat.elFeedback.classList.contains("ok")) noter("bonne réponse refusée");
              etat.setRepondu(false);
            }
          }
        }
      }
      return [...problemes.values()];
    }, { n: niveau, speciaux: SANS_BOUTON_REPONSE });

    const problemes = await Promise.race([
      lecture,
      new Promise((resoudre) => setTimeout(() => resoudre([`${jeuEnCours} bloque l'application`]), 35_000)),
    ]);
    expect(problemes).toEqual([]);
  });
}
