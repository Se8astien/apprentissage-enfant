// games-groupes.js — jeux proches réunis sous une seule carte du menu

const TOUS = ["cp", "ce1", "ce2", "cm1", "cm2"];
const DES_CE1 = ["ce1", "ce2", "cm1", "cm2"];
const DES_CE2 = ["ce2", "cm1", "cm2"];

// Jeu du menu → { jeu proposé : classes }. Une liste vide : le jeu est déjà contenu dans un autre du groupe.
export const GROUPES = {
  anglais: { anglais: DES_CE1, traduction: DES_CE1 },
  allemand: { allemand: TOUS, traductionAllemand: TOUS },
  espagnol: { espagnol: TOUS, traductionEspagnol: TOUS },
  italien: { italien: TOUS, traductionItalien: TOUS },
  portugais: { portugais: TOUS, traductionPortugais: TOUS },
  strategieMalo: { strategieMalo: DES_CE1, doublesMalo: [], aller10Malo: [], compensationMalo: [], estimationMalo: [] },
  monnaiece1: { monnaiece1: ["ce1", "ce2"], marcheMalin: ["cp", "ce1", "ce2"] },
  probleme: { probleme: DES_CE1, problemesProgressifs: TOUS },
  fractions: { fractions: DES_CE1, fractionsCM: ["cm1", "cm2"], courseFractions: DES_CE2 },
  lectureTexte: {
    lectureTexte: DES_CE2,
    lectureExpress: ["cp", "ce1", "ce2", "cm1"],
    comprehensionAudio: TOUS,
    comprendreTexte: TOUS,
    comprendreTexteCE2: [], comprendreTexteCM1: [], comprendreTexteCM2: [],
  },
  orthopuzzle: {
    orthopuzzle: DES_CE1,
    homophones: DES_CE2,
    homophonesAvances: TOUS,
    orthopuzzleCE1: [], orthopuzzleCE2: [], orthopuzzleCM1: [], orthopuzzleCM2: [],
  },
  conjugaison: { conjugaison: DES_CE1, conjugaisonMission: DES_CE1 },
  ponctuationPuzzle: { ponctuationPuzzle: TOUS, typesPhrases: DES_CE1 },
  amisDesmots: { amisDesmots: TOUS, prefixesSuffixes: DES_CE2 },
  durees: { durees: DES_CE1, horlogeExpress: DES_CE1, chronoDefi: DES_CE1 },
};

const PRINCIPAL = Object.fromEntries(
  Object.entries(GROUPES).flatMap(([principal, variantes]) => Object.keys(variantes).map((id) => [id, principal])),
);

let active = null;

export function jeuPrincipal(jeu) {
  return PRINCIPAL[jeu] || jeu;
}

export function variantesPour(principal, niveau) {
  return Object.entries(GROUPES[principal] || {}).filter(([, niveaux]) => niveaux.includes(niveau)).map(([id]) => id);
}

export function choisirVariante(principal, niveau) {
  const toutes = variantesPour(principal, niveau);
  const autres = toutes.filter((id) => id !== active);
  const liste = autres.length ? autres : toutes;
  active = liste[Math.floor(Math.random() * liste.length)] || principal;
  return active;
}

export function noterVariante(jeu) {
  active = jeu;
}

// Le jeu réellement affiché : sert à donner la bonne aide et la bonne leçon.
export function varianteActive(jeu) {
  return active && jeu && jeuPrincipal(active) === jeuPrincipal(jeu) ? active : jeu;
}
