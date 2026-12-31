// app-regroupement.js — réunit la progression des jeux regroupés. Rejoué à chaque ouverture, sans effet la deuxième fois.

import { GROUPES, jeuPrincipal } from "./games-groupes.js";

function lire(stockage, cle, valide) {
  try {
    const v = JSON.parse(stockage.getItem(cle) || "null");
    return valide(v) ? v : null;
  } catch { return null; }
}

const estObjet = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const sansDoublon = (liste) => [...new Set(liste.map(jeuPrincipal))];
const entier = (v) => parseInt(v, 10) || 0;

function reunirMaitrise(stockage, principal, absorbes) {
  const listes = [principal, ...absorbes].map((id) => lire(stockage, "maitrise-" + id, Array.isArray) || []);
  const somme = [0, 1, 2].map((i) => listes.some((l) => l[i]));
  if (somme.some((v, i) => v && !listes[0][i])) stockage.setItem("maitrise-" + principal, JSON.stringify(somme));
}

function reprendreDifficulte(stockage, principal, absorbes) {
  if (stockage.getItem("diff-jeu-" + principal) !== null) return;
  const niveaux = absorbes.map((id) => stockage.getItem("diff-jeu-" + id)).filter((v) => /^[012]$/.test(v ?? ""));
  if (niveaux.length) stockage.setItem("diff-jeu-" + principal, niveaux.sort()[0]);
}

function reunirStats(stockage) {
  const stats = lire(stockage, "stats-questions", estObjet);
  if (!stats) return;
  let change = false;
  for (const [jeu, s] of Object.entries(stats)) {
    const principal = jeuPrincipal(jeu);
    if (principal === jeu) continue;
    if (estObjet(s)) {
      const cible = estObjet(stats[principal]) ? stats[principal] : { bonnes: 0, total: 0 };
      stats[principal] = {
        ...cible,
        bonnes: entier(cible.bonnes) + entier(s.bonnes),
        total: entier(cible.total) + entier(s.total),
        derniereVisite: Math.max(cible.derniereVisite || 0, s.derniereVisite || 0),
      };
    }
    delete stats[jeu];
    change = true;
  }
  if (change) stockage.setItem("stats-questions", JSON.stringify(stats));
}

function reunirMasques(stockage) {
  const masques = lire(stockage, "jeux-masques", Array.isArray);
  if (!masques?.some((id) => jeuPrincipal(id) !== id)) return;
  const gardes = masques.filter((id) => !GROUPES[jeuPrincipal(id)]);
  for (const [principal, variantes] of Object.entries(GROUPES)) {
    const jouables = Object.keys(variantes).filter((id) => variantes[id].length);
    if (jouables.every((id) => masques.includes(id))) gardes.push(principal);
  }
  stockage.setItem("jeux-masques", JSON.stringify(gardes));
}

export function regrouperProgression(stockage) {
  for (const [principal, variantes] of Object.entries(GROUPES)) {
    const absorbes = Object.keys(variantes).filter((id) => id !== principal);
    reunirMaitrise(stockage, principal, absorbes);
    reprendreDifficulte(stockage, principal, absorbes);
  }
  reunirStats(stockage);
  reunirMasques(stockage);

  const recents = lire(stockage, "am-jeux-recents", Array.isArray);
  if (recents) stockage.setItem("am-jeux-recents", JSON.stringify(sansDoublon(recents)));

  const revision = lire(stockage, "am-revision-demain", estObjet);
  if (Array.isArray(revision?.jeux)) {
    stockage.setItem("am-revision-demain", JSON.stringify({ ...revision, jeux: sansDoublon(revision.jeux) }));
  }

  const jour = lire(stockage, "missions-jour", estObjet);
  if (Array.isArray(jour?.missions)) {
    const missions = jour.missions.map((m) => (m?.jeuId ? { ...m, jeuId: jeuPrincipal(m.jeuId) } : m));
    stockage.setItem("missions-jour", JSON.stringify({ ...jour, missions }));
  }
}

if (typeof document !== "undefined") {
  try { regrouperProgression(localStorage); } catch { /* stockage indisponible */ }
}
