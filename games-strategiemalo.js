// games-strategiemalo.js — calcul mental : l'astuce montre la méthode, jamais le résultat

import { elTitre, elQuestion, setBonneReponse, afficherChoix, melanger, estCE2, estCM1, estCM2, getDifficulte } from "./app-state.js";
import { apresReponse } from "./app-nav.js";
import { tirer } from "./games-outils.js";

function entre(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function poserCalcul(titre, calcul, astuce, bonne, pieges) {
  elTitre.textContent = titre;
  elQuestion.innerHTML = `
    <p class="equation" style="font-size:2.2rem;font-weight:700;margin:0 0 0.5rem">${calcul} = ?</p>
    <p style="background:#f0eeff;color:#2d3436;border-radius:0.8rem;padding:0.7rem;margin:0">💡 ${astuce}</p>
  `;
  setBonneReponse(bonne);
  const fausses = [...new Set(pieges)].filter((v) => v > 0 && v !== bonne).slice(0, 3);
  afficherChoix(melanger([bonne, ...fausses]), (val, btn) => apresReponse(val, btn, bonne));
}

export function lancerStrategieDoubles() {
  const [min, max] = [[2, 10], [5, 25], [11, 50]][getDifficulte()];
  const n = entre(min, max);
  const astuce = n <= 10
    ? "Les deux nombres sont pareils : c'est un double."
    : `C'est un double. Double d'abord ${Math.floor(n / 10) * 10}${n % 10 ? `, puis double ${n % 10}` : ""}.`;
  poserCalcul("🎯 Les doubles", `${n} + ${n}`, astuce, n * 2, melanger([n * 2 + 1, n * 2 - 1, n * 2 + 2, n * 2 - 2]));
}

export function lancerStrategieAller10() {
  const unite = entre(6, 9);
  const b = entre(11 - unite, 9);
  const a = unite + [0, entre(0, 3), entre(1, 8)][getDifficulte()] * 10;
  const pour10 = 10 - unite;
  const reste = b - pour10;
  const astuce = `Prends ${pour10} pour aller à ${a + pour10}. Il reste ${reste} à ajouter.`;
  poserCalcul("🎯 Aller à la dizaine", `${a} + ${b}`, astuce, a + b, melanger([a + b + 1, a + b - 1, a + b + 10, a + b - 2]));
}

export function lancerStrategieCompensation() {
  const manque = entre(1, getDifficulte() === 0 ? 1 : 2);
  const rond = entre(2, [4, 6, 9][getDifficulte()]) * 10;
  const b = rond - manque;
  if (Math.random() < 0.5) {
    const a = entre(12, 89);
    const bonne = a + b;
    poserCalcul("🎯 Arrondir pour ajouter", `${a} + ${b}`,
      `${b}, c'est presque ${rond}. Ajoute ${rond}, puis enlève ${manque}.`,
      bonne, melanger([a + rond, a + rond + manque, bonne - 10, bonne + 10]));
    return;
  }
  const a = rond + entre(12, 89);
  const bonne = a - b;
  poserCalcul("🎯 Arrondir pour enlever", `${a} − ${b}`,
    `${b}, c'est presque ${rond}. Enlève ${rond}, puis rajoute ${manque}.`,
    bonne, melanger([a - rond, a - rond - manque, bonne - 10, bonne + 10]));
}

export function lancerStrategieEstimation() {
  const manque = entre(1, 3);
  const rond = getDifficulte() === 0 ? entre(2, 9) * 10 : entre(1, 9) * 100;
  const a = rond - manque;
  const b = entre(3, 9);
  const bonne = a * b;
  poserCalcul("🎯 Estimer, puis calculer", `${a} × ${b}`,
    `${a}, c'est presque ${rond}. Calcule ${rond} × ${b}, puis enlève ${manque} × ${b}.`,
    bonne, melanger([rond * b, rond * b - manque, bonne + 10, bonne - 10, rond * b + manque * b]));
}

export function lancerStratégieMalo() {
  if (estCM2()) return tirer([lancerStrategieEstimation, lancerStrategieCompensation])();
  if (estCM1()) return lancerStrategieCompensation();
  if (estCE2()) return tirer([lancerStrategieDoubles, lancerStrategieAller10])();
  return lancerStrategieDoubles();
}
