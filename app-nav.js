// app-nav.js — navigation/screens, stars, combo, apresReponse, montrerMenu/Jeu

import { initialiserTamagotchiMenu, rafraichirTamagotchiUI } from "./app-tamagotshi-menu.js";

import {
  elGenre,
  elMenu,
  elJeu,
  elChoix,
  elFeedback,
  elSuivant,
  getJeuCourant,
  setJeuCourant,
  getRepondu,
  setRepondu,
  getBonneReponse,
  setBonneReponse,
  setBadgeVisible,
  estFille,
  estGrand,
  estMinuteurDisponible,
  majGenre,
  sauverFaim,
  lireFaim,
  lireEtoiles,
  lireNomRenard,
  confetti,
  lireAccessoires,
  debloquerAccessoire,
  getNiveauCourant,
  getDifficulte,
  getDifficulteJeu,
  setDifficulteJeu,
  getDiffLabel,
  marquerMaitrise,
  lireMaitrise,
  escapeHtml,
  DIFFICULTE_ICONES,
  DIFFICULTE_LABELS,
  libelleDifficulteProfil,
  getDifficulteProfil,
  piegerFocus,
  revelerSeulEcran,
  syncPrefsDepuisStockage,
  lireChronoJeuActif,
  sauverChronoJeuActif,
  elQuestion,
  sauverDernierJeuMenu,
} from "./app-state.js";

import { texteAccrocheAleatoire } from "./app-accroches.js";
import { rafraichirBarreFunMenu } from "./app-fun-menu.js";

import { track } from "./app-analytics.js";
import { mesurer } from "./app-mesure.js";
import { enregistrerReponse } from "./app-analytics-tracking.js";
import { montrerMenuOuAventureApresRevision } from "./app-aventure.js";
import { signalerReponseDuel, annulerDuelSiActif, duelEnCours } from "./app-duel.js";
import { progresserEte, majEteWidget } from "./app-ete.js";
import { sonBonne, sonMauvaise, sonCombo, sonMission, sonAccessoire } from "./app-sons.js";

import {
  ajouterEtoiles,
  svgRenard,
  getStade,
  mettreAJourMaisonBanner,
  mettreAJourRenardHeader,
} from "./app-renard.js";

import {
  incrementStats,
  progresserMission,
  afficherMissions,
  verifierBadgesStats,
  debloquerBadge,
  afficherNotifBadge,
  BADGES,
} from "./app-gamification.js";

import { varianteActive } from "./games-groupes.js";
import { signalerErreurLecon, reinitialiserLeconJeu, afficherLeconMini } from "./app-lecon-mini.js";
import { getHistoireJeu } from "./app-histoire.js";
import { getMasques } from "./app-params.js";
import { texteDescCarteJeu } from "./app-menu-descriptions.js";

import {
  obtenirExplication,
  obtenirBadgesMaitrise,
  afficherBadgesMaitrise,
  obtenirIndiceAdapte,
  diagnostiquerErreur,
  getMot,
  obtenirQuete,
  obtenirSuggestionTemps,
  getConfigLaboMode,
  creerPalmaresFamille,
} from "./app-improvements.js";

import {
  activerRevisionBloquante,
  getJeuBloque,
  validerRevision,
  genererDashboardParent,
  demarrerQuete,
  avanturetapeQuete,
  completerQuete,
  demarrerChronoSession,
  obtenirTempsSession,
  obtenirMessageTemps,
  creerDuelParent,
  afficherResultatDuel,
  creerInterfaceCreateurJeux,
  creerDashboardStats,
} from "./app-features-advanced.js";

// Re-export confetti so game files can import it from here if desired
export { confetti } from "./app-state.js";

// ── Module-level combo counter (only used in nav) ─────────────────────────────
let comboActuel = 0;
let erreursSerie = 0;
let fatigueActivee = false;
let rattrapageRestant = 0;
let rattrapageDiffOriginale = null;
let questionsDepuisDebutJeu = 0;
let mauvaisesDepuisDebutJeu = 0;
let essaisDepuisEncouragement = 0;
let correctionsDepuisEncouragement = 0;
let derniereQuestionEtaitErreur = false;
let bonnesSession = 0;
let erreursSession = 0;
let indicesSession = 0;
let lecturesSession = 0;
let revisionsSession = 0;
let objectifSession = null;
let objectifSessionAtteint = false;
let lectureFacileActivee = false;
let indiceUtiliseQuestion = false;
let tsQuestionCourante = 0;
const _tempsReponseParJeu = Object.create(null);
let _snapBonnesAuDebutJeu = 0;
let _snapErreursAuDebutJeu = 0;
let _bonnesBarreCourante = 0;
const _BARRE_TAILLE = 5;
let _limitSession = 0;

function _initBarreSession() {
  const dots = document.getElementById("barre-session-dots");
  const barre = document.getElementById("barre-session");
  if (!dots || !barre) return;
  dots.innerHTML = Array.from({ length: _BARRE_TAILLE }, () => '<div class="barre-session-dot"></div>').join("");
  barre.hidden = false;
  _bonnesBarreCourante = 0;
}

function _mettreAJourBarre() {
  const dots = document.getElementById("barre-session-dots");
  if (!dots) return;
  _bonnesBarreCourante++;
  const pos = _bonnesBarreCourante % _BARRE_TAILLE;
  const allDots = dots.querySelectorAll(".barre-session-dot");
  const lapComplete = pos === 0;
  if (lapComplete) {
    allDots.forEach(d => { d.classList.add("pleine"); d.textContent = "⭐"; });
    setTimeout(() => allDots.forEach(d => { d.classList.remove("pleine"); d.textContent = ""; }), 900);
  } else {
    allDots.forEach((d, i) => {
      if (i < pos) { d.classList.add("pleine"); d.textContent = "⭐"; }
      else { d.classList.remove("pleine"); d.textContent = ""; }
    });
  }
}

function _mettreAJourComboBadge() {
  const el = document.getElementById("combo-badge");
  if (!el) return;
  if (comboActuel >= 2) {
    el.textContent = `🔥 ×${comboActuel}`;
    el.hidden = false;
    el.classList.toggle("combo-badge--feu", comboActuel >= 5);
  } else {
    el.hidden = true;
  }
}

export function getStatsSessionJeu() {
  return {
    bonnes: questionsDepuisDebutJeu - mauvaisesDepuisDebutJeu,
    erreurs: mauvaisesDepuisDebutJeu,
    total: questionsDepuisDebutJeu,
    etoiles: Math.max(0, bonnesSession - _snapBonnesAuDebutJeu),
  };
}

export function afficherFinDeJeu(jeu, onRevision, onMenu) {
  const { bonnes, erreurs, total, etoiles } = getStatsSessionJeu();
  if (total === 0) { onMenu(); return; }
  const pct = Math.round((bonnes / total) * 100);
  const msg = pct >= 80 ? "🌟 Excellent !" : pct >= 60 ? "👍 Bien joué !" : "💪 Continue, ça progresse !";
  const hasWrong = getWrongQuestions(jeu)?.length > 0;
  const overlay = document.createElement("div");
  overlay.className = "evolution-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = `
    <div class="evolution-carte fin-jeu-carte">
      <p class="fin-jeu-msg">${msg}</p>
      <div class="fin-jeu-stats">
        <div class="fin-jeu-stat"><span class="fin-jeu-nb fin-jeu-nb--ok">✓ ${bonnes}</span><span class="fin-jeu-lbl">bonnes</span></div>
        <div class="fin-jeu-stat"><span class="fin-jeu-nb fin-jeu-nb--ko">✗ ${erreurs}</span><span class="fin-jeu-lbl">erreurs</span></div>
        <div class="fin-jeu-stat"><span class="fin-jeu-nb fin-jeu-nb--star">+${etoiles} ⭐</span><span class="fin-jeu-lbl">étoiles</span></div>
      </div>
      ${hasWrong ? `<button type="button" class="btn-evolution-fermer" id="fin-jeu-rev">🔁 Revoir mes erreurs</button>` : ""}
      <button type="button" class="${hasWrong ? "btn-revision-non" : "btn-evolution-fermer"}" id="fin-jeu-menu">${hasWrong ? "Plus tard" : "✓ Retour au menu"}</button>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector("#fin-jeu-menu")?.addEventListener("click", () => { overlay.remove(); onMenu(); });
  overlay.querySelector("#fin-jeu-rev")?.addEventListener("click", () => { overlay.remove(); onRevision(); });
}

export function demarrerModeSession(n) {
  _limitSession = n;
}

function jeuActifId() {
  const j = getJeuCourant();
  if (j) return j;
  return document.getElementById("ecran-jeu")?.dataset?.jeuActif || null;
}

function marquerDebutQuestion() {
  tsQuestionCourante = Date.now();
}

function enregistrerTempsReponse(jeu, timeout = false) {
  if (!jeu || !tsQuestionCourante) return 0;
  const brut = Date.now() - tsQuestionCourante;
  const ms = timeout ? Math.max(9000, brut) : Math.max(400, brut);
  if (!_tempsReponseParJeu[jeu]) _tempsReponseParJeu[jeu] = [];
  _tempsReponseParJeu[jeu].push(ms);
  if (_tempsReponseParJeu[jeu].length > 8) _tempsReponseParJeu[jeu].shift();
  return Math.round(ms / 1000); // Return time in seconds for analytics
}

function moyenneTempsReponse(jeu) {
  const arr = _tempsReponseParJeu[jeu];
  if (!arr || !arr.length) return 0;
  const total = arr.reduce((acc, n) => acc + n, 0);
  return Math.round(total / arr.length);
}

function seuilMonteeDifficulte() {
  const base = estGrand() ? 9000 : 12000;
  const diff = getDifficulte();
  return Math.max(6500, base - diff * 800);
}

const LIBELLE_THEME_JEU = {
  maths: "Nombres",
  formes: "Formes",
  temps: "Temps & mesures",
  argent: "Euros",
  avance: "Calcul",
  langage: "Langage",
  cm: "Niveau CM",
  algo: "Logique",
  langues: "Langues",
  monde: "Monde",
  musique: "Musique",
  creatif: "Art",
};

// ── Mode chrono ───────────────────────────────────────────────────────────────
let _chronoTimer = null;
// Plusieurs gestes ou un texte à lire : 30 secondes ne suffisent pas.
const JEUX_LONGS = ["rendMonnaie", "abeille", "phraseOrdre", "lectureTexte"];

function secondesChrono() {
  if (!lireNomRenard()) return 0;
  if (!lireChronoJeuActif()) return 0;
  if (!estMinuteurDisponible()) return 0;
  if (JEUX_LONGS.includes(getJeuCourant())) return 90;
  const base = 30 + Math.min(4, erreursSerie) * 7;
  const max = estGrand() ? 56 : 64;
  return Math.min(max, base);
}

