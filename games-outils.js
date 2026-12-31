import { elChoix, melanger, setBonneReponse } from "./app-state.js";
import { apresReponseTexte } from "./app-nav.js";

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
