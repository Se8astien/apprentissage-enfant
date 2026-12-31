import {
  elTitre,
  elQuestion,
  elChoix,
  setBonneReponse,
  getBonneReponse,
  estCE1,
  estCE2,
  estCM1,
  estCM2,
  melanger,
  getDifficulte,
} from "./app-state.js";

import { apresReponse, apresReponseTexte } from "./app-nav.js";
import { proposerMots, tirer } from "./games-outils.js";

const RYTHMES = [
  { motif: "🥁 👏 🥁 👏", bonne: 4, fausses: [3, 5, 6] },
  { motif: "🎵 🎵 ⏸️ 🎵", bonne: 3, fausses: [2, 4, 5] },
  { motif: "👏 👏 👏 ⏸️ 👏", bonne: 4, fausses: [3, 5, 6] },
  { motif: "🥁 ⏸️ 🥁 ⏸️ 🥁", bonne: 3, fausses: [2, 4, 5] },
  { motif: "🎵 🎵 🎵 🎵", bonne: 4, fausses: [3, 5, 6] },
  { motif: "👏 🥁 👏 🥁 👏", bonne: 5, fausses: [3, 4, 6] },
];

const NOTES_ORDRE = ["do", "ré", "mi", "fa", "sol", "la", "si"];

const TEMPOS = [
  { nom: "lent", duree: 1400 },
  { nom: "moyen", duree: 700 },
  { nom: "rapide", duree: 300 },
];

export function lancerRythmeMagique() {
  elTitre.textContent = "🥁 Rythme magique";
  const diff = getDifficulte();
  const pool = diff === 0 ? RYTHMES.slice(0, 4) : diff === 1 ? RYTHMES.slice(0, 5) : RYTHMES;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  setBonneReponse(options.indexOf(item.bonne));
  elQuestion.innerHTML =
    "<p style='font-size:0.92rem;margin-bottom:0.35rem'>Combien de sons y a-t-il ? (⏸️ = silence)</p>" +
    `<p style="font-size:1.45rem;font-weight:700;color:var(--primaire);margin:0">${item.motif}</p>`;
  elChoix.innerHTML = "";
  options.forEach((opt, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = String(opt);
    b.dataset.valeur = String(idx);
    b.addEventListener("click", () => apresReponse(idx, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerNotesMelodie() {
  elTitre.textContent = "🎼 Notes mélodie";
  const diff = getDifficulte();
  const maxIndex = estCM2() ? 6 : estCM1() ? 5 : estCE2() ? 4 : estCE1() ? 3 : 2;
  const questionType = diff === 0 ? "apres" : Math.random() < 0.5 ? "apres" : "avant";
  const rang = Math.floor(Math.random() * maxIndex);
  const [note, bonneNote] = questionType === "apres"
    ? [NOTES_ORDRE[rang], NOTES_ORDRE[rang + 1]]
    : [NOTES_ORDRE[rang + 1], NOTES_ORDRE[rang]];
  const banque = NOTES_ORDRE.slice(0, maxIndex + 1).filter((n) => n !== bonneNote);
  const fausses = melanger(banque).slice(0, 3);
  const options = melanger([bonneNote, ...fausses]);
  setBonneReponse(bonneNote);
  const texteQuestion = questionType === "apres" ? "Quelle note vient après" : "Quelle note vient avant";
  elQuestion.innerHTML =
    `<p style="font-size:0.92rem;margin-bottom:0.35rem">${texteQuestion} <strong>${note}</strong> ?</p>` +
    "<p style='font-size:0.82rem;color:#888;margin:0'>Gammes : do ré mi fa sol la si</p>";
  elChoix.innerHTML = "";
  options.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = opt;
    b.dataset.valeur = opt;
    b.addEventListener("click", () => apresReponseTexte(opt, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerTempoSprint() {
  elTitre.textContent = "🎵 Tempo sprint";
  const tempo = tirer(TEMPOS);
  elQuestion.innerHTML =
    "<p>Regarde le tambour. Il bat comment&nbsp;?</p>" +
    `<span id="tempo-tambour" style="font-size:5rem;line-height:1.3;display:inline-block">🥁</span>`;
  elQuestion.querySelector("#tempo-tambour").animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: 0.15 }, { transform: "scale(1)", offset: 0.4 }, { transform: "scale(1)" }],
    { duration: tempo.duree, iterations: Infinity }
  );
  proposerMots(tempo.nom, TEMPOS.filter((t) => t !== tempo).map((t) => t.nom));
}