const _CHRONO_R = 18;
const _CHRONO_CIRC = 2 * Math.PI * _CHRONO_R;

function _chronoSvg(reste, total) {
  const frac = Math.max(0, reste / total);
  const offset = _CHRONO_CIRC * (1 - frac);
  const color = reste <= 10 ? "#e17055" : "#6c5ce7";
  return `<svg class="chrono-svg" viewBox="0 0 44 44" aria-hidden="true">
    <circle cx="22" cy="22" r="${_CHRONO_R}" fill="none" stroke="#e0e0e8" stroke-width="4"/>
    <circle cx="22" cy="22" r="${_CHRONO_R}" fill="none" stroke="${color}" stroke-width="4"
      stroke-dasharray="${_CHRONO_CIRC.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
      stroke-linecap="round" transform="rotate(-90 22 22)" class="chrono-arc"/>
  </svg><span class="chrono-sec">${reste}</span>`;
}

function startChrono() {
  const secs = secondesChrono();
  stopChrono();
  majUiBoutonChrono();
  const el = document.getElementById("chrono");
  if (secs <= 0) {
    if (el && estMinuteurDisponible()) {
      el.hidden = false;
      el.innerHTML = `<span class="chrono-sec chrono-libre-txt">∞</span>`;
      el.className = "chrono chrono-libre";
    }
    return;
  }
  if (!el) return;
  el.hidden = false;
  let reste = secs;
  el.innerHTML = _chronoSvg(reste, secs);
  el.className = "chrono chrono-svg-wrap" + (getDifficulte() >= 2 ? " chrono--expert" : "");
  _chronoTimer = setInterval(() => {
    reste--;
    if (reste <= 0) { clearInterval(_chronoTimer); _chronoTimer = null; chronoExpire(); return; }
    el.innerHTML = _chronoSvg(reste, secs);
    if (reste <= 10) el.classList.add("chrono-urgent");
  }, 1000);
}

function stopChrono() {
  if (_chronoTimer) { clearInterval(_chronoTimer); _chronoTimer = null; }
  const el = document.getElementById("chrono");
  if (el) el.hidden = true;
}

function enregistrerErreurQuestion() {
  erreursSession++;
  mauvaisesDepuisDebutJeu++;
  essaisDepuisEncouragement++;
  recompenserCorrectionSiBesoin(false);
}

function chronoExpire() {
  if (getRepondu()) return;
  setRepondu(true);
  stopChrono();
  cacherOutilsQuestion();
  enregistrerTempsReponse(getJeuCourant(), true);
  questionsDepuisDebutJeu++;
  enregistrerErreurQuestion();
  elChoix.querySelectorAll(".btn-choix").forEach(btn => {
    btn.disabled = true;
    if (Number(btn.dataset.valeur) === getBonneReponse() || btn.dataset.valeur === String(getBonneReponse()))
      btn.classList.add("bonne");
  });
  track("question_wrong", { game_name: getJeuCourant(), niveau: getNiveauCourant(), timeout: true });
  sonMauvaise();
  incrementStats(false, getJeuCourant());
  comboActuel = 0;
  elFeedback.textContent = "⏰ Temps écoulé ! Indice : relis doucement la question 👀";
  elFeedback.className = "feedback non";
  afficherAideDouce(getBonneReponse(), { timeout: true });
  montrerExplicationVisuelle(getBonneReponse());
  const jeuErreur = jeuActifId();
  if (jeuErreur) planifierRappelRevision(jeuErreur);
  afficherActionRevision(jeuErreur);
  verifierRappelRevisionEspacee(jeuErreur);
  declencherReactionRenard(false);
  verifierObjectifSession();
  mettreAJourProgressEffort();
  recompenserEffortSiBesoin();
  elSuivant.hidden = false;
}

// ── Mode révision ─────────────────────────────────────────────────────────────
const _wrongByGame = Object.create(null);
const _revisionFileParJeu = Object.create(null);
let _modeRevision = null;

export function getWrongQuestions(jeu) {
  return _wrongByGame[jeu] || [];
}
export function clearWrongQuestions(jeu) {
  delete _wrongByGame[jeu];
  delete _revisionFileParJeu[jeu];
}

function planifierRappelRevision(jeu) {
  if (!jeu || _modeRevision) return;
  const q = questionsDepuisDebutJeu;
  if (!_revisionFileParJeu[jeu]) _revisionFileParJeu[jeu] = [];
  _revisionFileParJeu[jeu].push({ at: q + 5, after: 5 }, { at: q + 15, after: 15 });
  _revisionFileParJeu[jeu].sort((a, b) => a.at - b.at || a.after - b.after);
}

function verifierRappelRevisionEspacee(jeu) {
  if (!jeu || _modeRevision) return;
  const file = _revisionFileParJeu[jeu];
  if (!file || !file.length) return;
  const q = questionsDepuisDebutJeu;
  if (file[0].at > q) return;
  const nb = getWrongQuestions(jeu).length;
  if (nb <= 0) {
    _revisionFileParJeu[jeu] = [];
    return;
  }
  const pulses = [];
  while (file.length && file[0].at <= q) {
    const x = file.shift();
    pulses.push(x.after);
    track("revision_nudge", {
      game_name: jeu,
      niveau: getNiveauCourant(),
      wrong_count: nb,
      after_questions: x.after,
    });
  }
  const apresMin = Math.min(...pulses);
  const apresMax = Math.max(...pulses);
  const detail = apresMin === apresMax
    ? `Il y a quelques questions, tu peux revoir tes difficultés (${apresMin}).`
    : `Petit rappel après ${apresMin} et encore après ${apresMax} questions.`;
  afficherToastSimple(pulses.includes(15) ? "🔁 Rappel révision" : "🔁 Moment révision", detail);
  mettreAJourBoutonRevision(jeu);
  const btn = document.getElementById("btn-reviser-erreurs");
  if (btn) {
    btn.classList.remove("revision-rappel");
    void btn.offsetWidth;
    btn.classList.add("revision-rappel");
  }
}

export function entrerRevision(nomJeu, questions) {
  const qs = [...questions];
  clearWrongQuestions(nomJeu);
  _modeRevision = { jeu: nomJeu, questions: qs, index: 0 };
  setJeuCourant(nomJeu);
  comboActuel = 0;
  rattrapageRestant = 0;
  rattrapageDiffOriginale = null;
  const jeuEl = elJeu || document.getElementById("ecran-jeu");
  if (!jeuEl) return;
  jeuEl.dataset.jeuActif = nomJeu;
  setBadgeVisible(true);
  resetFeedback();
  preparerOutilsQuestion();
  const titre = document.getElementById("jeu-titre");
  if (titre) {
    const carte = document.querySelector(`.carte-jeu[data-jeu="${nomJeu}"]`);
    const cat = carte?.dataset.cat;
    const theme = cat && LIBELLE_THEME_JEU[cat] ? ` · ${LIBELLE_THEME_JEU[cat]}` : "";
    titre.textContent = `🔁 Révision${theme}`;
  }
  revelerSeulEcran(jeuEl);
  _afficherRevision();
}

function _afficherRevision() {
  if (!_modeRevision || _modeRevision.index >= _modeRevision.questions.length) {
    _modeRevision = null;
    revisionsSession++;
    verifierObjectifSession();
    afficherBilanSession(null);
    montrerMenuOuAventureApresRevision(montrerMenu, afficherMissions);
    return;
  }
  const q = _modeRevision.questions[_modeRevision.index];
  const zq = document.getElementById("zone-question");
  if (zq) zq.innerHTML = q.html;
  elChoix.innerHTML = "";
  setBonneReponse(q.bonne);
  q.options.forEach((texte, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.textContent = texte;
    if (q.isText) {
      b.dataset.valeur = texte;
      b.addEventListener("click", () => apresReponseTexte(texte, b, getBonneReponse()));
    } else {
      b.dataset.valeur = String(idx);
      b.addEventListener("click", () => apresReponse(idx, b, getBonneReponse()));
    }
    elChoix.appendChild(b);
  });
  preparerOutilsQuestion();
}

// ── Histoires jeu : vues une fois par session ─────────────────────────────────
const _histoiresVues = new Set();

function afficherHistoireJeu(jeu) {
  if (_histoiresVues.has(jeu) || !lireNomRenard()) return;
  const info = getHistoireJeu(jeu, getNiveauCourant());
  if (!info) return;
  _histoiresVues.add(jeu);

  const stade = getStade(lireEtoiles());
  const nom = lireNomRenard() || "Foxy";
  const texte = info.texte.replace(/\[Nom\]/g, escapeHtml(nom));

  const overlay = document.createElement("div");
  overlay.className = "evolution-overlay";
  overlay.innerHTML = `
    <div class="evolution-carte histoire-intro-carte">
      <p class="histoire-intro-emoji">${info.emoji}</p>
      <p class="evolution-titre">${info.titre.replace(/\[Nom\]/g, escapeHtml(nom))}</p>
      <p class="histoire-intro-texte">${texte}</p>
      <p class="histoire-intro-lecon">💡 ${escapeHtml(leconPourJeu(jeu))}</p>
      <div class="evolution-renard">${svgRenard(stade, 80)}</div>
      <button type="button" class="btn-evolution-fermer">Jouer ! 🎮</button>
    </div>`;
  document.body.appendChild(overlay);
  piegerFocus(overlay);
  stopChrono();
  const prevFocus = document.activeElement;
  let ferme = false;
  const fermer = () => {
    if (ferme) return;
    ferme = true;
    if (getJeuCourant() === jeu && !getRepondu()) startChrono();
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.3s";
    setTimeout(() => { overlay.remove(); if (prevFocus) prevFocus.focus(); tentativeLectureAutoCp(); }, 300);
  };
  overlay.querySelector(".btn-evolution-fermer").addEventListener("click", fermer);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) fermer(); });
}

// ── Anti-répétition : historique des questions par jeu (session) ──────────────
const _histoireQuestions = {};
const HIST_MAX = 10;
const HIST_ESSAIS = 8;

function empreinteQuestion() {
  const el = document.getElementById("zone-question");
  return el ? el.innerHTML.trim() : "";
}

function lancerAvecAntiRepeat(jeu, lanceurs) {
  const hist = _histoireQuestions[jeu] || [];
  let essais = 0;
  let fp;
  do {
    lanceurs[jeu]();
    fp = empreinteQuestion();
    essais++;
  } while (essais < HIST_ESSAIS && hist.includes(fp));
  if (!_histoireQuestions[jeu]) _histoireQuestions[jeu] = [];
  _histoireQuestions[jeu].push(fp);
  if (_histoireQuestions[jeu].length > HIST_MAX) _histoireQuestions[jeu].shift();
  preparerOutilsQuestion();
  injectAccrocheQuestion(jeu);
}

