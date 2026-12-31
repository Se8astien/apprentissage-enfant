import { test, expect } from "@playwright/test";

const CLASSES = ["cp", "ce1", "ce2", "cm1", "cm2"];

async function parties(page, niveau, jeu, tirages = 100) {
  await page.addInitScript((n) => {
    localStorage.setItem("maths-cp-genre", "fille");
    localStorage.setItem("maths-cp-niveau", n);
    localStorage.setItem("renard-nom", "Foxy");
    localStorage.setItem("rgpd-consent", "refuse");
    localStorage.setItem("landing-seen", "1");
  }, niveau);
  await page.goto("/index.html");
  await page.waitForFunction(() => window.__amModuleReady === true, null, { timeout: 20_000 });
  return page.evaluate(async ({ cle, fois }) => {
    const etat = await import("/app-state.js");
    const { resoudreLanceur } = await import("/games-registry.js");
    const lancer = await resoudreLanceur(cle);
    const vues = [];
    for (const difficulte of [0, 1, 2]) {
      etat.setDifficulte(difficulte);
      for (let i = 0; i < fois; i++) {
        await lancer();
        vues.push({
          difficulte,
          bonne: String(etat.getBonneReponse()),
          question: etat.elQuestion.innerText.replace(/\s+/g, " "),
          choix: [...etat.elChoix.querySelectorAll("button")].map((b) => b.dataset.valeur),
        });
      }
    }
    return vues;
  }, { cle: jeu, fois: tirages });
}

const decimal = (t) => Math.round(Number(t.replace(/\s/g, "").replace(",", ".")) * 1000);
const plusGrand = (vues) => Math.max(...vues.map((v) => Math.max(0, ...v.choix.map((c) => Number(c) || 0))));
const verifierCalculs = (vues) => {
  let vus = 0;
  for (const { question, bonne } of vues) {
    const op = question.match(/([\d,]+) ([+−×]) ([\d,]+) = \?/);
    if (!op) continue;
    vus++;
    const [a, b] = [decimal(op[1]), decimal(op[3])];
    const attendu = op[2] === "+" ? a + b : op[2] === "−" ? a - b : Math.round((a * b) / 1000);
    expect(decimal(bonne), question).toBe(attendu);
  }
  expect(vus).toBeGreaterThan(0);
};

const BORNES = { cp: [60, 115], ce1: [500, 1020], ce2: [5000, 10200], cm1: [5000, 10600] };
for (const [niveau, [mini, maxi]] of Object.entries(BORNES)) {
  test(`addition et soustraction de ${niveau} vont jusqu'au nombre du programme`, async ({ page }) => {
    const add = await parties(page, niveau, "addition");
    verifierCalculs(add);
    expect(plusGrand(add)).toBeGreaterThan(mini);
    expect(plusGrand(add)).toBeLessThan(maxi);
    verifierCalculs(await parties(page, niveau, "soustraction"));
  });
}

test("comparer : la bonne réponse est juste dans toutes les classes", async ({ page }) => {
  test.setTimeout(60_000);
  const MINI = { cp: 80, ce1: 900, ce2: 9000, cm1: 900000, cm2: 100_000_000 };
  for (const niveau of CLASSES) {
    const vues = await parties(page, niveau, "compare");
    expect(plusGrand(vues), niveau).toBeGreaterThan(MINI[niveau]);
    for (const { question, bonne, choix } of vues) {
      if (choix.includes("<")) {
        expect(question).toMatch(/nombres \? ?([\d\s]+) \? ([\d\s]+)/);
        const [, a, b] = question.match(/nombres \? ?([\d\s]+) \? ([\d\s]+)/);
        expect(bonne, question).toBe(decimal(a) < decimal(b) ? "<" : ">");
      } else {
        const v = choix.map(decimal);
        expect(decimal(bonne), question).toBe(question.includes("plus petit") ? Math.min(...v) : Math.max(...v));
        expect(new Set(v).size, question).toBe(v.length);
      }
    }
  }
});

