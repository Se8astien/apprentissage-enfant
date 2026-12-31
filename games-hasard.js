// games-hasard.js — premières probabilités (CM1, CM2)

import { elQuestion, elTitre, estCM2, getDifficulte, melanger } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

const COULEURS = [
  { nom: "rouge", bille: "🔴" }, { nom: "bleue", bille: "🔵" }, { nom: "verte", bille: "🟢" }, { nom: "jaune", bille: "🟡" },
];
const REPONSES = ["Impossible", "Possible", "Certain"];

const SITUATIONS = [
  ["Avec un dé à 6 faces, faire 7.", "Impossible"],
  ["Avec un dé à 6 faces, faire 4.", "Possible"],
  ["Avec un dé à 6 faces, faire moins de 7.", "Certain"],
  ["Avec un dé à 6 faces, faire un nombre pair.", "Possible"],
  ["Avec deux dés à 6 faces, faire 1 en tout.", "Impossible"],
  ["Avec deux dés à 6 faces, faire 12 en tout.", "Possible"],
  ["Lancer une pièce et tomber sur pile.", "Possible"],
  ["Après un lundi, le jour suivant est un mardi.", "Certain"],
  ["Tirer un nombre plus grand que 10 parmi les nombres de 1 à 10.", "Impossible"],
];

const entre = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function sac(billes) {
  return `<p style="font-size:1.7rem;line-height:1.5;letter-spacing:0.15em;margin:0.3rem 0" role="img" aria-label="Un sac de billes">${melanger(billes).join("")}</p>`;
}

const remplir = (couleur, n) => Array(n).fill(couleur.bille);

function poserSituation() {
  const [texte, bonne] = tirer(SITUATIONS);
  elQuestion.innerHTML = `<p>Est-ce impossible, possible ou certain ?</p><p style="font-size:1.2rem;font-weight:700">${texte}</p>`;
  proposerMots(bonne, REPONSES.filter((r) => r !== bonne));
}

function poserSac() {
  const [a, b, absente] = melanger(COULEURS);
  const bonne = tirer(REPONSES);
  const billes = bonne === "Certain" ? remplir(a, entre(5, 8)) : [...remplir(a, entre(2, 5)), ...remplir(b, entre(2, 5))];
  const cible = bonne === "Impossible" ? absente : a;
  elQuestion.innerHTML =
    `<p>Je prends une bille dans ce sac, sans regarder.</p>${sac(billes)}<p><strong>Tirer une bille ${cible.nom}, c'est…</strong></p>`;
  proposerMots(bonne, REPONSES.filter((r) => r !== bonne));
}

function poserPlusDeChances() {
  const couleurs = melanger(COULEURS).slice(0, 3);
  const nombres = melanger([1, 2, 3, 4, 5, 6]).slice(0, 3);
  const plus = Math.random() < 0.6;
  const cible = plus ? Math.max(...nombres) : Math.min(...nombres);
  const bonne = couleurs[nombres.indexOf(cible)];
  elQuestion.innerHTML =
    `<p>Je prends une bille dans ce sac, sans regarder.</p>${sac(couleurs.flatMap((c, i) => remplir(c, nombres[i])))}` +
    `<p><strong>Quelle couleur a le ${plus ? "plus" : "moins"} de chances de sortir ?</strong></p>`;
  proposerMots(`${bonne.bille} ${bonne.nom}`, couleurs.filter((c) => c !== bonne).map((c) => `${c.bille} ${c.nom}`));
}

function poserChances() {
  const [a, b] = melanger(COULEURS);
  const na = entre(1, 5);
  let nb = entre(1, 5);
  if (nb === na) nb += 1;
  const total = na + nb;
  const texte = (n, t) => `${n} chance${n > 1 ? "s" : ""} sur ${t}`;
  elQuestion.innerHTML =
    `<p>Je prends une bille dans ce sac, sans regarder.</p>${sac([...remplir(a, na), ...remplir(b, nb)])}` +
    `<p><strong>Combien de chances de tirer une bille ${a.nom} ?</strong></p>`;
  proposerMots(texte(na, total), [texte(nb, total), texte(1, total + 1), texte(na, total + 2)]);
}

export function lancerHasard() {
  elTitre.textContent = "🎲 Le hasard";
  const jeux = [poserSituation, poserSac, poserPlusDeChances];
  if (estCM2() || getDifficulte() === 2) jeux.push(poserChances, poserChances);
  tirer(jeux)();
}