function injectAccrocheQuestion(jeu) {
  if (_modeRevision) return;
  document.getElementById("accroche-contexte")?.remove();
  const t = texteAccrocheAleatoire(jeu);
  if (!t) return;
  const wrap = document.createElement("p");
  wrap.id = "accroche-contexte";
  wrap.className = "accroche-contexte";
  wrap.textContent = t;
  const zq = elQuestion || document.getElementById("zone-question");
  if (!zq) return;
  zq.insertBefore(wrap, zq.firstChild);
}

// ── Messages ──────────────────────────────────────────────────────────────────
function messagesOk() {
  if (estGrand()) return [
    "Excellent !",
    "Très bon travail !",
    "Parfait, continue !",
    "Bien joué !",
    "Tu maîtrises ça !",
    "Bonne réponse !",
  ];
  return estFille()
    ? [
        "Bravo, championne !",
        "Super ! Tu as réussi !",
        "Génial ! Encore une étoile !",
        "Tu es trop forte !",
        "Parfait ! Continue comme ça !",
        "Incroyable ! Quelle championne !",
      ]
    : [
        "Bravo, champion !",
        "Super ! Tu as réussi !",
        "Génial ! Encore une étoile !",
        "Tu es trop fort !",
        "Parfait ! Continue comme ça !",
        "Incroyable ! Quel champion !",
      ];
}

function messagesKo() {
  if (estGrand()) return [
    "Pas tout à fait, réessaie !",
    "Attention, regarde bien…",
    "Presque ! Analyse à nouveau.",
  ];
  return [
    "Pas grave, on réessaie !",
    "Presque ! Regarde bien…",
    "Courage, la prochaine c'est la bonne !",
  ];
}

function libelleBonneReponse(correct) {
  if (correct == null) return "";
  return String(correct);
}

function getAideDouceEl() {
  return document.getElementById("aide-douce");
}

function getOutilsJeuEl() {
  return document.getElementById("outils-jeu");
}

function getEffortProgressEl() {
  return document.getElementById("effort-progress");
}

function getBilanSessionEl() {
  return document.getElementById("bilan-session");
}

function getExplicationVisuelleEl() {
  return document.getElementById("explication-visuelle");
}

function getQuestionTexteLisible() {
  const zq = document.getElementById("zone-question");
  if (!zq) return "";
  return zq.textContent.replace(/\s+/g, " ").trim();
}

function extraireNombresQuestion() {
  const zq = document.getElementById("zone-question");
  if (!zq) return [];
  const raw = zq.textContent.replace(/\s+/g, " ");
  const matches = raw.match(/\d+/g);
  if (!matches) return [];
  return matches.map((s) => parseInt(s, 10)).filter((n) => Number.isFinite(n));
}

function lireTexte(texte, opts = {}) {
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    afficherToastSimple("🔇 Lecture audio indisponible", "Tu peux lire doucement.");
    return false;
  }
  const propre = String(texte || "").replace(/\s+/g, " ").trim();
  if (!propre) return false;
  window.speechSynthesis.cancel();
  const voix = new SpeechSynthesisUtterance(propre);
  voix.lang = "fr-FR";
  const vitesseBase = parseFloat(localStorage.getItem("am-vitesse-lecture") || "1");
  voix.rate = opts.lentement ? vitesseBase * (estGrand() ? 0.82 : 0.78) : vitesseBase * (estGrand() ? 0.98 : 0.9);
  window.speechSynthesis.speak(voix);
  return true;
}

function getTexteJeu(jeu) {
  const carte = jeu ? document.querySelector(`.carte-jeu[data-jeu="${jeu}"]`) : null;
  return carte?.querySelector(".nom-jeu")?.textContent?.trim() || jeu || "ce jeu";
}

function leconPourJeu(jeu) {
  const lecons = {
    compte: "Je compte chaque objet une seule fois, avec mon doigt si besoin.",
    addition: "Pour additionner, je peux partir du plus grand nombre puis avancer.",
    soustraction: "Pour soustraire, j'enlève petit à petit et je regarde ce qui reste.",
    multiplication: "Multiplier, c'est faire des paquets de même taille.",
    division: "Diviser, c'est partager en groupes égaux.",
    donnees: "Je cherche la bonne barre, puis je lis le nombre à gauche.",
    solides: "Je regarde si le solide roule et je compte ses faces plates.",
    hasard: "Je compte les billes de chaque couleur avant de répondre.",
    typesPhrases: "Je lis la phrase : elle raconte, elle demande ou elle ordonne ?",
    prefixesSuffixes: "Je cherche le petit mot caché dans le grand mot.",
    fractions: "Une fraction montre combien de parts d'un même tout on prend.",
    fractionsCM: "Pour comparer des fractions, je regarde le dénominateur et les parts.",
    heure: "La petite aiguille donne l'heure, la grande aiguille donne les minutes.",
    grammaire: "Je cherche d'abord le verbe, puis je regarde les autres mots autour.",
    lecture: "Je regarde l'image, puis je lis le mot doucement.",
    lectureTexte: "Je peux retourner dans le texte pour retrouver l'information.",
    sequence: "Un algorithme se lit étape par étape, dans l'ordre.",
    code: "Je lis chaque ligne du programme, puis je prévois le résultat.",
  };
  return lecons[varianteActive(jeu)] || lecons[jeu] || "Je lis la consigne, je prends mon temps, puis je choisis.";
}

function rappelErreur(jeu) {
  const aides = {
    compte: "Astuce : touche chaque objet une seule fois 🐾",
    addition: "Astuce : commence par les unités 🔢",
    soustraction: "Astuce : retire petit à petit ✋",
    compare: "Astuce : compte les chiffres, puis compare de gauche à droite ⚖️",
    suite: "Astuce : cherche de combien on avance à chaque fois 🔢",
    doubles: "Astuce : c'est le même nombre deux fois 👯",
    moitie: "Astuce : partage en 2 groupes égaux ✂️",
    dizaines: "Astuce : une barre vaut 10, un point vaut 1 📊",
    pairimpair: "Astuce : fais des paires de 2 🟣",
    perlesDorees: "Astuce : compte centaines, dizaines, puis unités 🟡",
    planche100: "Astuce : regarde la ligne et la colonne de la planche 🔢",
    formes: "Astuce : compte les côtés et les sommets 🔷",
    multiplication: "Astuce : pense en paquets égaux 📦",
    division: "Astuce : partage en groupes égaux 🍪",
    donnees: "Astuce : suis le haut de la barre jusqu'au nombre 📊",
    solides: "Astuce : pense à un objet qui a cette forme 🧊",
    hasard: "Astuce : compte les billes de chaque couleur 🎲",
    typesPhrases: "Astuce : regarde la fin de la phrase et les mots « ne … pas » 💬",
    prefixesSuffixes: "Astuce : que change le petit morceau ajouté ? 🧩",
    fractions: "Astuce : compare les parts du même tout 🍕",
    fractionsCM: "Astuce : mets les fractions au même dénominateur si besoin 🍕",
    symetrie: "Astuce : imagine le pli du miroir 🪞",
    perimetre: "Astuce : additionne tous les côtés du tour 🔲",
    angles: "Astuce : compare avec un angle droit 📐",
    calendrier: "Astuce : avance doucement dans les jours ou les mois 📅",
    heure: "Astuce : regarde d'abord la petite aiguille 🕐",
    durees: "Astuce : avance par heures, puis par minutes ⏱️",
    mesures: "Astuce : vérifie l'unité avant de calculer 📏",
    masse: "Astuce : compare les plateaux de la balance ⚖️",
    monnaiecp: "Astuce : additionne d'abord les plus grosses pièces 🪙",
    rendMonnaie: "Astuce : pars du prix et avance jusqu'à l'argent donné 🪙",
    monnaiece1: "Astuce : compte les euros puis les centimes 💶",
    probleme: "Astuce : cherche ce qu'on demande avant de calculer 📖",
    decimaux: "Astuce : regarde bien la virgule ,",
    aires: "Astuce : compte les petits carrés de la surface 📐",
    proportionnalite: "Astuce : cherche le lien entre les deux lignes ⚖️",
    pourcentages: "Astuce : 50%, c'est la moitié ; 25%, c'est le quart %",
    sons: "Astuce : dis le mot tout doucement 🔤",
    syllabes: "Astuce : tape les syllabes dans tes mains 👏",
    lecture: "Astuce : lis lentement chaque mot 📖",
    lecturePhrase: "Astuce : regarde l'image puis lis toute la phrase 🖼️",
    phraseMobile: "Astuce : relis la phrase avec chaque mot possible 📝",
    lectureTexte: "Astuce : retourne chercher l'information dans le texte 📖",
    grammaire: "Astuce : repère d'abord le verbe 🧠",
    homophones: "Astuce : remplace le petit mot pour vérifier 📝",
    synonymes: "Astuce : relis la question. On cherche le même sens, ou le contraire ? 🔁",
    conjugaison: "Astuce : repère la personne puis le temps ✍️",
    anglais: "Astuce : regarde l'image et dis le mot à voix basse 🇬🇧",
    traduction: "Astuce : pense au mot anglais déjà vu 🔤",
    allemand: "Astuce : regarde l'image et répète le mot 🇩🇪",
    traductionAllemand: "Astuce : pense au mot allemand déjà vu 🔤",
    espagnol: "Astuce : regarde l'image et répète le mot 🇪🇸",
    traductionEspagnol: "Astuce : pense au mot espagnol déjà vu 🔤",
    italien: "Astuce : regarde l'image et répète le mot 🇮🇹",
    traductionItalien: "Astuce : pense au mot italien déjà vu 🔤",
    portugais: "Astuce : regarde l'image et répète le mot 🇵🇹",
    traductionPortugais: "Astuce : pense au mot portugais déjà vu 🔤",
    sequence: "Astuce : suis les étapes dans l'ordre 🤖",
    code: "Astuce : lis le programme ligne par ligne 💻",
  };
  return aides[varianteActive(jeu)] || aides[jeu] || "Astuce : prends ton temps et relis 👀";
}

function exempleIndice(jeu) {
  const exemples = {
    addition: "Exemple : 8 + 5 = 8 + 2 + 3, donc 13.",
    soustraction: "Exemple : 14 - 6 = 14 - 4 - 2, donc 8.",
    multiplication: "Exemple : 3 x 4, c'est 3 paquets de 4.",
    division: "Exemple : 12 partage en 3 groupes egaux, cela fait 4.",
    donnees: "Exemple : si la barre monte jusqu'à 6, il y en a 6.",
    solides: "Exemple : une boîte de conserve est un cylindre.",
    hasard: "Exemple : dans un sac de billes bleues, tirer une rouge est impossible.",
    typesPhrases: "Exemple : « Ferme la porte. » donne un ordre.",
    prefixesSuffixes: "Exemple : re + lire = relire, lire encore.",
    fractions: "Exemple : 1/2 est plus grand que 1/4.",
    fractionsCM: "Exemple : 3/6 et 1/2 representent la meme quantite.",
    lecture: "Exemple : lis d'abord la premiere syllabe, puis la seconde.",
    lectureTexte: "Exemple : relis la phrase ou il y a le mot cle de la question.",
    grammaire: "Exemple : dans 'Le chat mange', le verbe est 'mange'.",
    conjugaison: "Exemple : 'nous' appelle souvent la terminaison '-ons'.",
    heure: "Exemple : grande aiguille sur le 6 = et demie.",
    decimaux: "Exemple : 3,4 = 3 unites et 4 dixiemes.",
  };
  return exemples[varianteActive(jeu)] || exemples[jeu] || "Exemple : prends un cas simple, puis applique la meme methode.";
}

