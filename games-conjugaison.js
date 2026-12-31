// games-conjugaison.js — fabrique des phrases à conjuguer, avec une seule bonne réponse

import { elTitre, elQuestion, estCE2, estCM1, estCM2, getDifficulte, melanger } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

const SUJETS = [
  { texte: "je", personne: 0 },
  { texte: "tu", personne: 1 },
  { texte: "il", personne: 2 },
  { texte: "elle", personne: 2, accord: "e" },
  { texte: "Léa", personne: 2, accord: "e" },
  { texte: "nous", personne: 3, accord: "s" },
  { texte: "vous", personne: 4, accord: "s" },
  { texte: "ils", personne: 5, accord: "s" },
  { texte: "elles", personne: 5, accord: "es" },
  { texte: "les enfants", personne: 5, accord: "s" },
];

const AVOIR = ["ai", "as", "a", "avons", "avez", "ont"];
const ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"];
const FINS = {
  present: ["e", "es", "e", "ons", "ez", "ent"],
  futur: ["ai", "as", "a", "ons", "ez", "ont"],
  imparfait: ["ais", "ais", "ait", "ions", "iez", "aient"],
};

const REGULIERS = [
  ["chanter", "une chanson"],
  ["jouer", "au ballon"],
  ["parler", "doucement"],
  ["marcher", "dans la forêt"],
  ["danser", "dans le salon"],
  ["dessiner", "un renard"],
  ["regarder", "les étoiles"],
  ["préparer", "un gâteau"],
].map(([verbe, suite]) => {
  const radical = verbe.slice(0, -2);
  return {
    verbe, suite,
    present: FINS.present.map((f) => radical + f),
    radicalFutur: verbe,
    radicalImparfait: radical,
    participe: radical + "é",
    simple: [radical + "a", radical + "èrent"],
  };
});

const IRREGULIERS = [
  { verbe: "être", suite: "en classe", present: ETRE, radicalFutur: "ser", radicalImparfait: "ét", participe: "été", simple: ["fut", "furent"] },
  { verbe: "avoir", suite: "un chien", present: AVOIR, radicalFutur: "aur", radicalImparfait: "av", participe: "eu", simple: ["eut", "eurent"] },
  { verbe: "aller", suite: "à la piscine", present: ["vais", "vas", "va", "allons", "allez", "vont"], radicalFutur: "ir", radicalImparfait: "all", participe: "allé", simple: ["alla", "allèrent"], avecEtre: true },
  { verbe: "faire", suite: "du vélo", present: ["fais", "fais", "fait", "faisons", "faites", "font"], radicalFutur: "fer", radicalImparfait: "fais", participe: "fait", simple: ["fit", "firent"] },
];

const TROISIEME_GROUPE = [
  { verbe: "finir", suite: "le travail", present: ["finis", "finis", "finit", "finissons", "finissez", "finissent"], radicalFutur: "finir", radicalImparfait: "finiss", participe: "fini", simple: ["finit", "finirent"] },
  { verbe: "prendre", suite: "le train", present: ["prends", "prends", "prend", "prenons", "prenez", "prennent"], radicalFutur: "prendr", radicalImparfait: "pren", participe: "pris", simple: ["prit", "prirent"] },
  { verbe: "venir", suite: "à la maison", present: ["viens", "viens", "vient", "venons", "venez", "viennent"], radicalFutur: "viendr", radicalImparfait: "ven", participe: "venu", simple: ["vint", "vinrent"], avecEtre: true },
  { verbe: "voir", suite: "la mer", present: ["vois", "vois", "voit", "voyons", "voyez", "voient"], radicalFutur: "verr", radicalImparfait: "voy", participe: "vu", simple: ["vit", "virent"] },
  { verbe: "dire", suite: "la vérité", present: ["dis", "dis", "dit", "disons", "dites", "disent"], radicalFutur: "dir", radicalImparfait: "dis", participe: "dit", simple: ["dit", "dirent"] },
  { verbe: "partir", suite: "en voyage", present: ["pars", "pars", "part", "partons", "partez", "partent"], radicalFutur: "partir", radicalImparfait: "part", participe: "parti", simple: ["partit", "partirent"], avecEtre: true },
  { verbe: "vouloir", suite: "une glace", present: ["veux", "veux", "veut", "voulons", "voulez", "veulent"], radicalFutur: "voudr", radicalImparfait: "voul", participe: "voulu", simple: ["voulut", "voulurent"] },
  { verbe: "pouvoir", suite: "jouer dehors", present: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], radicalFutur: "pourr", radicalImparfait: "pouv", participe: "pu", simple: ["put", "purent"] },
];

