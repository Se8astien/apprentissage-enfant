// app-conseils.js — choix des jeux mis en avant (onglet « Pour toi » et bouton Jouer)

export const NB_CONSEILS = 8;
const MIN_REPONSES = 5;
const SEUIL_FRAGILE = 0.65;

export const CONSEILS_PAR_NIVEAU = {
  cp: ["addition", "sons", "compte", "lecture", "formes", "soustraction", "syllabes", "abeille", "heure", "rythmeMagique"],
  ce1: ["addition", "lecturePhrase", "soustraction", "conjugaison", "rendMonnaie", "multiplication", "orthopuzzle", "heure", "abeille", "anglais", "formes"],
  ce2: ["multiplication", "lectureTexte", "fractions", "conjugaison", "rendMonnaie", "division", "homophones", "heure", "abeille", "anglais", "sciences"],
  cm1: ["decimaux", "lectureTexte", "fractionsCM", "conjugaison", "aires", "homophones", "probleme", "abeille", "anglais", "geographie"],
  cm2: ["proportionnalite", "lectureTexte", "pourcentages", "conjugaison", "fractionsCM", "homophones", "probleme", "code", "anglais", "histoire"],
};

function jeuxFragiles(stats, disponibles) {
  return Object.entries(stats || {})
    .filter(([jeu, s]) => disponibles.includes(jeu) && s?.total >= MIN_REPONSES && s.bonnes / s.total < SEUIL_FRAGILE)
    .sort(([, a], [, b]) => a.bonnes / a.total - b.bonnes / b.total)
    .map(([jeu]) => jeu);
}

export function jeuLePlusFragile(stats, disponibles) {
  return jeuxFragiles(stats, disponibles)[0] || null;
}

export function choisirJeuxConseilles({ niveau, disponibles, stats = {} }) {
  const base = CONSEILS_PAR_NIVEAU[niveau] || CONSEILS_PAR_NIVEAU.cp;
  const ordre = [...jeuxFragiles(stats, disponibles).slice(0, 2), ...base, ...disponibles];
  return [...new Set(ordre)].filter((jeu) => disponibles.includes(jeu)).slice(0, NB_CONSEILS);
}

export function choisirJeuDuJour(conseils, dernierJeu, numeroJour, prioritaire = null) {
  if (!conseils.length) return null;
  if (prioritaire && prioritaire !== dernierJeu) return prioritaire;
  const candidats = conseils.filter((jeu) => jeu !== dernierJeu);
  const liste = candidats.length ? candidats : conseils;
  return liste[numeroJour % liste.length];
}