function afficherAideDouce(correct, { timeout = false } = {}) {
  const el = getAideDouceEl();
  if (!el) return;
  const bonne = libelleBonneReponse(correct);
  el.hidden = false;
  el.innerHTML = "";

  const titre = document.createElement("p");
  titre.className = "aide-douce-titre";
  titre.textContent = timeout
    ? "Le temps est fini, mais tu peux apprendre."
    : "Bonne tentative, on apprend avec l'erreur.";

  const indice = document.createElement("p");
  indice.className = "aide-douce-indice";
  indice.textContent = rappelErreur(getJeuCourant());

  const reponse = document.createElement("p");
  reponse.className = "aide-douce-reponse";
  reponse.textContent = bonne ? `La bonne réponse était : ${bonne}` : "Regarde la réponse en vert.";

  const encouragement = document.createElement("p");
  encouragement.className = "aide-douce-encouragement";
  encouragement.textContent = estGrand()
    ? "Observe la méthode, puis essaie la suivante."
    : "Respire, regarde bien, puis essaie la suivante avec Foxy.";

  el.append(titre, indice, reponse, encouragement);
}

function montrerExplicationVisuelle(correct, reponseEnfant = null) {
  const el = getExplicationVisuelleEl();
  if (!el) return;
  const jeu = varianteActive(getJeuCourant());
  const question = getQuestionTexteLisible();
  el.innerHTML = "";
  el.hidden = false;

  const titre = document.createElement("p");
  titre.className = "explication-titre";
  titre.textContent = "Regarde la méthode";

  const visuel = document.createElement("div");
  visuel.className = "explication-visuel";
  let detail = "";

  // Try contextual explanation first (#1 improvement)
  if (reponseEnfant !== null && reponseEnfant !== correct) {
    const expli = obtenirExplication(jeu, reponseEnfant, correct);
    if (expli) {
      visuel.innerHTML = expli;
      el.append(titre, visuel);
      const etapes = Array.from(visuel.querySelectorAll("div"))
        .map((d) => d.textContent.trim())
        .filter(Boolean);
      ajouterBoutonPasAPas(el, etapes.join(" : "));
      return;
    }
  }

  const nombres = extraireNombresQuestion();
  if (jeu === "addition" && nombres.length >= 2) {
    const [a, b] = nombres;
    const versDizaine = a % 10 === 0 ? 0 : 10 - (a % 10);
    const utilise = versDizaine > 0 ? Math.min(versDizaine, b) : 0;
    const reste = b - utilise;
    visuel.textContent = `${a} + ${b}  ➜  ${a}+${utilise}${reste > 0 ? `+${reste}` : ""}`;
    detail = reste > 0
      ? `Fais une dizaine d'abord : ${a}+${utilise} puis +${reste}, donc ${correct}.`
      : `${a} puis encore ${b}, cela fait ${correct}.`;
  } else if (jeu === "soustraction" && nombres.length >= 2) {
    const [a, b] = nombres;
    const unite = b % 10;
    const dizaine = b - unite;
    visuel.textContent = `${a} - ${b}  ➜  ${a}-${dizaine}${unite > 0 ? `-${unite}` : ""}`;
    detail = dizaine > 0 && unite > 0
      ? `Enlève d'abord ${dizaine}, puis ${unite}. Il reste ${correct}.`
      : `On part de ${a}, on enlève ${b}. Il reste ${correct}.`;
  } else if (jeu === "fractions" || jeu === "fractionsCM") {
    const fractions = (question.match(/\d+\s*\/\s*\d+/g) || []).slice(0, 2).map((f) => f.replace(/\s+/g, ""));
    visuel.textContent = fractions.length === 2 ? `${fractions[0]}  ⚖️  ${fractions[1]}` : "◼️◼️◻️◻️  ⚖️  ◼️◻️◻️◻️";
    detail = fractions.length === 2
      ? "Compare les parts: plus le dénominateur est grand, plus chaque part est petite."
      : "Compare les parts du même tout avant de choisir.";
  } else if (jeu === "grammaire" || jeu === "conjugaison") {
    visuel.textContent = "Sujet  →  verbe  →  complément";
    detail = "Repère d'abord le verbe, puis regarde les mots autour.";
  } else if (question) {
    visuel.textContent = "👀  →  💡  →  ✅";
    detail = `Relis la consigne doucement. La bonne réponse était ${correct}.`;
  } else {
    visuel.textContent = "💡";
    detail = `La bonne réponse était ${correct}.`;
  }

  const texte = document.createElement("p");
  texte.className = "explication-detail";
  texte.textContent = detail;
  el.append(titre, visuel, texte);

  ajouterBoutonPasAPas(el, detail);
}

