// games-comprehension.js — lire un texte, puis répondre à une question

import { elTitre, elQuestion, getNiveauCourant } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";
import { TEXTES } from "./games-textes.js";

function afficherTexteAvecQuestions({ titre, texte, emoji, questions }) {
  const { q, opts, bonne } = tirer(questions);
  elTitre.textContent = `📖 ${titre}`;
  elQuestion.innerHTML = `
    <div style="background:#fbfbff;border-radius:0.8rem;padding:0.8rem;margin-bottom:0.8rem;border-left:4px solid #6c5ce7;text-align:left">
      <p style="font-size:1rem;line-height:1.6;color:#2d3436;margin:0">${emoji} ${texte}</p>
    </div>
    <p><strong>${q}</strong></p>
  `;
  proposerMots(bonne, opts.filter((o) => o !== bonne));
}

export function lancerComprendreTexte() {
  afficherTexteAvecQuestions(tirer(TEXTES[getNiveauCourant()]));
}

export function lancerComprendreTexteCE2() {
  afficherTexteAvecQuestions(tirer(TEXTES.ce2));
}

export function lancerComprendreTexteCM1() {
  afficherTexteAvecQuestions(tirer(TEXTES.cm1));
}

export function lancerComprendreTexteCM2() {
  afficherTexteAvecQuestions(tirer(TEXTES.cm2));
}
