import { elChoix, elQuestion, elTitre, getNiveauCourant, melanger, setBonneReponse } from "./app-state.js";
import { apresReponseTexte } from "./app-nav.js";
import { questionsPour } from "./games-savoirs.js";

export function tirer(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

export function proposerMots(bonne, fausses) {
  setBonneReponse(bonne);
  elChoix.innerHTML = "";
  melanger([bonne, ...fausses]).forEach((mot) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = mot;
    btn.dataset.valeur = mot;
    btn.addEventListener("click", () => apresReponseTexte(mot, btn, bonne));
    elChoix.appendChild(btn);
  });
}

let derniereQuestion = null;

export function poserSavoir(matiere, titre) {
  const item = tirer(questionsPour(matiere, getNiveauCourant()).filter((q) => q !== derniereQuestion));
  derniereQuestion = item;
  elTitre.textContent = titre;
  elQuestion.innerHTML = `<p>${item.q}</p>`;
  proposerMots(item.r, item.autres);
}