// ── Aide visuelle pas à pas avec le renard ────────────────────────────────────
function decouperEnEtapes(detail) {
  return detail
    .split(/(?:,?\s*puis\s+|\.\s+(?=[A-ZÀ-Ü0-9])|\s*:\s*)/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function ajouterBoutonPasAPas(el, detail) {
  const etapes = decouperEnEtapes(detail);
  if (etapes.length < 2) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-pas-a-pas";
  btn.textContent = "🦊 Montre-moi pas à pas";

  const zone = document.createElement("div");
  zone.className = "pas-a-pas-zone";
  zone.hidden = true;

  let index = 0;
  function afficherEtape() {
    zone.innerHTML = "";
    const ligne = document.createElement("p");
    ligne.className = "pas-a-pas-ligne";
    ligne.innerHTML = `<span class="pas-a-pas-renard">🦊</span> <span class="pas-a-pas-texte"></span>`;
    ligne.querySelector(".pas-a-pas-texte").textContent = etapes[index];
    zone.appendChild(ligne);
    void ligne.offsetWidth;
    ligne.classList.add("pas-a-pas-anim");
    btn.textContent = index < etapes.length - 1 ? "🦊 Étape suivante" : "🦊 J'ai compris !";
  }

  btn.addEventListener("click", () => {
    if (zone.hidden) {
      zone.hidden = false;
      index = 0;
      afficherEtape();
      return;
    }
    if (index < etapes.length - 1) {
      index++;
      afficherEtape();
    } else {
      zone.hidden = true;
      index = 0;
      btn.textContent = "🦊 Montre-moi pas à pas";
    }
  });

  el.append(btn, zone);
}

function cacherAideDouce() {
  const el = getAideDouceEl();
  if (!el) return;
  el.hidden = true;
  el.innerHTML = "";
  const explication = getExplicationVisuelleEl();
  if (explication) {
    explication.hidden = true;
    explication.innerHTML = "";
  }
}

function afficherIndiceAvantReponse() {
  if (getRepondu()) return;
  const btnIndice = document.getElementById("btn-indice-question");
  const jeu = getJeuCourant();
  const tentative = indiceUtiliseQuestion ? 2 : 1;

  if (!indiceUtiliseQuestion) {
    indiceUtiliseQuestion = true;
    indicesSession++;
    if (indicesSession >= 5 && debloquerBadge("curieux")) {
      const b = BADGES.find(x => x.id === "curieux");
      if (b) afficherNotifBadge(b);
    }
    const el = getAideDouceEl();
    if (!el) return;
    el.hidden = false;
    el.innerHTML = "";
    const titre = document.createElement("p");
    titre.className = "aide-douce-titre";
    titre.textContent = "Petit coup de pouce";
    const indice = document.createElement("p");
    indice.className = "aide-douce-indice";
    // #5 - Use adaptive hints based on attempt
    indice.textContent = obtenirIndiceAdapte(varianteActive(jeu), tentative) || rappelErreur(jeu);
    const encouragement = document.createElement("p");
    encouragement.className = "aide-douce-encouragement";
    encouragement.textContent = estGrand()
      ? "Utilise l'indice, puis choisis ta réponse."
      : "Tu peux prendre ton temps, puis choisir.";
    el.append(titre, indice, encouragement);
    if (btnIndice) btnIndice.textContent = "💡 Indice ++";
    track("hint_used", { game_name: jeu, niveau: getNiveauCourant(), level: 1 });
    return;
  }
  const el = getAideDouceEl();
  if (!el) return;
  el.hidden = false;
  el.innerHTML = "";
  const titre = document.createElement("p");
  titre.className = "aide-douce-titre";
  titre.textContent = "Indice guide";
  const indice = document.createElement("p");
  indice.className = "aide-douce-indice";
  indice.textContent = obtenirIndiceAdapte(varianteActive(jeu), 2) || rappelErreur(jeu);
  const exemple = document.createElement("p");
  exemple.className = "aide-douce-reponse";
  exemple.textContent = exempleIndice(jeu);
  const encouragement = document.createElement("p");
  encouragement.className = "aide-douce-encouragement";
  encouragement.textContent = estGrand()
    ? "Refais la methode avec ta question."
    : "Essaie pareil avec ta question.";
  el.append(titre, indice, exemple, encouragement);
  if (btnIndice) btnIndice.textContent = "💡 Indice guide";
  track("hint_level_2", { game_name: jeu, niveau: getNiveauCourant(), level: 2 });
}

function lireQuestion() {
  const texte = getQuestionTexteLisible();
  if (!texte) return;
  if (lireTexte(texte)) {
    lecturesSession++;
    track("question_read_aloud", { game_name: getJeuCourant(), niveau: getNiveauCourant() });
  }
}

function lireQuestionLentement() {
  const niveau = getNiveauCourant();
  if (niveau !== "cp" && niveau !== "ce1") return;
  const texte = getQuestionTexteLisible();
  if (!texte) return;
  if (lireTexte(texte, { lentement: true })) {
    lecturesSession++;
    track("read_slow", { game_name: getJeuCourant(), niveau });
  }
}

function tentativeLectureAutoCp() {
  if (getNiveauCourant() !== "cp") return;
  if (localStorage.getItem("am-lecture-auto-cp") === "0") return;
  if (_modeRevision) return;
  if (getRepondu()) return;
  if (!getQuestionTexteLisible()) return;
  requestAnimationFrame(() => {
    if (getRepondu() || document.querySelector(".histoire-intro-carte")) return;
    lireQuestion();
  });
}

function lireTexteCourt(texte, source) {
  if (!texte) return;
  if (lireTexte(texte)) {
    lecturesSession++;
    if (lecturesSession >= 5 && debloquerBadge("narrateur")) {
      const b = BADGES.find(x => x.id === "narrateur");
      if (b) afficherNotifBadge(b);
    }
    track("text_read_aloud", { game_name: getJeuCourant(), niveau: getNiveauCourant(), source });
  }
}

export function afficherToastSimple(titre, detail) {
  const app = document.querySelector(".app");
  if (!app) return;
  const toast = document.createElement("div");
  toast.className = "toast-progression";
  const span = document.createElement("span");
  span.textContent = titre;
  const strong = document.createElement("strong");
  strong.textContent = detail;
  toast.append(span, strong);
  app.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function debloquerAccessoireEffort(id, message) {
  if (lireAccessoires().includes(id)) return;
  debloquerAccessoire(id);
  sonAccessoire();
  mettreAJourRenardHeader();
  afficherToastSimple(message, "Va voir le dressing de ton renard.");
}

function mettreAJourProgressEffort() {
  const el = getEffortProgressEl();
  if (!el) return;
  const total = questionsDepuisDebutJeu + mauvaisesDepuisDebutJeu;
  if (total <= 0) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.hidden = false;
  const effort = Math.min(5, total);
  el.textContent = `🌱 Effort ${effort}/5`;
}

function recompenserEffortSiBesoin() {
  if (essaisDepuisEncouragement < 5) return;
  essaisDepuisEncouragement = 0;
  ajouterEtoiles(1);
  const missEffort = progresserMission("etoiles");
  if (missEffort.length) {
    sonMission();
    setTimeout(() => confetti({ tier: "burst" }), 260);
  }
  debloquerAccessoireEffort("medaille-effort", "🏅 Médaille d'effort débloquée !");
  afficherToastSimple("🌱 Bel effort !", "+1 étoile pour ta persévérance");
  if (debloquerBadge("perseverant")) {
    const b = BADGES.find(x => x.id === "perseverant");
    if (b) afficherNotifBadge(b);
  }
  track("effort_reward", {
    game_name: getJeuCourant(),
    niveau: getNiveauCourant(),
    questions: questionsDepuisDebutJeu,
    errors: mauvaisesDepuisDebutJeu,
  });
}

function recompenserCorrectionSiBesoin(correct) {
  if (!correct) {
    derniereQuestionEtaitErreur = true;
    return;
  }
  if (!derniereQuestionEtaitErreur) return;
  derniereQuestionEtaitErreur = false;
  correctionsDepuisEncouragement++;
  if (correctionsDepuisEncouragement < 2) return;
  correctionsDepuisEncouragement = 0;
  debloquerAccessoireEffort("cape-courage", "🦸 Cape courage débloquée !");
  afficherToastSimple("💪 Erreur corrigée !", "Tu as continué après une difficulté");
  track("error_recovered", { game_name: getJeuCourant(), niveau: getNiveauCourant() });
}

function verifierObjectifSession() {
  if (!objectifSession || objectifSessionAtteint) return;
  const atteint =
    (objectifSession === "etoiles3" && bonnesSession >= 3) ||
    (objectifSession === "revision" && revisionsSession >= 1) ||
    (objectifSession === "questions5" && (bonnesSession + erreursSession) >= 5);
  if (!atteint) return;
  objectifSessionAtteint = true;
  afficherToastSimple("🎯 Objectif réussi !", "Tu peux continuer ou faire une pause.");
  if (debloquerBadge("objectif")) {
    const b = BADGES.find(x => x.id === "objectif");
    if (b) afficherNotifBadge(b);
  }
  track("session_goal_reached", { goal: objectifSession, niveau: getNiveauCourant() });
}

function afficherBilanSession(recapJeuCle) {
  const el = getBilanSessionEl();
  if (!el) return;
  const total = bonnesSession + erreursSession;
  if (total <= 0 && indicesSession <= 0 && revisionsSession <= 0) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  el.innerHTML = "";
  const titre = document.createElement("p");
  titre.className = "bilan-session-titre";
  titre.textContent = "Bravo pour ta session !";
  const stats = document.createElement("p");
  stats.className = "bilan-session-stats";
  stats.textContent = `${total} question${total > 1 ? "s" : ""} · ${indicesSession} indice${indicesSession > 1 ? "s" : ""} · ${revisionsSession} révision${revisionsSession > 1 ? "s" : ""}`;
  const fragSuivants = [];
  if (recapJeuCle) {
    const bPartie = Math.max(0, bonnesSession - _snapBonnesAuDebutJeu);
    const ePartie = Math.max(0, erreursSession - _snapErreursAuDebutJeu);
    if (bPartie + ePartie > 0) {
      const recap = document.createElement("p");
      recap.className = "bilan-session-recap";
      const nomJ = escapeHtml(getTexteJeu(recapJeuCle));
      recap.innerHTML = ePartie > 0
        ? `<strong>${nomJ}</strong> : ${bPartie} réussite${bPartie > 1 ? "s" : ""}, ${ePartie} question${ePartie > 1 ? "s" : ""} à mieux faire. Continue comme ça !`
        : `<strong>${nomJ}</strong> : ${bPartie} réussite${bPartie > 1 ? "s" : ""}. Super travail !`;
      fragSuivants.push(recap);
    }
  }
  const encouragement = document.createElement("p");
  encouragement.className = "bilan-session-texte";
  encouragement.textContent = objectifSessionAtteint
    ? "Objectif atteint, Foxy est fier de toi."
    : "Tu as appris en essayant, c'est déjà une réussite.";
  el.append(titre, stats, ...fragSuivants, encouragement);
}

function mettreAJourObjectifSession() {
  const box = document.getElementById("objectif-session");
  if (!box) return;
  box.hidden = !!objectifSession;
}

function choisirObjectifSession(goal) {
  objectifSession = goal;
  objectifSessionAtteint = false;
  mettreAJourObjectifSession();
  const labels = {
    etoiles3: "Gagner 3 étoiles",
    questions5: "Faire 5 questions",
    revision: "Revoir mes erreurs",
  };
  afficherToastSimple("🎯 Objectif choisi", labels[goal] || "Je joue tranquillement");
  track("session_goal_selected", { goal, niveau: getNiveauCourant() });
}

function brancherObjectifSession() {
  const box = document.getElementById("objectif-session");
  if (!box || box.dataset.amGoalBound === "1") return;
  box.dataset.amGoalBound = "1";
  box.querySelectorAll("[data-objectif]").forEach((btn) => {
    btn.addEventListener("click", () => choisirObjectifSession(btn.dataset.objectif));
  });
}

function appliquerLectureFacile() {
  const jeuEl = elJeu || document.getElementById("ecran-jeu");
  if (jeuEl) jeuEl.classList.toggle("lecture-facile", lectureFacileActivee);
  const btn = document.getElementById("btn-lecture-facile");
  if (btn) {
    btn.setAttribute("aria-pressed", lectureFacileActivee ? "true" : "false");
    btn.setAttribute(
      "aria-label",
      lectureFacileActivee
        ? "Lecture facile activée : texte plus grand"
        : "Activer la lecture facile : texte plus grand dans les jeux",
    );
  }
}

function basculerLectureFacile() {
  lectureFacileActivee = !lectureFacileActivee;
  appliquerLectureFacile();
  if (lectureFacileActivee && debloquerBadge("lecture_facile")) {
    const b = BADGES.find(x => x.id === "lecture_facile");
    if (b) afficherNotifBadge(b);
  }
  track("easy_reading_toggle", { active: lectureFacileActivee, niveau: getNiveauCourant() });
}

function preparerOutilsQuestion() {
  indiceUtiliseQuestion = false;
  cacherAideDouce();
  basculerPanneauAides(false);
  brancherOutilsQuestion();
  mettreAJourProgressEffort();
  mettreAJourBoutonRevision();
  appliquerLectureFacile();
  marquerDebutQuestion();
  const btnIndice = document.getElementById("btn-indice-question");
  if (btnIndice) btnIndice.textContent = "💡 Indice";
  tentativeLectureAutoCp();
}

function lancerRevisionDepuisBouton(jeu) {
  const questions = getWrongQuestions(jeu);
  if (!jeu || questions.length === 0) return;
  track("revision_started", { game_name: jeu, niveau: getNiveauCourant(), wrong_count: questions.length, source: "inline" });
  const btn = document.getElementById("btn-reviser-erreurs");
  if (btn) btn.hidden = true;
  debloquerAccessoireEffort("sac-aventure", "🎒 Sac d'aventure débloqué !");
  entrerRevision(jeu, questions);
  if (debloquerBadge("revision")) {
    const b = BADGES.find(x => x.id === "revision");
    if (b) afficherNotifBadge(b);
  }
}

export function proposerRevisionSiErreurs(jeu, onRetourMenu) {
  const questions = getWrongQuestions(jeu);
  if (!jeu || questions.length === 0) return false;
  const overlay = document.createElement("div");
  overlay.className = "evolution-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "revision-exit-dialog-titre");
  overlay.innerHTML = `
    <div class="evolution-carte">
      <p style="font-size:2rem;margin:0">🔁</p>
      <p id="revision-exit-dialog-titre" class="evolution-titre">Tu as ${questions.length} question${questions.length > 1 ? "s" : ""} à revoir</p>
      <p class="evolution-msg">On les reprend doucement ?</p>
      <button type="button" class="btn-evolution-fermer" id="revision-oui">Oui, je m'entraîne 💪</button>
      <button type="button" class="btn-revision-non" id="revision-non">Plus tard</button>
    </div>`;
  document.body.appendChild(overlay);
  piegerFocus(overlay);
  document.getElementById("revision-oui").addEventListener("click", () => {
    track("revision_started", { game_name: jeu, niveau: getNiveauCourant(), wrong_count: questions.length, source: "exit" });
    overlay.remove();
    debloquerAccessoireEffort("sac-aventure", "🎒 Sac d'aventure débloqué !");
    entrerRevision(jeu, questions);
    if (debloquerBadge("revision")) {
      const b = BADGES.find(x => x.id === "revision");
      if (b) afficherNotifBadge(b);
    }
  });
  document.getElementById("revision-non").addEventListener("click", () => {
    track("revision_declined", { game_name: jeu, niveau: getNiveauCourant(), wrong_count: questions.length });
    clearWrongQuestions(jeu);
    overlay.remove();
    if (onRetourMenu) onRetourMenu();
  });
  // Sauvegarder les jeux faibles pour la révision du lendemain
  try {
    const statsQ = JSON.parse(localStorage.getItem("stats-questions") || "{}");
    const jeuxFaibles = Object.entries(statsQ)
      .filter(([, s]) => s.total >= 5 && Math.round((s.bonnes / s.total) * 100) < 65)
      .map(([jeu]) => jeu)
      .slice(0, 3);
    if (jeuxFaibles.length) {
      localStorage.setItem("am-revision-demain", JSON.stringify({
        date: new Date().toISOString().slice(0, 10),
        jeux: jeuxFaibles,
      }));
    }
  } catch { /* ignore */ }
  return true;
}

function mettreAJourBoutonRevision(jeuCible) {
  const btn = document.getElementById("btn-reviser-erreurs");
  if (!btn) return;
  const jeu = jeuCible !== undefined ? jeuCible : jeuActifId();
  const nb = jeu ? getWrongQuestions(jeu).length : 0;
  btn.hidden = nb <= 0 || !!_modeRevision;
  btn.textContent = nb > 0 ? `🔁 Revoir ${nb} question${nb > 1 ? "s" : ""}` : "🔁 Revoir mes erreurs";
  btn.setAttribute("aria-label", nb > 0 ? `Revoir ${nb} question${nb > 1 ? "s" : ""} difficile${nb > 1 ? "s" : ""}` : "Revoir mes erreurs");
  if (btn.dataset.amRevisionBound !== "1") {
    btn.dataset.amRevisionBound = "1";
    btn.addEventListener("click", () => lancerRevisionDepuisBouton(getJeuCourant()));
  }
}

function afficherActionRevision(jeu) {
  const j = jeu || jeuActifId();
  if (!j || _modeRevision) return;
  mettreAJourBoutonRevision(j);
  const nb = getWrongQuestions(j).length;
  if (nb <= 0) return;
  afficherToastSimple("🔁 Tu pourras t'entraîner", "Le bouton Revoir garde tes questions difficiles.");
}

function brancherAudioChoix() {
  elChoix.querySelectorAll(".btn-choix").forEach((btn) => {
    if (btn.dataset.amReadChoiceBound === "1") return;
    btn.dataset.amReadChoiceBound = "1";
    const texte = btn.textContent.trim();
    btn.setAttribute("aria-label", `${texte}. Entrée pour répondre.`);
    btn.addEventListener("contextmenu", (ev) => {
      ev.preventDefault();
      lireTexteCourt(texte, "choice_context");
    });
  });
}

function basculerPanneauAides(ouvert) {
  const btn = document.getElementById("btn-aide-jeu");
  const panneau = document.getElementById("aides-jeu");
  if (!btn || !panneau) return;
  panneau.hidden = !ouvert;
  btn.setAttribute("aria-expanded", ouvert ? "true" : "false");
  if (ouvert) panneau.scrollIntoView({ block: "nearest" });
}

function retirerToasts() {
  document.querySelectorAll(".toast-progression").forEach((t) => t.remove());
}

function brancherOutilsQuestion() {
  const outils = getOutilsJeuEl();
  if (!outils) return;
  outils.hidden = false;
  const btnAide = document.getElementById("btn-aide-jeu");
  if (btnAide && btnAide.dataset.amAideBound !== "1") {
    btnAide.dataset.amAideBound = "1";
    btnAide.addEventListener("click", () => {
      basculerPanneauAides(btnAide.getAttribute("aria-expanded") !== "true");
    });
  }
  const btnIndice = document.getElementById("btn-indice-question");
  if (btnIndice && btnIndice.dataset.amHintBound !== "1") {
    btnIndice.dataset.amHintBound = "1";
    btnIndice.addEventListener("click", afficherIndiceAvantReponse);
  }
  const btnLire = document.getElementById("btn-lire-question");
  if (btnLire && btnLire.dataset.amReadBound !== "1") {
    btnLire.dataset.amReadBound = "1";
    btnLire.addEventListener("click", lireQuestion);
  }
  const btnLireLentement = document.getElementById("btn-lire-lentement");
  if (btnLireLentement) {
    btnLireLentement.hidden = !(getNiveauCourant() === "cp" || getNiveauCourant() === "ce1");
    if (btnLireLentement.dataset.amReadSlowBound !== "1") {
      btnLireLentement.dataset.amReadSlowBound = "1";
      btnLireLentement.addEventListener("click", lireQuestionLentement);
    }
  }
  brancherAudioChoix();
  const btnLectureFacile = document.getElementById("btn-lecture-facile");
  if (btnLectureFacile) {
    if (btnLectureFacile.dataset.amEasyReadBound !== "1") {
      btnLectureFacile.dataset.amEasyReadBound = "1";
      btnLectureFacile.addEventListener("click", basculerLectureFacile);
    }
  }
  const btnRappel = document.getElementById("btn-rappel-lecon");
  if (btnRappel) {
    btnRappel.hidden = false;
    if (btnRappel.dataset.amRappelBound !== "1") {
      btnRappel.dataset.amRappelBound = "1";
      btnRappel.addEventListener("click", () => afficherLeconMini(getJeuCourant()));
    }
  }
}

function cacherOutilsQuestion() {
  const outils = getOutilsJeuEl();
  if (outils) outils.hidden = true;
}

function tenterModeFatigue() {
  const jeu = getJeuCourant();
  if (!jeu || fatigueActivee || erreursSerie < 3) return;
  const diff = getDifficulteJeu(jeu);
  if (diff <= 0) return;
  setDifficulteJeu(jeu, diff - 1);
  fatigueActivee = true;
  const app = document.querySelector(".app");
  if (!app) return;
  const toast = document.createElement("div");
  toast.className = "toast-progression";
  toast.innerHTML = "<span>💛 Pause douceur activée</span><strong>Niveau allégé</strong>";
  app.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

function activerMiniRattrapage() {
  const jeu = getJeuCourant();
  if (!jeu || rattrapageRestant > 0) return;
  rattrapageRestant = 2;
  const diff = getDifficulteJeu(jeu);
  let to = diff;
  if (!fatigueActivee && diff > 0) {
    rattrapageDiffOriginale = diff;
    to = diff - 1;
    setDifficulteJeu(jeu, to);
  } else {
    rattrapageDiffOriginale = null;
  }
  track("mini_rattrapage_start", {
    game_name: jeu,
    niveau: getNiveauCourant(),
    from: diff,
    to,
    questions: 2,
  });
}

function finaliserMiniRattrapage() {
  const jeu = getJeuCourant();
  if (!jeu || rattrapageRestant > 0) return;
  if (rattrapageDiffOriginale !== null) {
    setDifficulteJeu(jeu, rattrapageDiffOriginale);
  }
  track("mini_rattrapage_end", {
    game_name: jeu,
    niveau: getNiveauCourant(),
    restored_to: rattrapageDiffOriginale !== null ? rattrapageDiffOriginale : getDifficulteJeu(jeu),
  });
  rattrapageDiffOriginale = null;
}

// ── Reaction renard ───────────────────────────────────────────────────────────
function volerEtoile(depuisEl) {
  const cible = document.querySelector(".score-global");
  if (!cible || !depuisEl) return;
  const r1 = depuisEl.getBoundingClientRect();
  const r2 = cible.getBoundingClientRect();
  if (!r1.width || !r2.width) return;
  const star = document.createElement("span");
  star.className = "etoile-volante";
  star.textContent = "⭐";
  star.style.left = `${r1.left + r1.width / 2}px`;
  star.style.top = `${r1.top + r1.height / 2}px`;
  document.body.appendChild(star);
  requestAnimationFrame(() => {
    const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2);
    const dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2);
    star.style.transform = `translate(${dx}px, ${dy}px) scale(0.45)`;
    star.style.opacity = "0.25";
  });
  setTimeout(() => star.remove(), 900);
}

function flashEcranJeu(ok) {
  if (!elJeu) return;
  elJeu.classList.remove("jeu-flash-ok", "jeu-flash-non");
  void elJeu.offsetWidth;
  elJeu.classList.add(ok ? "jeu-flash-ok" : "jeu-flash-non");
  setTimeout(() => elJeu.classList.remove("jeu-flash-ok", "jeu-flash-non"), 750);
}

function declencherReactionRenard(correct) {
  flashEcranJeu(correct);
  const el = document.getElementById("renard-reaction");
  if (!el) return;
  el.hidden = false;
  el.className = "renard-reaction";
  const stade = getStade(lireEtoiles());
  const bulle = correct
    ? (estGrand() ? "Bravo !" : "Ouais ! 🎉")
    : (estGrand() ? "Presque bon." : "Tu y es presque !");
  el.innerHTML = `<div class="renard-bulle">${bulle}</div>${svgRenard(stade, 72)}`;
  void el.offsetWidth;
  el.classList.add(correct ? "visible" : "encourage");
  setTimeout(() => { el.hidden = true; el.className = "renard-reaction"; }, 2000);
}

// ── Combo ─────────────────────────────────────────────────────────────────────
function declencherCombo(nb, onFermer) {
  const bonus = nb >= 10 ? 3 : 1;
  ajouterEtoiles(bonus);
  const nom  = lireNomRenard() || "Foxy";
  const stade = getStade(lireEtoiles());
  const overlay = document.createElement("div");
  overlay.className = "evolution-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "combo-dialog-titre");
  overlay.innerHTML = `
    <div class="evolution-carte combo-carte">
      <div class="evolution-renard">${svgRenard(stade, 100)}</div>
      <p id="combo-dialog-titre" class="combo-flamme">${nb >= 10 ? "🔥🔥 COMBO ×10 ! 🔥🔥" : "🔥 COMBO ×5 !"}</p>
      <p class="evolution-titre">${escapeHtml(nom)} est fier de toi !</p>
      <p class="evolution-msg">+${bonus} ⭐ bonus !</p>
      <button type="button" class="btn-evolution-fermer">Super !</button>
    </div>`;
  document.body.appendChild(overlay);
  piegerFocus(overlay);
  const prevFocusCombo = document.activeElement;
  confetti({ tier: "burst" });
  sonCombo();
  track("combo_reached", { game_name: getJeuCourant(), niveau: getNiveauCourant(), combo: nb });
  if (nb >= 5) {
    const mCombo = progresserMission("combo5");
    afficherMissions();
    if (mCombo.length) {
      sonMission();
      setTimeout(() => confetti(estGrand() ? { tier: "sparkle", sobre: true } : { tier: "sparkle" }), 450);
    }
    if (debloquerBadge("combo5")) { const b = BADGES.find(x => x.id === "combo5"); if (b) afficherNotifBadge(b); }
  }
  if (nb >= 10) {
    if (debloquerBadge("combo10")) { const b = BADGES.find(x => x.id === "combo10"); if (b) afficherNotifBadge(b); }
  }
  if (comboActuel >= 20) {
    if (debloquerBadge("combo20")) { const b = BADGES.find(x => x.id === "combo20"); if (b) afficherNotifBadge(b); }
  }
  const fermer = () => {
    overlay.remove();
    if (prevFocusCombo) prevFocusCombo.focus();
    if (onFermer) onFermer();
  };
  overlay.querySelector(".btn-evolution-fermer").addEventListener("click", fermer);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) fermer(); });
}