test("nombres à virgule : centièmes au CM1, millièmes au CM2, calculs justes", async ({ page }) => {
  for (const [niveau, chiffres] of [["cm1", 2], ["cm2", 3]]) {
    const vues = await parties(page, niveau, "decimaux", 150);
    verifierCalculs(vues);
    const tailles = vues.flatMap((v) => [...v.question.matchAll(/\d,(\d+)/g)].map((m) => m[1].length));
    expect(Math.max(...tailles)).toBe(chiffres);
    expect(vues.some((v) => /\b1 (unités|dixièmes|centièmes|millièmes)/.test(v.question))).toBe(false);
  }
});

test("vrai ou faux : l'égalité affichée correspond à la réponse", async ({ page }) => {
  for (const niveau of CLASSES) {
    for (const { question, bonne } of await parties(page, niveau, "vraiFaux", 60)) {
      const [, a, op, b, r] = question.match(/([\d,]+) ([+×]) ([\d,]+) = ([\d,]+)/);
      const vrai = op === "+" ? decimal(a) + decimal(b) : (decimal(a) * decimal(b)) / 1000;
      expect(bonne, question).toBe(vrai === decimal(r) ? "1" : "0");
    }
  }
});

test("fractions dès le CE1 : lire, comparer, calculer, avec une réponse juste", async ({ page }) => {
  const vues = await parties(page, "ce1", "fractions");
  const v = (f) => { const [n, d] = f.split("/").map(Number); return n / d; };
  expect(vues.some((x) => x.question.includes("coloriée"))).toBe(true);
  expect(vues.some((x) => x.question.includes("plus grande"))).toBe(true);
  for (const { question, bonne, choix } of vues) {
    if (/plus (petite|grande)/.test(question)) {
      const t = choix.map(v);
      expect(v(bonne)).toBe(question.includes("petite") ? Math.min(...t) : Math.max(...t));
    }
    const op = question.match(/(\d+)\/(\d+) ([+−]) (\d+)\/\d+ = \?/);
    if (op) expect(bonne).toBe(`${op[3] === "+" ? +op[1] + +op[4] : op[1] - op[4]}/${op[2]}`);
  }
});

test("conjugaison : les temps du programme arrivent dans la bonne classe", async ({ page }) => {
  const ATTENDUS = {
    ce1: ["présent", "futur", "imparfait", "passé composé"],
    ce2: ["présent", "futur", "imparfait", "passé composé"],
    cm1: ["présent", "futur", "imparfait", "passé composé", "passé simple", "plus-que-parfait"],
    cm2: ["présent", "futur", "imparfait", "passé composé", "passé simple", "plus-que-parfait", "conditionnel"],
  };
  const TOUS = ATTENDUS.cm2;
  for (const [niveau, temps] of Object.entries(ATTENDUS)) {
    const textes = (await parties(page, niveau, "conjugaison", 150)).map((v) => v.question);
    expect(TOUS.filter((t) => textes.some((q) => q.includes(t))), niveau).toEqual(temps);
  }
  const formes = await page.evaluate(async () => {
    const { conjuguer } = await import("/games-conjugaison.js");
    const venir = { avecEtre: true, participe: "venu", simple: ["vint", "vinrent"] };
    return [conjuguer(venir, "plusQueParfait", 2, "e"), conjuguer(venir, "plusQueParfait", 3, "s"), conjuguer({ participe: "pris" }, "plusQueParfait", 5), conjuguer(venir, "passeSimple", 5)];
  });
  expect(formes).toEqual(["était venue", "étions venus", "avaient pris", "vinrent"]);
});

test("grammaire : les fonctions du programme au CM1 et au CM2", async ({ page }) => {
  for (const [niveau, roles] of [["cm1", ["circonstanciel", "objet", "sujet", "verbe"]], ["cm2", ["attribut", "circonstanciel", "cod", "coi"]]]) {
    const vues = await parties(page, niveau, "grammaire");
    expect([...new Set(vues.map((v) => v.bonne))].sort()).toEqual(roles);
  }
});

