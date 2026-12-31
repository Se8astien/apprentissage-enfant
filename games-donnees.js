// games-donnees.js — lire un tableau ou un graphique en barres

import {
  afficherChoix, elQuestion, elTitre, estCE1, estCE2, estCM1, estCM2,
  getBonneReponse, getDifficulte, melanger, propositionsAvecBonne, setBonneReponse,
} from "./app-state.js";
import { apresReponse } from "./app-nav.js";
import { avecDe } from "./games-nombres.js";
import { proposerMots, tirer } from "./games-outils.js";

const SUJETS = [
  { titre: "Les fruits préférés de la classe", objet: "votes", pasMax: 2, question: "Quel fruit a le {s} de votes ?", noms: ["Pomme", "Banane", "Fraise", "Poire", "Cerise"] },
  { titre: "Les livres lus par chaque enfant", objet: "livres", pasMax: 2, question: "Qui a lu le {s} de livres ?", noms: ["Léa", "Tom", "Zoé", "Malo", "Inès"] },
  { titre: "Les animaux de la ferme", objet: "animaux", pasMax: 20, question: "De quels animaux y a-t-il le {s} ?", noms: ["Poules", "Vaches", "Moutons", "Lapins", "Canards"] },
  { titre: "Les billes de chaque enfant", objet: "billes", pasMax: 20, question: "Qui a le {s} de billes ?", noms: ["Hugo", "Emma", "Sami", "Lina", "Paul"] },
  { titre: "Les visiteurs du musée", objet: "visiteurs", question: "Quel jour y a-t-il le {s} de visiteurs ?", noms: ["Lundi", "Mardi", "Jeudi", "Vendredi", "Samedi"] },
  { titre: "Les habitants de chaque village", objet: "habitants", question: "Quel village a le {s} d'habitants ?", pasMin: 20, noms: ["Valmer", "Belval", "Lunel", "Boisjoli", "Sorel"] },
  { titre: "Les arbres plantés par chaque ville", objet: "arbres", question: "Quelle ville a planté le {s} d'arbres ?", pasMin: 10, noms: ["Brest", "Nancy", "Dijon", "Nîmes", "Tours"] },
];

function tableau({ titre, noms, valeurs }) {
  const lignes = noms.map((n, i) =>
    `<tr><th scope="row" style="text-align:left;padding:0.2rem 0.9rem">${n}</th><td style="padding:0.2rem 0.9rem;font-weight:700">${valeurs[i]}</td></tr>`).join("");
  return `<table class="donnees-tableau"><caption>${titre}</caption><tbody>${lignes}</tbody></table>`;
}

function graphique({ titre, noms, valeurs, pas }) {
  const haut = pas * Math.ceil(Math.max(...valeurs) / pas);
  const y = (v) => 175 - (v / haut) * 145;
  const largeur = 250 / noms.length;
  let svg = "";
  for (let v = 0; v <= haut; v += pas) {
    svg += `<line x1="50" x2="305" y1="${y(v)}" y2="${y(v)}" stroke="#d9d6e3" stroke-width="1"/>` +
      `<text x="44" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#2d3436">${v}</text>`;
  }
  noms.forEach((n, i) => {
    const x = 55 + i * largeur;
    svg += `<path d="M${x + 8} 175 V${y(valeurs[i]) + 4} q0 -4 4 -4 H${x + largeur - 12} q4 0 4 4 V175 Z" fill="#6c5ce7"/>` +
      `<text x="${x + largeur / 2}" y="193" text-anchor="middle" font-size="12" fill="#2d3436">${n}</text>`;
  });
  return `<p style="margin:0;font-weight:700">${titre}</p>` +
    `<svg class="donnees-graphique" viewBox="0 0 310 200" role="img" aria-label="Graphique en barres : ${titre}">${svg}</svg>`;
}

function reglages(diff) {
  if (estCM2()) return { pas: [50, 100, 200][diff], nb: 5, questions: ["combien", "ecart", "total", "somme"] };
  if (estCM1()) return { pas: [20, 50, 100][diff], nb: 4, questions: ["combien", "ecart", "total"] };
  if (estCE2()) return { pas: [10, 10, 20][diff], nb: 4, questions: ["combien", "ecart", "total", "moins"] };
  if (estCE1()) return { pas: [1, 2, 10][diff], nb: 4, questions: ["combien", "plus", "moins", "ecart"] };
  return { pas: 1, nb: 3, questions: diff === 0 ? ["combien", "plus"] : ["combien", "plus", "moins"] };
}

export function lancerDonnees() {
  elTitre.textContent = "📊 Tableaux et graphiques";
  const { pas, nb, questions } = reglages(getDifficulte());
  const sujet = tirer(SUJETS.filter((s) => pas <= (s.pasMax || Infinity) && pas >= (s.pasMin || 1)));
  const noms = sujet.titre.includes("visiteurs") ? sujet.noms.slice(0, nb) : melanger(sujet.noms).slice(0, nb);
  // Valeurs toutes différentes : il n'y a jamais deux « plus grands ».
  const valeurs = melanger([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, nb).map((v) => v * pas);
  const donnees = { titre: sujet.titre, noms, valeurs, pas };
  const dessin = Math.random() < 0.65 ? graphique(donnees) : tableau(donnees);
  const de = avecDe(sujet.objet);
  const type = tirer(questions);
  const poser = (texte) => { elQuestion.innerHTML = `${dessin}<p><strong>${texte}</strong></p>`; };

  if (type === "plus" || type === "moins") {
    const cible = type === "plus" ? Math.max(...valeurs) : Math.min(...valeurs);
    const bonne = noms[valeurs.indexOf(cible)];
    poser(sujet.question.replace("{s}", type));
    proposerMots(bonne, noms.filter((n) => n !== bonne));
    return;
  }

  const [i, j] = melanger(noms.map((_, k) => k));
  let bonne;
  if (type === "combien") {
    bonne = valeurs[i];
    poser(`${noms[i]} : combien ${de} ?`);
  } else if (type === "ecart") {
    const [g, p] = valeurs[i] > valeurs[j] ? [i, j] : [j, i];
    bonne = valeurs[g] - valeurs[p];
    poser(`${noms[g]} et ${noms[p]} : quel est l'écart ?`);
  } else if (type === "total") {
    bonne = valeurs[i] + valeurs[j];
    poser(`${noms[i]} et ${noms[j]} : combien ${de} en tout ?`);
  } else {
    bonne = valeurs.reduce((a, b) => a + b, 0);
    poser(`Combien ${de} en tout, avec les ${nb} nombres ?`);
  }
  setBonneReponse(bonne);
  const rang = bonne / pas;
  const props = propositionsAvecBonne(rang, Math.max(1, rang - 3), rang + 3, 3).map((v) => v * pas);
  afficherChoix(props, (val, btn) => apresReponse(val, btn, getBonneReponse()));
}