function _afficherDiagnosticSelf() {
  const zone = document.getElementById("zone-choix");
  if (!zone) return;
  const existant = zone.querySelector(".diagnostic-self");
  if (existant) return;

  const wrap = document.createElement("div");
  wrap.className = "diagnostic-self";
  wrap.style.cssText = "margin-top:1rem;padding:0.8rem 1rem;background:#fff8e1;border-left:4px solid #ffc107;border-radius:0.5rem;font-size:0.95rem;";
  wrap.innerHTML = `<p style="margin:0 0 0.6rem;font-weight:700;">🤔 Qu'est-ce qui s'est passé ?</p>
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
      ${[["lecture","J'ai mal lu 👀"],["methode","Je ne savais pas comment faire 🤷"],["calcul","Je me suis trompé en calculant 🔢"],["fatigue","Je suis fatigué(e) 😴"]].map(([k,l]) =>
        `<button data-diag="${k}" style="padding:0.4rem 0.8rem;border:2px solid #ffc107;border-radius:2rem;background:white;cursor:pointer;font-size:0.85rem;">${l}</button>`
      ).join("")}
    </div>`;

  wrap.querySelectorAll && setTimeout(() => {
    wrap.querySelectorAll("button[data-diag]").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.diag;
        try {
          const jeu = getJeuCourant();
          const raw = JSON.parse(localStorage.getItem("diag-erreurs") || "{}");
          if (!raw[jeu]) raw[jeu] = {};
          raw[jeu][type] = (raw[jeu][type] || 0) + 1;
          localStorage.setItem("diag-erreurs", JSON.stringify(raw));
        } catch { /* ignore */ }
        wrap.innerHTML = `<p style="margin:0;color:#666;">Merci ${type === "fatigue" ? "— tu peux faire une pause 🌿" : "— continue, tu apprends !"}</p>`;
        track("error_self_diag", { game_name: getJeuCourant(), type });
      });
    });
  }, 0);

  zone.appendChild(wrap);
}