test("graphiques : la réponse correspond au dessin ou au tableau", async ({ page }) => {
  test.setTimeout(60_000);
  for (const niveau of CLASSES) {
    await parties(page, niveau, "donnees", 1);
    const erreurs = await page.evaluate(async () => {
      const etat = await import("/app-state.js");
      const { lancerDonnees } = await import("/games-donnees.js");
      const mauvais = [];
      for (let i = 0; i < 240; i++) {
        etat.setDifficulte(i % 3);
        lancerDonnees();
        const q = etat.elQuestion;
        const valeurs = {};
        q.querySelectorAll("tr").forEach((l) => { valeurs[l.children[0].textContent] = Number(l.children[1].textContent); });
        const svg = q.querySelector("svg");
        if (svg) {
          const graduations = [...svg.querySelectorAll('text[text-anchor="end"]')].map((t) => [Number(t.getAttribute("y")) - 4, Number(t.textContent)]);
          const noms = [...svg.querySelectorAll('text[text-anchor="middle"]')].map((t) => t.textContent);
          [...svg.querySelectorAll("path")].forEach((p, k) => {
            const haut = Number(p.getAttribute("d").match(/V([\d.]+) q/)[1]) - 4;
            valeurs[noms[k]] = graduations.find(([y]) => Math.abs(y - haut) < 0.5)?.[1];
          });
        }
        const texte = q.querySelector("strong").textContent;
        const cites = Object.keys(valeurs).filter((n) => texte.includes(n)).map((n) => valeurs[n]);
        const toutes = Object.values(valeurs);
        const somme = (l) => l.reduce((a, b) => a + b, 0);
        const attendu = /le plus/.test(texte) ? Object.keys(valeurs).find((n) => valeurs[n] === Math.max(...toutes))
          : /le moins/.test(texte) ? Object.keys(valeurs).find((n) => valeurs[n] === Math.min(...toutes))
          : /écart/.test(texte) ? Math.abs(cites[0] - cites[1])
          : /avec les/.test(texte) ? somme(toutes) : somme(cites);
        if (String(attendu) !== String(etat.getBonneReponse())) mauvais.push(`${texte} ${JSON.stringify(valeurs)} => ${etat.getBonneReponse()}`);
      }
      return mauvais;
    });
    expect(erreurs, niveau).toEqual([]);
  }
});

test("hasard : la réponse correspond aux billes du sac", async ({ page }) => {
  const BILLES = { rouge: "🔴", bleue: "🔵", verte: "🟢", jaune: "🟡" };
  const compter = (texte, bille) => [...texte].filter((c) => c === bille).length;
  for (const { question, bonne } of await parties(page, "cm2", "hasard", 150)) {
    if (!question.includes("sac")) continue;
    const total = Object.values(BILLES).reduce((s, b) => s + compter(question, b), 0);
    const cible = question.match(/bille (rouge|bleue|verte|jaune)/)?.[1];
    if (question.includes("c'est…")) {
      const n = compter(question, BILLES[cible]);
      expect(bonne, question).toBe(n === 0 ? "Impossible" : n === total ? "Certain" : "Possible");
    } else if (question.includes("Combien de chances")) {
      expect(bonne).toMatch(new RegExp(`^${compter(question, BILLES[cible])} chances? sur ${total}$`));
    } else {
      const nombres = Object.values(BILLES).map((b) => compter(question, b)).filter(Boolean);
      expect(compter(question, bonne.split(" ")[0])).toBe(question.includes("le plus") ? Math.max(...nombres) : Math.min(...nombres));
    }
  }
});

test("plus de « de animaux » ni de « ce hexagone »", async ({ page }) => {
  const FAUTES = /\b(de|ce) (?=[aeiouyâéèêh])(?!huit|hauteur|héros)|\b1 (unités|heures|descendent)/i;
  for (const [niveau, jeu] of [["cp", "compte"], ["ce1", "compte"], ["cp", "perlesDorees"], ["ce1", "perlesDorees"], ["cm2", "symetrie"], ["ce2", "soustraction"], ["ce2", "donnees"], ["ce2", "solides"]]) {
    for (const { question } of await parties(page, niveau, jeu, 60)) expect(question).not.toMatch(FAUTES);
  }
});

test("calendrier CE1 : toujours quatre réponses, même pour février", async ({ page }) => {
  const vues = await parties(page, "ce1", "calendrier", 150);
  expect(vues.some((v) => /Combien de jours dans f[ée]vrier/i.test(v.question))).toBe(true);
  for (const v of vues) expect(v.choix.length, v.question).toBe(4);
});
