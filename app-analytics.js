import { mesurer } from "./app-mesure.js";

const COMPTEURS = {
  question_correct: "bonne",
  question_wrong: "erreur",
  hint_used: "indice",
  duel_start: "duel",
};

export function track(eventName, params = {}) {
  const compteur = COMPTEURS[eventName];
  if (compteur) mesurer(compteur, { jeu: params.game_name, niveau: params.niveau });
}