function _verifierBonusEspacement(jeuId) {
  if (!jeuId) return false;
  try {
    const raw = localStorage.getItem("stats-questions");
    if (!raw || /^\d+$/.test(raw.trim())) return false;
    const perJeu = JSON.parse(raw);
    const s = perJeu[jeuId];
    if (!s || !s.derniereVisite) return false;
    return (Date.now() - s.derniereVisite) >= 48 * 60 * 60 * 1000;
  } catch { return false; }
}

// ── Reset feedback ────────────────────────────────────────────────────────────
export function resetFeedback() {
  if (elFeedback) {
    elFeedback.textContent = "";
    elFeedback.className = "feedback";
    const badgesEl = elFeedback.parentNode?.querySelector("[data-maitrise-badges]");
    if (badgesEl) badgesEl.remove();
  }
  cacherAideDouce();
  document.getElementById("indice-graduel")?.remove();
  if (elSuivant) elSuivant.hidden = true;
  setRepondu(false);
}

// ── apresReponse (implémentation commune) ─────────────────────────────────────
function _apresReponseImpl(choix, bouton, correct, isText) {
  if (getRepondu()) return;
  setRepondu(true);
  stopChrono();
  cacherOutilsQuestion();
  const tempsReponse = enregistrerTempsReponse(getJeuCourant(), false);
  questionsDepuisDebutJeu++;

  // Enregistrer pour analytics pilote
  const estCorrect = isText ? choix === String(correct) : choix === correct;
  enregistrerReponse(estCorrect, tempsReponse, getJeuCourant());
  const boutons = elChoix.querySelectorAll(".btn-choix");
  boutons.forEach((btn) => {
    btn.disabled = true;
    const estBonne = isText
      ? btn.dataset.valeur === String(correct)
      : Number(btn.dataset.valeur) === correct;
    if (estBonne) btn.classList.add("bonne");
  });
  if (choix !== correct) bouton.classList.add("mauvaise");

  if (choix === correct) {
    bonnesSession++;
    comboActuel++;
    erreursSerie = 0;
    recompenserCorrectionSiBesoin(true);
    track("question_correct", { game_name: getJeuCourant(), niveau: getNiveauCourant(), combo: comboActuel });
    const ok = messagesOk();
    elFeedback.textContent = (estGrand() ? "Correct — " : "✓ ") + ok[Math.floor(Math.random() * ok.length)];
    elFeedback.className = "feedback";
    void elFeedback.offsetWidth;
    elFeedback.className = "feedback ok";
    _mettreAJourBarre();
    _mettreAJourComboBadge();
    const bonusEspacement = _verifierBonusEspacement(getJeuCourant());
    const surprise = !bonusEspacement && Math.random() < 0.08;
    ajouterEtoiles(bonusEspacement || surprise ? 2 : 1);
    if (bonusEspacement) {
      elFeedback.textContent += " ⭐ Bonus révision !";
    } else if (surprise) {
      elFeedback.textContent += " 🎁 Surprise ! +1 étoile bonus";
      track("surprise_bonus", { game_name: getJeuCourant(), niveau: getNiveauCourant() });
    }
    sauverFaim(lireFaim() + 5);
    volerEtoile(bouton);
    confetti(surprise ? { tier: "burst" } : (estGrand() ? { tier: "sparkle", sobre: true } : { tier: "sparkle" }));
    sonBonne(comboActuel);
    declencherReactionRenard(true);
    incrementStats(true, getJeuCourant());
    progresserEte();
    const missOk = [
      ...progresserMission("bonnes"),
      ...progresserMission("etoiles"),
      ...progresserMission("jeux", getJeuCourant()),
      ...progresserMission("focus_jeu", getJeuCourant()),
    ];
    afficherMissions();
    if (missOk.length) {
      sonMission();
      setTimeout(() => confetti({ tier: "burst" }), 320);
    }
    const newBadges = verifierBadgesStats();
    newBadges.forEach(id => { const b = BADGES.find(x => x.id === id); if (b) afficherNotifBadge(b); });
    if (comboActuel % 10 === 0) {
      declencherCombo(10, () => {
        marquerMaitrise(getJeuCourant(), getDifficulte());
        gererProgressionDifficulte();
        if (getDifficulte() === 2) {
          if (debloquerBadge("diff_expert")) { const b = BADGES.find(x => x.id === "diff_expert"); if (b) afficherNotifBadge(b); }
        }
      });
    } else if (comboActuel === 5) {
      declencherCombo(5);
    }

    // #2 - Show mastery badges if earned
    const jeuCible = getJeuCourant();
    const tauxReussite = questionsDepuisDebutJeu > 0
      ? Math.round(((questionsDepuisDebutJeu - mauvaisesDepuisDebutJeu) / questionsDepuisDebutJeu) * 100)
      : 100;
    const jeuStats = { bonnes: comboActuel, tempsMoyen: Math.round((moyenneTempsReponse(jeuCible) || 0) / 1000), tauxReussite };
    const badgesHTML = afficherBadgesMaitrise(jeuStats);
    if (badgesHTML && elFeedback) {
      const badgesEl = document.createElement("div");
      badgesEl.dataset.maitriseBadges = "true";
      badgesEl.innerHTML = badgesHTML;
      elFeedback.parentNode?.insertBefore(badgesEl, elFeedback.nextSibling);
    }
  } else {
    const idJeuErreur = jeuActifId();
    erreursSession++;
    erreursSerie++;
    if (!duelEnCours()) signalerErreurLecon(getJeuCourant());
    mauvaisesDepuisDebutJeu++;
    essaisDepuisEncouragement++;
    recompenserCorrectionSiBesoin(false);
    if (!_modeRevision && idJeuErreur) {
      if (!_wrongByGame[idJeuErreur]) _wrongByGame[idJeuErreur] = [];
      const _zq = document.getElementById("zone-question");
      _wrongByGame[idJeuErreur].push({ html: _zq ? _zq.innerHTML : "", bonne: correct, isText, options: [...elChoix.querySelectorAll(".btn-choix")].map(b => b.textContent.trim()) });
      planifierRappelRevision(idJeuErreur);
    }
    track("question_wrong", { game_name: getJeuCourant(), niveau: getNiveauCourant() });
    incrementStats(false, getJeuCourant());
    sonMauvaise();
    comboActuel = 0;
    _mettreAJourComboBadge();
    const ko = messagesKo();
    const base = ko[Math.floor(Math.random() * ko.length)];
    const message = erreursSerie >= 2 ? `${base} ${rappelErreur(getJeuCourant())}` : base;
    elFeedback.textContent = `✗ ${message}`;
    elFeedback.className = "feedback";
    void elFeedback.offsetWidth;
    elFeedback.className = "feedback non";
    if (erreursSerie === 2) {
      activerMiniRattrapage();
      elFeedback.textContent += " Mini entraînement : 2 questions faciles 💡";
    }
    afficherAideDouce(correct);
    montrerExplicationVisuelle(correct, choix);
    if (erreursSerie === 2) _afficherDiagnosticSelf();
    afficherActionRevision(idJeuErreur);
    verifierRappelRevisionEspacee(idJeuErreur);
    declencherReactionRenard(false);
    tenterModeFatigue();

    // #10 - Error diagnostics for parents/teachers
    const jeuEval = getJeuCourant();
    const diagnostic = diagnostiquerErreur(jeuEval, choix, correct, essaisDepuisEncouragement);
    if (diagnostic) {
      track("error_diagnostic", { game_name: jeuEval, niveau: getNiveauCourant(), type: diagnostic.type });
    }
  }
  signalerReponseDuel(estCorrect);
  verifierRappelRevisionEspacee(jeuActifId());
  verifierObjectifSession();
  mettreAJourProgressEffort();
  recompenserEffortSiBesoin();
  if (rattrapageRestant > 0) {
    rattrapageRestant--;
    finaliserMiniRattrapage();
  }
  if (estCorrect) {
    elSuivant.hidden = false;
  } else {
    setTimeout(() => { elSuivant.hidden = false; }, 2500);
  }
}

export function apresReponse(choix, bouton, correct) {
  _apresReponseImpl(choix, bouton, correct, false);
}

export function apresReponseTexte(choix, bouton, correct) {
  _apresReponseImpl(choix, bouton, correct, true);
}

// ── Progression de difficulté ─────────────────────────────────────────────────
function gererProgressionDifficulte() {
  const jeu = getJeuCourant();
  const diff = getDifficulteJeu(jeu);
  const tempsMoyen = moyenneTempsReponse(jeu);
  const seuil = seuilMonteeDifficulte();
  if (diff < 2) {
    if (tempsMoyen > seuil) {
      afficherToastSimple("🧭 On consolide", "Encore quelques questions avant d'augmenter la difficulté.");
      return;
    }
    setDifficulteJeu(jeu, diff + 1);
    track("difficulty_up", { game_name: jeu, niveau: getNiveauCourant(), from: diff, to: diff + 1 });
    afficherToastDifficulte();
    const badge = document.getElementById("diff-badge");
    if (badge) { badge.hidden = false; badge.textContent = getDiffLabel(); badge.classList.add("diff-pulse"); setTimeout(() => badge.classList.remove("diff-pulse"), 1200); }
  } else {
    proposerClasseSuivante();
  }
}