const VERBES_CE2 = ["prendre", "venir", "voir", "dire", "vouloir", "pouvoir"];

// « pieges » : seulement des temps impossibles avec le début de phrase, pour garder une seule bonne réponse.
const TEMPS = {
  present: { debut: "En ce moment,", nom: "au <strong>présent</strong>", pieges: ["futur", "imparfait"] },
  futur: { debut: "Demain,", nom: "au <strong>futur</strong>", pieges: ["imparfait", "passe"] },
  imparfait: { debut: "Autrefois, chaque été,", nom: "à l'<strong>imparfait</strong>", pieges: ["futur", "present"] },
  passe: { debut: "Hier,", nom: "au <strong>passé composé</strong>", pieges: ["futur", "present"] },
  passeSimple: { debut: "Ce jour-là,", nom: "au <strong>passé simple</strong>", pieges: ["futur", "imparfait"], personnes: [2, 5] },
  plusQueParfait: { debut: "La veille,", nom: "au <strong>plus-que-parfait</strong>", pieges: ["futur", "present"] },
  conditionnel: { debut: "Si c'était possible,", nom: "au <strong>conditionnel</strong>", pieges: ["present", "futur"] },
};

export function conjuguer(v, temps, personne, accord = "") {
  if (temps === "present") return v.present[personne];
  if (temps === "futur") return v.radicalFutur + FINS.futur[personne];
  if (temps === "imparfait") return v.radicalImparfait + FINS.imparfait[personne];
  if (temps === "conditionnel") return v.radicalFutur + FINS.imparfait[personne];
  if (temps === "passeSimple") return v.simple[personne === 5 ? 1 : 0];
  if (temps === "plusQueParfait") {
    const fin = FINS.imparfait[personne];
    return v.avecEtre ? `ét${fin} ${v.participe}${accord}` : `av${fin} ${v.participe}`;
  }
  return v.avecEtre ? `${ETRE[personne]} ${v.participe}${accord}` : `${AVOIR[personne]} ${v.participe}`;
}

export function lancerConjugaison() {
  elTitre.textContent = "✍️ Conjugaison";
  let verbes = [...REGULIERS, ...IRREGULIERS.slice(0, 2)];
  const diff = getDifficulte();
  let temps = [["present", "futur"], ["present", "futur", "imparfait"], ["present", "futur", "imparfait", "passe"]][diff];
  if (estCM2()) {
    verbes = [...IRREGULIERS, ...TROISIEME_GROUPE];
    temps = ["present", "futur", "imparfait", "passe", "conditionnel", "passeSimple", "plusQueParfait"];
  } else if (estCM1()) {
    verbes = [...REGULIERS, ...IRREGULIERS, ...TROISIEME_GROUPE];
    temps = ["present", "futur", "imparfait", "passe", ...(diff > 0 ? ["passeSimple", "plusQueParfait"] : [])];
  } else if (estCE2()) {
    verbes = [...REGULIERS, ...IRREGULIERS, ...(diff > 0 ? TROISIEME_GROUPE.filter((v) => VERBES_CE2.includes(v.verbe)) : [])];
    temps = diff === 0 ? ["present", "futur", "imparfait"] : ["present", "futur", "imparfait", "passe"];
  }

  const v = tirer(verbes);
  const choisi = tirer(temps);
  const infos = TEMPS[choisi];
  const possibles = SUJETS.filter((s) => (infos.personnes || [s.personne]).includes(s.personne)).filter((s) => s.texte !== "je" || !/^[aeéiou]/.test(conjuguer(v, choisi, 0)));
  const sujet = tirer(possibles);
  const bonne = conjuguer(v, choisi, sujet.personne, sujet.accord);

  const autresPersonnes = melanger(infos.personnes || [0, 1, 2, 3, 4, 5]).map((p) => conjuguer(v, choisi, p, p > 2 ? "s" : ""));
  const autresTemps = infos.pieges.map((t) => conjuguer(v, t, sujet.personne, sujet.accord));
  const sansBonne = (liste) => [...new Set(liste)].filter((m) => m !== bonne);
  const personnes = sansBonne(autresPersonnes);
  const fausses = [...new Set([...personnes.slice(0, 2), ...sansBonne(melanger(autresTemps)), ...personnes])].slice(0, 3);

  elQuestion.innerHTML =
    `<p>Mets <strong>${v.verbe}</strong> ${infos.nom} :</p>` +
    `<p style="font-size:1.3rem;font-weight:600;line-height:1.6">${infos.debut} ${sujet.texte} ` +
    `<span style="background:var(--primaire);color:white;padding:0.1em 0.5em;border-radius:0.4em">___</span> ${v.suite}.</p>`;
  proposerMots(bonne, fausses);
}