function afficherToastDifficulte() {
  const app = document.querySelector(".app");
  if (!app) return;
  const toast = document.createElement("div");
  toast.className = "toast-progression";
  toast.innerHTML = estGrand()
    ? `<span>Tu passes en mode expert pour ce jeu.</span><strong>${getDiffLabel()}</strong>`
    : `<span>🎉 Tu passes en mode Ninja !</span><strong>${getDiffLabel()}</strong>`;
  app.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function proposerClasseSuivante() {
  const suivantNom = { cp: "CE1 🚀", ce1: "CE2 ⭐", ce2: "CM1 🌟", cm1: "CM2 🏆", cm2: null }[getNiveauCourant()];
  if (!suivantNom) { confetti({ tier: "burst" }); return; }
  const modal = document.getElementById("modal-classe-suivante");
  const nomEl = document.getElementById("modal-classe-nom");
  if (modal && nomEl) {
    nomEl.textContent = suivantNom;
    modal.hidden = false;
    window.dispatchEvent(new CustomEvent("classe-suivante:ouverte"));
  }
}

// ── Filtrage jeux par niveau (programme EN) ───────────────────────────────────
function filtrerJeuxParNiveau() {
  const n = getNiveauCourant();
  const masques = getMasques();
  let sectionCourante = null;
  let sectionVisible = false;
  document.querySelectorAll(".grille-jeux > *").forEach(el => {
    if (el.classList.contains("grille-section")) {
      if (sectionCourante) sectionCourante.hidden = !sectionVisible;
      sectionCourante = el;
      sectionVisible = false;
    } else if (el.classList.contains("carte-jeu")) {
      const niveaux = (el.dataset.niveaux || "cp ce1 ce2 cm1 cm2").split(" ");
      const visible = niveaux.includes(n) && !masques.includes(el.dataset.jeu);
      el.hidden = !visible;
      if (visible) sectionVisible = true;
    }
  });
  if (sectionCourante) sectionCourante.hidden = !sectionVisible;
}

export function synchroniserAffichageMenu() {
  syncPrefsDepuisStockage();
  majGenre();
  mettreAJourMaisonBanner();
  const diffProfilEl = document.getElementById("btn-changer-rythme");
  if (diffProfilEl) {
    diffProfilEl.textContent = libelleDifficulteProfil();
    const nomsRythme = ["Débutant", "Normal", "Expert"];
    diffProfilEl.setAttribute(
      "aria-label",
      `Ton rythme : ${nomsRythme[getDifficulteProfil()]}. Touche pour changer.`,
    );
  }
  const detailClasseEl = document.getElementById("btn-classe-menu-detail");
  if (detailClasseEl) {
    const niveau = getNiveauCourant().toUpperCase();
    const nomsRythme = ["Débutant", "Normal", "Expert"];
    detailClasseEl.textContent = `${niveau} · ${nomsRythme[getDifficulteProfil()]}`;
  }
  document.querySelectorAll(".niveau-btn").forEach((btn) => {
    const actif = btn.dataset.niveau === getNiveauCourant();
    btn.classList.toggle("actif", actif);
    btn.setAttribute("aria-pressed", actif ? "true" : "false");
  });
  filtrerJeuxParNiveau();
  const nivMenu = getNiveauCourant();
  document.querySelectorAll(".carte-jeu[data-jeu]").forEach((btn) => {
    const jeu = btn.dataset.jeu;
    const descEl = btn.querySelector(".desc-jeu");
    if (descEl) {
      const d = texteDescCarteJeu(jeu, nivMenu);
      if (d) descEl.textContent = d;
    }
    const m = lireMaitrise(jeu);
    const n = m.filter(Boolean).length;

    let starsEl = btn.querySelector(".maitrise-stars");
    if (!starsEl) { starsEl = document.createElement("span"); starsEl.className = "maitrise-stars"; btn.appendChild(starsEl); }
    starsEl.textContent = n > 0 ? "★".repeat(n) + "☆".repeat(3 - n) : "";

    let diffEl = btn.querySelector(".carte-diff-badge");
    if (!diffEl) { diffEl = document.createElement("span"); diffEl.className = "carte-diff-badge"; btn.appendChild(diffEl); }
    const d = getDifficulteJeu(jeu);
    diffEl.textContent = DIFFICULTE_ICONES[d];
    diffEl.title = DIFFICULTE_LABELS[d].replace(/^[^\s]+\s/, "");

    btn.classList.toggle("jeu-maitrise", n === 3);
  });
  majUiBoutonChrono();
  rafraichirBarreFunMenu();
  window.dispatchEvent(new CustomEvent("menu:synchronise"));
}

export function majUiBoutonChrono() {
  const btn = document.getElementById("btn-chrono");
  if (!btn) return;
  syncPrefsDepuisStockage();
  const chronoOk = estMinuteurDisponible();
  btn.hidden = !chronoOk;
  if (!chronoOk) return;
  const on = lireChronoJeuActif();
  const symEl = btn.querySelector(".header-chrono-symbole");
  const labelEl = btn.querySelector(".header-chrono-label");
  const sym = on ? "⏱️" : "∞";
  if (symEl) symEl.textContent = sym;
  if (labelEl) labelEl.textContent = on ? "Chrono" : "Zen";
  btn.dataset.chronoEtat = on ? "limite" : "libre";
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.setAttribute(
    "aria-label",
    on
      ? "Mode chrono activé. Appuie pour passer en mode zen sans limite de temps."
      : "Mode zen activé, sans limite de temps. Appuie pour remettre le chrono.",
  );
  btn.title = on
    ? "Mode chrono : réponds avant la fin. Appuie ici pour jouer tranquillement."
    : "Mode zen : prends tout ton temps. Appuie ici pour remettre le chrono.";
}

export function reglerMinuteurPourEnfant(actif) {
  syncPrefsDepuisStockage();
  if (!estMinuteurDisponible()) return;
  sauverChronoJeuActif(!!actif);
  if (!lireChronoJeuActif()) stopChrono();
  majUiBoutonChrono();
}

export function basculerMinuteurViaHeader() {
  syncPrefsDepuisStockage();
  if (!estMinuteurDisponible()) return false;
  const next = !lireChronoJeuActif();
  sauverChronoJeuActif(next);
  if (!next) stopChrono();
  majUiBoutonChrono();
  return true;
}

export function brancherBoutonChronoMenu() {
  const btn = document.getElementById("btn-chrono");
  if (!btn || btn.dataset.amChronoBound === "1") return;
  btn.dataset.amChronoBound = "1";
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    basculerMinuteurViaHeader();
  });
}

// ── montrerMenu ───────────────────────────────────────────────────────────────
export function montrerMenu() {
  const menu = elMenu || document.getElementById("ecran-menu");
  if (!menu) return;
  const jeuQuitte = jeuActifId() || getJeuCourant();
  if (jeuQuitte) sauverDernierJeuMenu(jeuQuitte);
  annulerDuelSiActif();
  syncPrefsDepuisStockage();
  resetFeedback();
  stopChrono();
  cacherOutilsQuestion();
  _modeRevision = null;
  _limitSession = 0;
  rattrapageRestant = 0;
  rattrapageDiffOriginale = null;
  const ecranJeuData = document.getElementById("ecran-jeu");
  if (ecranJeuData) delete ecranJeuData.dataset.jeuActif;
  setJeuCourant(null);
  setBadgeVisible(false);
  const modal = document.getElementById("modal-classe-suivante");
  if (modal) modal.hidden = true;
  revelerSeulEcran(menu);
  initialiserTamagotchiMenu();
  rafraichirTamagotchiUI();
  synchroniserAffichageMenu();
  brancherObjectifSession();
  mettreAJourObjectifSession();
  afficherBilanSession(jeuQuitte);
  majEteWidget();
}

// ── montrerJeu ────────────────────────────────────────────────────────────────
export function montrerJeu(nom, lanceurs) {
  const jeu = elJeu || document.getElementById("ecran-jeu");
  if (!jeu || !nom || !lanceurs || typeof lanceurs[nom] !== "function") return;
  retirerToasts();
  setJeuCourant(nom);
  mesurer("partie", { jeu: nom, niveau: getNiveauCourant() });
  jeu.dataset.jeuActif = nom;
  comboActuel = 0;
  erreursSerie = 0;
  fatigueActivee = false;
  rattrapageRestant = 0;
  rattrapageDiffOriginale = null;
  questionsDepuisDebutJeu = 0;
  mauvaisesDepuisDebutJeu = 0;
  essaisDepuisEncouragement = 0;
  correctionsDepuisEncouragement = 0;
  derniereQuestionEtaitErreur = false;
  reinitialiserLeconJeu(nom);
  delete _revisionFileParJeu[nom];
  _initBarreSession();
  _mettreAJourComboBadge();
  _snapBonnesAuDebutJeu = bonnesSession;
  _snapErreursAuDebutJeu = erreursSession;
  revelerSeulEcran(jeu);
  window.scrollTo({ top: 0, behavior: "instant" });
  setBadgeVisible(true);
  const diffBadge = document.getElementById("diff-badge");
  if (diffBadge) { diffBadge.hidden = false; diffBadge.textContent = getDiffLabel(); }
  resetFeedback();
  _histoireQuestions[nom] = [];
  lancerAvecAntiRepeat(nom, lanceurs);
  startChrono();
  demarrerChronoSession(); // #7 - Start session timer for pedagogical insights
  afficherHistoireJeu(nom);
}

// ── questionSuivante ──────────────────────────────────────────────────────────
export function questionSuivante(lanceurs) {
  retirerToasts();
  resetFeedback();
  if (_modeRevision) {
    _modeRevision.index++;
    _afficherRevision();
    return;
  }
  if (_limitSession > 0 && questionsDepuisDebutJeu >= _limitSession) {
    const jeuFin = getJeuCourant();
    _limitSession = 0;
    afficherFinDeJeu(jeuFin, () => {
      if (!proposerRevisionSiErreurs(jeuFin, montrerMenu)) montrerMenu();
    }, montrerMenu);
    return;
  }
  const jeu = getJeuCourant();
  if (jeu && lanceurs[jeu]) {
    const zq = document.getElementById("zone-question");
    if (zq) { zq.classList.remove("q-entree"); void zq.offsetWidth; }
    lancerAvecAntiRepeat(jeu, lanceurs);
    if (zq) zq.classList.add("q-entree");
    startChrono();
  }
}
