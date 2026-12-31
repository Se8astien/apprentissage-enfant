// games-p2.js — Phase 2 Games (7 experimental games)
// VocabRéseaux, ProblèmesProgressifs, LectureExpress, HomophonesAvancés, PonctuationPuzzle, AmisDesmots, CompréhensionAudio

import {
  elTitre,
  elQuestion,
  elChoix,
  getNiveauCourant,
  getDifficulte,
  estCE1,
  estCE2,
  estCM1,
  estCM2,
  estGrand,
  getBonneReponse,
  setBonneReponse,
  getRepondu,
  setRepondu,
  melanger,
  propositionsAvecBonne,
  afficherChoix,
} from "./app-state.js";

import { apresReponse, apresReponseTexte } from "./app-nav.js";

// ── Helpers ──────────────────────────────────────────────────────────────────
function filtrerParNiveau(donnees, niveauActuel, mappingNiveaux) {
  const niveaux = mappingNiveaux[niveauActuel] || Object.values(mappingNiveaux)[0];
  return donnees.filter(d => niveaux.includes(d.niveau));
}

const NIVEAUX_CUMULES = {
  cp: ["cp"],
  ce1: ["cp", "ce1"],
  ce2: ["cp", "ce1", "ce2"],
  cm1: ["ce2", "cm1"],
  cm2: ["cm1", "cm2"],
};

function tirerQuestion(donnees) {
  const possibles = filtrerParNiveau(donnees, getNiveauCourant(), NIVEAUX_CUMULES);
  return possibles[Math.floor(Math.random() * possibles.length)];
}

function proposerMots(bonne, fausses) {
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

// ── 1. VOCABULAIRE RÉSEAUX (semantic fields) ────────────────────────────────
const VOCAB_RESEAUX_DONNEES = [
  { mot: "beau", bonne: "joli", fausses: ["laid", "lourd", "petit"], niveau: "cp" },
  { mot: "petit", bonne: "minuscule", fausses: ["géant", "rapide", "rouge"], niveau: "cp" },
  { mot: "content", bonne: "joyeux", fausses: ["triste", "fatigué", "grand"], niveau: "cp" },
  { mot: "bateau", bonne: "navire", fausses: ["avion", "vélo", "port"], niveau: "cp" },
  { mot: "vélo", bonne: "bicyclette", fausses: ["voiture", "roue", "train"], niveau: "cp" },
  { mot: "crier", bonne: "hurler", fausses: ["chuchoter", "dormir", "manger"], niveau: "cp" },
  { mot: "finir", bonne: "terminer", fausses: ["commencer", "courir", "ouvrir"], niveau: "cp" },
  { mot: "maison", bonne: "habitation", fausses: ["jardin", "route", "forêt"], niveau: "ce1" },
  { mot: "forêt", bonne: "bois", fausses: ["plage", "désert", "montagne"], niveau: "ce1" },
  { mot: "peur", bonne: "frayeur", fausses: ["joie", "colère", "faim"], niveau: "ce1" },
  { mot: "commencer", bonne: "débuter", fausses: ["finir", "oublier", "tomber"], niveau: "ce1" },
  { mot: "drôle", bonne: "amusant", fausses: ["triste", "ennuyeux", "sérieux"], niveau: "ce1" },
  { mot: "docteur", bonne: "médecin", fausses: ["patient", "facteur", "boulanger"], niveau: "ce1" },
  { mot: "magnifique", bonne: "splendide", fausses: ["horrible", "banal", "minuscule"], niveau: "ce2" },
  { mot: "fort", bonne: "robuste", fausses: ["faible", "léger", "timide"], niveau: "ce2" },
  { mot: "chaud", bonne: "brûlant", fausses: ["glacé", "humide", "sec"], niveau: "ce2" },
  { mot: "regarder", bonne: "observer", fausses: ["écouter", "ignorer", "parler"], niveau: "ce2" },
  { mot: "énorme", bonne: "gigantesque", fausses: ["minuscule", "étroit", "léger"], niveau: "ce2" },
  { mot: "casser", bonne: "briser", fausses: ["réparer", "coller", "ranger"], niveau: "ce2" },
  { mot: "triste", bonne: "mélancolique", fausses: ["joyeux", "furieux", "curieux"], niveau: "cm1" },
  { mot: "colère", bonne: "fureur", fausses: ["calme", "tristesse", "surprise"], niveau: "cm1" },
  { mot: "surprise", bonne: "étonnement", fausses: ["habitude", "ennui", "chagrin"], niveau: "cm1" },
  { mot: "honnête", bonne: "sincère", fausses: ["menteur", "timide", "distrait"], niveau: "cm1" },
  { mot: "courageux", bonne: "brave", fausses: ["peureux", "paresseux", "bavard"], niveau: "cm1" },
  { mot: "fatigué", bonne: "épuisé", fausses: ["reposé", "affamé", "pressé"], niveau: "cm1" },
  { mot: "généreux", bonne: "altruiste", fausses: ["égoïste", "prudent", "orgueilleux"], niveau: "cm2" },
  { mot: "doute", bonne: "incertitude", fausses: ["certitude", "espoir", "regret"], niveau: "cm2" },
  { mot: "colérique", bonne: "irascible", fausses: ["paisible", "craintif", "jovial"], niveau: "cm2" },
  { mot: "perspicace", bonne: "clairvoyant", fausses: ["naïf", "maladroit", "distrait"], niveau: "cm2" },
  { mot: "fidèle", bonne: "loyal", fausses: ["traître", "hésitant", "sévère"], niveau: "cm2" },
  { mot: "studieux", bonne: "appliqué", fausses: ["négligent", "bavard", "étourdi"], niveau: "cm2" },
];

export function lancerVocabReseaux() {
  const item = tirerQuestion(VOCAB_RESEAUX_DONNEES);
  elTitre.textContent = "🧠 Vocabulaire Réseaux";
  elQuestion.innerHTML = `
    <p>Quel mot veut dire presque la même chose que <strong>« ${item.mot} »</strong> ?</p>
  `;
  proposerMots(item.bonne, item.fausses.slice(0, 1 + getDifficulte()));
}

// ── 2. PROBLÈMES PROGRESSIFS (step-by-step problem solving) ─────────────────
const PROBLEMES_DONNEES = [
  // CP - Simple addition
  { enonce: "Tom a 2 billes. Léa lui en donne 1. Combien a-t-il ?", reponse: 3, etapes: ["2 + 1 = ?"], niveau: "cp" },
  { enonce: "Tu as 3 crayons. On t'en donne 2. Combien as-tu maintenant ?", reponse: 5, etapes: ["3 + 2 = ?"], niveau: "cp" },
  // CE1 - Simple addition/soustraction
  { enonce: "Alex a 4 carrés. Il en donne 1. Combien lui en reste-t-il ?", reponse: 3, etapes: ["4 - 1 = ?"], niveau: "ce1" },
  { enonce: "Sophie a 5 stickers. Elle en reçoit 3. Combien en a-t-elle ?", reponse: 8, etapes: ["5 + 3 = ?"], niveau: "ce1" },
  // CE2 - Addition/Soustraction simples
  { enonce: "Marie a 5 pommes. Elle en mange 2. Combien lui en reste-t-il ?", reponse: 3, etapes: ["5 - 2 = ?"], niveau: "ce2" },
  { enonce: "Tom a 3 billes. Son ami lui en donne 4. Combien en a-t-il maintenant ?", reponse: 7, etapes: ["3 + 4 = ?"], niveau: "ce2" },
  { enonce: "Alice avait 8 crayons. Elle en donne 3 à son frère. Combien lui en reste-t-il ?", reponse: 5, etapes: ["8 - 3 = ?"], niveau: "ce2" },
  { enonce: "Jules a 6 bonbons. Il en reçoit 4 de plus. Combien en a-t-il au total ?", reponse: 10, etapes: ["6 + 4 = ?"], niveau: "ce2" },
  { enonce: "Léa avait 12 stickers. Elle en utilise 5. Combien en reste-t-il ?", reponse: 7, etapes: ["12 - 5 = ?"], niveau: "ce2" },
  { enonce: "Paul a 9 billes rouges et 6 billes bleues. Combien en a-t-il au total ?", reponse: 15, etapes: ["9 + 6 = ?"], niveau: "ce2" },
  { enonce: "Sarah avait 20 euros. Elle dépense 8 euros. Combien lui reste-t-il ?", reponse: 12, etapes: ["20 - 8 = ?"], niveau: "ce2" },
  { enonce: "Martin collecte des timbres. Il en avait 15 et en reçoit 10. Combien en a-t-il ?", reponse: 25, etapes: ["15 + 10 = ?"], niveau: "ce2" },
  // CM1 - Multiplication/Division
  { enonce: "Lucie achète 2 stylos à 1€ chacun. Combien dépense-t-elle ?", reponse: 2, etapes: ["2 × 1 = ?"], niveau: "cm1" },
  { enonce: "Il y a 12 gâteaux à partager entre 3 enfants. Combien chacun en reçoit-il ?", reponse: 4, etapes: ["12 ÷ 3 = ?"], niveau: "cm1" },
  { enonce: "Chaque classe a 5 tables. Il y a 4 classes. Combien de tables au total ?", reponse: 20, etapes: ["4 × 5 = ?"], niveau: "cm1" },
  { enonce: "Maman a 18 bonbons à distribuer à ses 2 enfants équitablement. Combien chacun reçoit-il ?", reponse: 9, etapes: ["18 ÷ 2 = ?"], niveau: "cm1" },
  { enonce: "Pierre a 3 boîtes avec 8 œufs chacune. Combien d'œufs au total ?", reponse: 24, etapes: ["3 × 8 = ?"], niveau: "cm1" },
  { enonce: "Un fermier a 30 poules à mettre dans 5 enclos. Combien par enclos ?", reponse: 6, etapes: ["30 ÷ 5 = ?"], niveau: "cm1" },
  { enonce: "Sophie a 6 rangées de fleurs avec 7 fleurs par rangée. Combien au total ?", reponse: 42, etapes: ["6 × 7 = ?"], niveau: "cm1" },
  { enonce: "Une école commande 48 cahiers pour 6 classes. Combien par classe ?", reponse: 8, etapes: ["48 ÷ 6 = ?"], niveau: "cm1" },
  // CM2 - Multi-étapes
  { enonce: "Papa a 20€. Il dépense 8€ pour un livre. Puis il gagne 5€. Combien a-t-il ?", reponse: 17, etapes: ["20 - 8 = 12", "12 + 5 = ?"], niveau: "cm2" },
  { enonce: "Une confiserie a 30 chocolats. Elle en vend 12 le matin et 8 l'après-midi. Combien en reste-t-il ?", reponse: 10, etapes: ["12 + 8 = 20", "30 - 20 = ?"], niveau: "cm2" },
  { enonce: "Thomas avait 15€. Il achète 2 livres à 3€ chacun. Combien lui reste-t-il ?", reponse: 9, etapes: ["2 × 3 = 6", "15 - 6 = ?"], niveau: "cm2" },
  { enonce: "Une boulangerie a 4 plateaux avec 12 croissants chacun. Elle en vend 25. Combien reste-t-il ?", reponse: 23, etapes: ["4 × 12 = 48", "48 - 25 = ?"], niveau: "cm2" },
  { enonce: "Luc a 36 images. Il en donne un quart à son ami. Combien lui en reste-t-il ?", reponse: 27, etapes: ["36 ÷ 4 = 9", "36 - 9 = ?"], niveau: "cm2" },
];

export function lancerProblèmesProgressifs() {
  const diff = getDifficulte();
  const niveau = getNiveauCourant();
  const niveauFiltres = {
    cp: ["cp"],
    ce1: ["cp", "ce1"],
    ce2: ["cp", "ce1", "ce2"],
    cm1: ["cp", "ce1", "ce2", "cm1"],
    cm2: ["cp", "ce1", "ce2", "cm1", "cm2"],
  };
  const donnees = filtrerParNiveau(PROBLEMES_DONNEES, niveau, niveauFiltres);
  if (donnees.length === 0) { elQuestion.innerHTML = "<p>Pas encore de problèmes pour ce niveau.</p>"; return; }
  const item = donnees[Math.floor(Math.random() * donnees.length)];

  elTitre.textContent = "📊 Problèmes Progressifs";
  const etapesHtml = item.etapes.map((e, i) => `<div style="padding:0.3rem;font-size:0.9rem;color:#666;">Étape ${i+1}: ${e}</div>`).join("");
  elQuestion.innerHTML = `
    <p><strong>${item.enonce}</strong></p>
    <div style="background:#f5f5f5;padding:0.8rem;border-radius:0.5rem;margin-top:0.5rem;font-size:0.9rem;">
      ${etapesHtml}
    </div>
    <p style="margin-top:0.8rem;font-weight:600;">Réponse:</p>
  `;

  const reponse = String(item.reponse);
  const input = document.createElement("input");
  input.type = "number";
  input.placeholder = "Tape ta réponse...";
  input.style.cssText = "width:80px;padding:0.5rem;font-size:1.1rem;border:2px solid var(--primaire);border-radius:0.4rem;text-align:center;";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-choix";
  btn.textContent = "✓ Vérifier";
  btn.addEventListener("click", () => {
    const valeur = String(parseInt(input.value) || "");
    apresReponseTexte(valeur, btn, reponse);
  });

  elChoix.innerHTML = "";
  elChoix.appendChild(input);
  elChoix.appendChild(btn);
  input.focus();
}

// ── 3. LECTURE EXPRESS (speed reading + comprehension) ──────────────────────
const TEXTES_EXPRESS = [
  // CP
  {
    texte: "Maman a un chat. Il s'appelle Minou. Minou aime jouer avec la balle.",
    questions: [
      { q: "Qui a un chat?", reponses: ["Papa", "Maman", "Grand-mère"], bonne: "Maman" },
      { q: "Comment s'appelle le chat?", reponses: ["Minou", "Félix", "Tigre"], bonne: "Minou" },
      { q: "Avec quoi joue Minou?", reponses: ["la souris", "la balle", "la ficelle"], bonne: "la balle" },
    ],
    niveau: "cp",
  },
  {
    texte: "Tom est au parc. Il voit un oiseau bleu. L'oiseau vole très haut.",
    questions: [
      { q: "Où est Tom?", reponses: ["à l'école", "au parc", "à la maison"], bonne: "au parc" },
      { q: "Quelle couleur est l'oiseau?", reponses: ["rouge", "bleu", "jaune"], bonne: "bleu" },
      { q: "Que fait l'oiseau?", reponses: ["il dort", "il vole", "il marche"], bonne: "il vole" },
    ],
    niveau: "cp",
  },
  // CE1
  {
    texte: "Léo a un chien. Son chien s'appelle Bobo. Bobo aime courir dans le jardin. Le soir, Léo et Bobo jouent ensemble.",
    questions: [
      { q: "Comment s'appelle le chien?", reponses: ["Léo", "Bobo", "Max"], bonne: "Bobo" },
      { q: "Où aime courir Bobo?", reponses: ["à la plage", "dans le jardin", "en ville"], bonne: "dans le jardin" },
      { q: "Que font Léo et Bobo le soir?", reponses: ["ils mangent", "ils jouent", "ils dorment"], bonne: "ils jouent" },
    ],
    niveau: "ce1",
  },
  {
    texte: "Clara adore les fleurs. Elle a un petit jardin avec des roses rouges et des tulipes jaunes. Chaque jour, elle arrose ses fleurs.",
    questions: [
      { q: "Qu'aime Clara?", reponses: ["les livres", "les fleurs", "les jeux"], bonne: "les fleurs" },
      { q: "Quelle couleur sont les roses?", reponses: ["jaunes", "rouges", "blanches"], bonne: "rouges" },
      { q: "Que fait Clara chaque jour?", reponses: ["elle lit", "elle arrose ses fleurs", "elle joue"], bonne: "elle arrose ses fleurs" },
    ],
    niveau: "ce1",
  },
  // CE2
  {
    texte: "Léa adore les chevaux. Chaque matin, elle va au stade équestre. Elle monte Tonnerre, un cheval noir et rapide. Aujourd'hui, Léa a participé à une course et elle a gagné!",
    questions: [
      { q: "Quel est le nom du cheval?", reponses: ["Tonnerre", "Léa", "Noir"], bonne: "Tonnerre" },
      { q: "Où va Léa?", reponses: ["à l'école", "au stade équestre", "à la maison"], bonne: "au stade équestre" },
      { q: "Qu'a fait Léa aujourd'hui?", reponses: ["elle a perdu", "elle a participé à une course et gagné", "elle a dormi"], bonne: "elle a participé à une course et gagné" },
    ],
    niveau: "ce2",
  },
  {
    texte: "Max est un petit garçon qui aime les jeux. Aujourd'hui, il a trouvé une balle rouge sous son lit. Il l'a lancée très haut et elle est tombée dans un buisson. Max a dû chercher longtemps avant de la retrouver.",
    questions: [
      { q: "Qui est Max?", reponses: ["un chien", "un petit garçon", "un chat"], bonne: "un petit garçon" },
      { q: "Quelle couleur était la balle?", reponses: ["bleue", "rouge", "verte"], bonne: "rouge" },
      { q: "Où la balle est-elle tombée?", reponses: ["dans l'eau", "sous le lit", "dans un buisson"], bonne: "dans un buisson" },
    ],
    niveau: "ce2",
  },
  {
    texte: "Sarah mange une pomme dans le jardin. Elle voit un oiseau qui vole parmi les fleurs. L'oiseau chante une jolie chanson. Sarah sourit en écoutant.",
    questions: [
      { q: "Où est Sarah?", reponses: ["à l'école", "dans le jardin", "à la maison"], bonne: "dans le jardin" },
      { q: "Qu'est-ce que Sarah mange?", reponses: ["une banane", "une pomme", "une orange"], bonne: "une pomme" },
      { q: "Que fait l'oiseau?", reponses: ["il dort", "il chante", "il mange"], bonne: "il chante" },
    ],
    niveau: "ce2",
  },
  // CM1
  {
    texte: "Le renard roux longeait la forêt quand il aperçut une poule. Elle picorait près d'une barrière rouge. Le renard était affamé, mais la maison était trop proche. Il continua sa route.",
    questions: [
      { q: "Quel animal le renard a-t-il vu?", reponses: ["un lapin", "une poule", "un canard"], bonne: "une poule" },
      { q: "Pourquoi le renard n'a-t-il pas attaqué?", reponses: ["la poule était trop rapide", "la maison était proche", "il n'avait pas faim"], bonne: "la maison était proche" },
      { q: "Quelle était la couleur de la barrière?", reponses: ["bleue", "verte", "rouge"], bonne: "rouge" },
    ],
    niveau: "cm1",
  },
  {
    texte: "Un jour, un jeune garçon nommé Hugo découvrit une vieille carte au grenier. La carte montrait un trésor caché près d'un rocher bleu. Hugo décida de partir en expédition avec son chien fidèle.",
    questions: [
      { q: "Quel est le nom du garçon?", reponses: ["Henry", "Hugo", "Harry"], bonne: "Hugo" },
      { q: "Où a-t-il trouvé la carte?", reponses: ["à la bibliothèque", "au grenier", "dans un magasin"], bonne: "au grenier" },
      { q: "Quelle couleur était le rocher?", reponses: ["gris", "noir", "bleu"], bonne: "bleu" },
    ],
    niveau: "cm1",
  },
  {
    texte: "La bibliothèque municipale accueille chaque jour des centaines de visiteurs. Les enfants adorent la section jeunesse avec ses histoires colorées. Les adultes apprécient le calme pour lire ou travailler.",
    questions: [
      { q: "Qui accueille la bibliothèque?", reponses: ["seulement les adultes", "seulement les enfants", "des centaines de visiteurs"], bonne: "des centaines de visiteurs" },
      { q: "Qu'y a-t-il dans la section jeunesse?", reponses: ["des ordinateurs", "des histoires colorées", "des bureaux"], bonne: "des histoires colorées" },
      { q: "Que font les adultes à la bibliothèque?", reponses: ["ils jouent", "ils lisent ou travaillent", "ils cuisinent"], bonne: "ils lisent ou travaillent" },
    ],
    niveau: "cm1",
  },
];

export function lancerLectureExpress() {
  const diff = getDifficulte();
  const niveau = getNiveauCourant();
  const niveauFiltres = {
    cp: ["cp"],
    ce1: ["cp", "ce1"],
    ce2: ["cp", "ce1", "ce2"],
    cm1: ["cp", "ce1", "ce2", "cm1"],
  };
  const donnees = filtrerParNiveau(TEXTES_EXPRESS, niveau, niveauFiltres);
  if (donnees.length === 0) { elQuestion.innerHTML = "<p>Pas encore de textes pour ce niveau.</p>"; return; }
  const item = donnees[Math.floor(Math.random() * donnees.length)];

  let questionIndex = 0;

  function afficherQuestion() {
    if (questionIndex >= item.questions.length) return;
    setRepondu(false);
    const q = item.questions[questionIndex];
    elQuestion.innerHTML = `
      <p style="background:#fff3cd;padding:0.8rem;border-radius:0.5rem;margin-bottom:1rem;font-size:0.9rem;font-style:italic;">
        "${item.texte}"
      </p>
      <p><strong>Question ${questionIndex + 1}/${item.questions.length}: ${q.q}</strong></p>
    `;

    setBonneReponse(q.reponses.indexOf(q.bonne));
    elChoix.innerHTML = "";
    q.reponses.forEach((rep, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-choix";
      btn.textContent = rep;
      btn.addEventListener("click", () => {
        apresReponse(idx, btn, q.reponses.indexOf(q.bonne));
        questionIndex++;
        if (questionIndex < item.questions.length) {
          setTimeout(afficherQuestion, 1200);
        }
      });
      elChoix.appendChild(btn);
    });
  }

  elTitre.textContent = "⚡ Lecture Express";
  afficherQuestion();
}

// ── 4. HOMOPHONES AVANCÉS (3-way homophones) ───────────────────────────────
const HOMOPHONES_AVANCES = [
  { phrase: "Il ___ un chat.", bonne: "a", fausses: ["à"], niveau: "cp" },
  { phrase: "Je vais ___ l'école.", bonne: "à", fausses: ["a"], niveau: "cp" },
  { phrase: "Tu veux du jus ___ du lait ?", bonne: "ou", fausses: ["où"], niveau: "cp" },
  { phrase: "___ vas-tu ?", bonne: "Où", fausses: ["Ou"], niveau: "cp" },
  { phrase: "Léo prend ___ sac.", bonne: "son", fausses: ["sont"], niveau: "ce1" },
  { phrase: "Les enfants ___ contents.", bonne: "sont", fausses: ["son"], niveau: "ce1" },
  { phrase: "Regarde ___-bas !", bonne: "là", fausses: ["la"], niveau: "ce1" },
  { phrase: "___ maison est grande.", bonne: "La", fausses: ["Là"], niveau: "ce1" },
  { phrase: "Le bateau est sur la ___.", bonne: "mer", fausses: ["mère", "maire"], niveau: "ce2" },
  { phrase: "La ___ de Léo est gentille.", bonne: "mère", fausses: ["mer", "maire"], niveau: "ce2" },
  { phrase: "___ livre est beau.", bonne: "Ce", fausses: ["Se"], niveau: "ce2" },
  { phrase: "Il ___ lave les mains.", bonne: "se", fausses: ["ce"], niveau: "ce2" },
  { phrase: "Elle remplit un ___ d'eau.", bonne: "seau", fausses: ["saut", "sceau"], niveau: "cm1" },
  { phrase: "Elle fait un ___ en longueur.", bonne: "saut", fausses: ["seau", "sceau"], niveau: "cm1" },
  { phrase: "Quatre est un nombre ___.", bonne: "pair", fausses: ["père", "paire"], niveau: "cm1" },
  { phrase: "J'ai une nouvelle ___ de chaussures.", bonne: "paire", fausses: ["père", "pair"], niveau: "cm1" },
  { phrase: "Les élèves jouent dans la ___ de l'école.", bonne: "cour", fausses: ["court", "cours"], niveau: "cm1" },
  { phrase: "Un ___ de terre sort du sol.", bonne: "ver", fausses: ["vers", "verre"], niveau: "cm1" },
  { phrase: "Je bois un ___ d'eau.", bonne: "verre", fausses: ["ver", "vers"], niveau: "cm1" },
  { phrase: "Il était une ___ un petit renard.", bonne: "fois", fausses: ["foi", "foie"], niveau: "cm1" },
  { phrase: "Je ___ parle souvent.", bonne: "leur", fausses: ["leurs", "leurre"], niveau: "cm2" },
  { phrase: "Les élèves rangent ___ cahiers.", bonne: "leurs", fausses: ["leur", "leurre"], niveau: "cm2" },
  { phrase: "Ce vélo coûte ___ euros.", bonne: "cent", fausses: ["sans", "sang"], niveau: "cm2" },
  { phrase: "Il est parti ___ son manteau.", bonne: "sans", fausses: ["cent", "sang"], niveau: "cm2" },
  { phrase: "___ mon meilleur ami.", bonne: "C'est", fausses: ["S'est", "Ces"], niveau: "cm2" },
  { phrase: "Il ___ trompé de route.", bonne: "s'est", fausses: ["c'est", "ses"], niveau: "cm2" },
  { phrase: "___ fleurs sentent bon.", bonne: "Ces", fausses: ["C'est", "S'est"], niveau: "cm2" },
  { phrase: "Le roi pose son ___ sur la lettre.", bonne: "sceau", fausses: ["seau", "saut"], niveau: "cm2" },
  { phrase: "___ son arrivée, il a souri.", bonne: "Dès", fausses: ["Des", "Dé"], niveau: "cm2" },
];

export function lancerHomophonesAvances() {
  const item = tirerQuestion(HOMOPHONES_AVANCES);
  elTitre.textContent = "🎯 Homophones Avancés";
  elQuestion.innerHTML = `
    <p>Complète la phrase avec le bon mot :</p>
    <p style="font-size:1.2rem;font-weight:700;color:var(--primaire);margin-top:0.5rem;">
      ${item.phrase}
    </p>
  `;
  proposerMots(item.bonne, item.fausses);
}

// ── 5. PONCTUATION PUZZLE (punctuation recognition) ────────────────────────
const PONCTUATION_DONNEES = [
  { bonne: "Où est mon chat ?", fausses: ["Où est mon chat.", "Où est mon chat,"], niveau: "cp" },
  { bonne: "Comment t'appelles-tu ?", fausses: ["Comment t'appelles-tu.", "Comment, t'appelles-tu"], niveau: "cp" },
  { bonne: "Le chat dort.", fausses: ["Le chat dort,", "Le chat. dort"], niveau: "cp" },
  { bonne: "Comme tu es grand !", fausses: ["Comme tu es grand ?", "Comme tu, es grand"], niveau: "cp" },
  { bonne: "Est-ce que tu viens ?", fausses: ["Est-ce que tu viens.", "Est-ce que, tu viens !"], niveau: "ce1" },
  { bonne: "Quelle heure est-il ?", fausses: ["Quelle heure est-il.", "Quelle, heure est-il !"], niveau: "ce1" },
  { bonne: "J'ai un chat, un chien et un lapin.", fausses: ["J'ai un chat un chien et un lapin.", "J'ai, un chat un chien et un lapin."], niveau: "ce1" },
  { bonne: "Au marché, j'achète des pommes, des poires et du raisin.", fausses: ["Au marché j'achète, des pommes des poires et du raisin.", "Au, marché j'achète des pommes des poires, et du raisin."], niveau: "ce2" },
  { bonne: "Bonjour, comment allez-vous ?", fausses: ["Bonjour comment, allez-vous ?", "Bonjour, comment allez-vous."], niveau: "ce2" },
  { bonne: "Quel est ton prénom ?", fausses: ["Quel est ton prénom.", "Quel est, ton prénom !"], niveau: "ce2" },
  { bonne: "Marie crie : « Attention ! »", fausses: ["Marie : crie « Attention ! »", "Marie crie « : Attention » !"], niveau: "cm1" },
  { bonne: "Voici mes fruits préférés : la pomme, la poire et la banane.", fausses: ["Voici mes fruits : préférés la pomme, la poire et la banane.", "Voici, mes fruits préférés la pomme la poire et la banane."], niveau: "cm1" },
  { bonne: "Ce matin, il pleut.", fausses: ["Ce matin il, pleut.", "Ce, matin il pleut."], niveau: "cm1" },
  { bonne: "Mon ami dit : « Viens vite ! »", fausses: ["Mon ami : dit « Viens vite ! »", "Mon ami dit « : Viens vite » !"], niveau: "cm2" },
  { bonne: "Il y a quatre saisons : le printemps, l'été, l'automne et l'hiver.", fausses: ["Il y a : quatre saisons le printemps, l'été, l'automne et l'hiver.", "Il y a quatre saisons, le printemps : l'été l'automne et l'hiver."], niveau: "cm2" },
  { bonne: "Paul, mon voisin, joue du piano.", fausses: ["Paul, mon voisin joue, du piano.", "Paul mon, voisin, joue du piano."], niveau: "cm2" },
  { bonne: "« Où vas-tu ? » demande Léa.", fausses: ["« Où vas-tu » demande Léa ?", "Où vas-tu ? « demande Léa. »"], niveau: "cm2" },
];

export function lancerPonctuationPuzzle() {
  const item = tirerQuestion(PONCTUATION_DONNEES);
  elTitre.textContent = "✏️ Ponctuation Puzzle";
  elQuestion.innerHTML = "<p>Quelle phrase est bien ponctuée ?</p>";
  proposerMots(item.bonne, item.fausses);
}

// ── 6. AMIS DES MOTS (word families and rhyming) ────────────────────────────
const AMIS_DONNEES = [
  { famille: "chat", bonne: "chaton", fausses: ["château", "chaud"], niveau: "cp" },
  { famille: "dent", bonne: "dentiste", fausses: ["danse", "dimanche"], niveau: "cp" },
  { famille: "jardin", bonne: "jardinier", fausses: ["jambe", "journal"], niveau: "cp" },
  { famille: "fleur", bonne: "fleuriste", fausses: ["farine", "fleuve"], niveau: "cp" },
  { famille: "lait", bonne: "laitier", fausses: ["laine", "lettre"], niveau: "cp" },
  { famille: "terre", bonne: "terrain", fausses: ["terrible", "tortue"], niveau: "ce1" },
  { famille: "école", bonne: "écolier", fausses: ["colle", "écran"], niveau: "ce1" },
  { famille: "chant", bonne: "chanteur", fausses: ["chantier", "champ"], niveau: "ce1" },
  { famille: "jour", bonne: "journée", fausses: ["jouet", "joue"], niveau: "ce1" },
  { famille: "dent", bonne: "dentifrice", fausses: ["danger", "dedans"], niveau: "ce1" },
  { famille: "dormir", bonne: "dortoir", fausses: ["dorer", "dossier"], niveau: "ce2" },
  { famille: "lire", bonne: "lecture", fausses: ["litre", "lier"], niveau: "ce2" },
  { famille: "porter", bonne: "portable", fausses: ["porcelaine", "poterie"], niveau: "ce2" },
  { famille: "voir", bonne: "visible", fausses: ["voiture", "voile"], niveau: "ce2" },
  { famille: "marcher", bonne: "marcheur", fausses: ["marchand", "marteau"], niveau: "ce2" },
  { famille: "mer", bonne: "marin", fausses: ["mairie", "merle"], niveau: "ce2" },
  { famille: "beau", bonne: "beauté", fausses: ["bateau", "bouée"], niveau: "cm1" },
  { famille: "libre", bonne: "liberté", fausses: ["livre", "libellule"], niveau: "cm1" },
  { famille: "ciel", bonne: "céleste", fausses: ["cil", "ciseau"], niveau: "cm1" },
  { famille: "nuit", bonne: "nocturne", fausses: ["nuire", "nuage"], niveau: "cm1" },
  { famille: "main", bonne: "manuel", fausses: ["mince", "matin"], niveau: "cm1" },
  { famille: "temps", bonne: "temporaire", fausses: ["tente", "tampon"], niveau: "cm1" },
  { famille: "vrai", bonne: "véracité", fausses: ["verre", "verrou"], niveau: "cm2" },
  { famille: "fleur", bonne: "floral", fausses: ["flotte", "flaque"], niveau: "cm2" },
  { famille: "jeune", bonne: "juvénile", fausses: ["jeûner", "juge"], niveau: "cm2" },
  { famille: "mort", bonne: "mortel", fausses: ["mortier", "morceau"], niveau: "cm2" },
  { famille: "œil", bonne: "oculaire", fausses: ["occuper", "ocre"], niveau: "cm2" },
  { famille: "pied", bonne: "pédestre", fausses: ["piège", "pierre"], niveau: "cm2" },
];

export function lancerAmisDesmots() {
  const item = tirerQuestion(AMIS_DONNEES);
  elTitre.textContent = "🤝 Amis des Mots";
  elQuestion.innerHTML = `
    <p>Quel mot est de la même famille que <strong>« ${item.famille} »</strong> ?</p>
    <p style="font-size:0.9rem;color:#666;margin-top:0.5rem;font-style:italic;">Les mots d'une famille ont un sens en commun.</p>
  `;
  proposerMots(item.bonne, item.fausses);
}

// ── 7. COMPRÉHENSION AUDIO (audio-based listening comprehension) ────────────
const COMPREHENSION_AUDIO_DONNEES = [
  // CP
  { texte: "Bonjour, je m'appelle Sophie. J'aime jouer au football. Mon sport préféré c'est la natation. J'ai un chat noir qui s'appelle Minou.", questions: [
    { q: "Comment s'appelle la fille?", bonnes: ["Sophie"] },
    { q: "Quel est son sport préféré?", bonnes: ["natation", "la natation"] },
    { q: "Quel est le nom de son chat?", bonnes: ["Minou"] },
  ], niveau: "cp" },
  { texte: "Mon nom est Marc. Je suis en classe de CP. J'aime les dinosaures et les fusées. Ma couleur préférée est le rouge.", questions: [
    { q: "Comment s'appelle le garçon?", bonnes: ["Marc"] },
    { q: "Qu'est-ce qu'il aime?", bonnes: ["dinosaures", "fusées"] },
    { q: "Quelle est sa couleur préférée?", bonnes: ["rouge"] },
  ], niveau: "cp" },
  // CE1
  { texte: "Hier, je suis allé au zoo avec mes parents. J'ai vu des lions, des tigres et des singes. Mon animal préféré était le panda géant. Il mangeait du bambou toute la journée.", questions: [
    { q: "Où es-tu allé?", bonnes: ["au zoo", "zoo"] },
    { q: "Avec qui?", bonnes: ["mes parents", "parents"] },
    { q: "Quel était ton animal préféré?", bonnes: ["panda", "panda géant", "le panda"] },
  ], niveau: "ce1" },
  { texte: "Dimanche dernier, ma famille a pique-niqué près du lac. Nous avons mangé du fromage, du pain et des fruits. Ma petite sœur a joué avec un ballon rouge. Nous nous sommes bien amusés.", questions: [
    { q: "Où la famille a-t-elle pique-niqué?", bonnes: ["près du lac", "lac"] },
    { q: "Qu'ont-ils mangé?", bonnes: ["fromage", "pain", "fruits"] },
    { q: "Avec quoi la petite sœur jouait-elle?", bonnes: ["ballon", "ballon rouge"] },
  ], niveau: "ce1" },
  // CE2
  { texte: "Dans une petite école de montagne, les enfants apprennent à skier l'hiver. Ils étudient aussi les montagnes rocheuses et les animaux qui y vivent comme les chamois et les marmottes. Cette année, la classe va faire une excursion en raquettes.", questions: [
    { q: "Où se trouve l'école?", bonnes: ["montagne", "en montagne"] },
    { q: "Quel sport les enfants apprennent-ils?", bonnes: ["skier", "ski"] },
    { q: "Quels animaux vivent en montagne?", bonnes: ["chamois", "marmottes"] },
    { q: "Que feront les enfants cette année?", bonnes: ["excursion", "excursion en raquettes", "raquettes"] },
  ], niveau: "ce2" },
  { texte: "La bibliothèque de la ville est ouverte du lundi au samedi. Elle propose des milliers de livres, des ordinateurs et des salles de travail. Les enfants peuvent emprunter gratuitement trois livres à la fois. Beaucoup d'écoles organisent des visites guidées chaque mois.", questions: [
    { q: "Combien de livres peut-on emprunter?", bonnes: ["trois", "3"] },
    { q: "Quels jours la bibliothèque est-elle ouverte?", bonnes: ["lundi au samedi", "lundi", "samedi"] },
    { q: "Qu'y a-t-il dans la bibliothèque?", bonnes: ["livres", "ordinateurs", "salles de travail"] },
  ], niveau: "ce2" },
  // CM1
  { texte: "Le réchauffement climatique est un phénomène mondial. Les scientifiques expliquent qu'il est causé principalement par les activités humaines comme l'utilisation des énergies fossiles. La fonte des glaciers fait monter le niveau des mers. Des solutions existent : économiser l'énergie, planter des arbres et utiliser des énergies renouvelables.", questions: [
    { q: "Qu'est-ce qui cause le réchauffement climatique?", bonnes: ["activités humaines", "énergies fossiles"] },
    { q: "Quel est un effet du réchauffement?", bonnes: ["fonte des glaciers", "niveau des mers", "glaciers"] },
    { q: "Citez une solution proposée.", bonnes: ["économiser", "arbres", "énergies renouvelables", "planter"] },
  ], niveau: "cm1" },
  { texte: "L'astronomie est la science qui étudie les étoiles et les planètes. Notre système solaire compte huit planètes autour du Soleil. La Terre est la troisième planète. La plus grande est Jupiter, et la plus petite est Mercure. On mesure les distances dans l'espace en années-lumière.", questions: [
    { q: "Combien de planètes dans notre système solaire?", bonnes: ["huit", "8"] },
    { q: "Quelle est la troisième planète?", bonnes: ["Terre", "la Terre"] },
    { q: "Comment mesure-t-on les distances dans l'espace?", bonnes: ["années-lumière", "année-lumière"] },
  ], niveau: "cm1" },
  // CM2
  { texte: "La Révolution française de 1789 a radicalement changé la société. Le peuple s'est soulevé contre la monarchie absolue du roi Louis XVI. La Déclaration des Droits de l'Homme et du Citoyen a été adoptée. Le principe de liberté, égalité et fraternité est devenu la devise de la France. La République a remplacé la royauté.", questions: [
    { q: "En quelle année a eu lieu la Révolution française?", bonnes: ["1789"] },
    { q: "Quel roi régnait?", bonnes: ["Louis XVI", "Louis 16"] },
    { q: "Quelle est la devise de la France?", bonnes: ["liberté égalité fraternité", "liberté", "égalité", "fraternité"] },
  ], niveau: "cm2" },
  { texte: "Les mathématiciens de l'Antiquité ont posé les bases de notre savoir actuel. Pythagore a découvert un théorème sur les triangles rectangles. Euclide a défini les axiomes de la géométrie. Archimède a découvert le principe de la poussée dans les liquides. Leurs travaux sont encore utilisés aujourd'hui dans l'ingénierie et l'architecture.", questions: [
    { q: "Qui a découvert le théorème sur les triangles rectangles?", bonnes: ["Pythagore"] },
    { q: "Qu'a découvert Archimède?", bonnes: ["poussée", "liquides", "principe"] },
    { q: "Dans quels domaines utilise-t-on ces travaux?", bonnes: ["ingénierie", "architecture"] },
  ], niveau: "cm2" },
];

export function lancerComprehensionAudio() {
  const niveau = getNiveauCourant();
  const niveauFiltres = {
    cp: ["cp"],
    ce1: ["cp", "ce1"],
    ce2: ["cp", "ce1", "ce2"],
    cm1: ["cp", "ce1", "ce2", "cm1"],
    cm2: ["cp", "ce1", "ce2", "cm1", "cm2"],
  };
  const niveauxActifs = niveauFiltres[niveau] || ["cp"];
  const donnees = COMPREHENSION_AUDIO_DONNEES.filter(c => niveauxActifs.includes(c.niveau));

  if (donnees.length === 0) {
    elQuestion.innerHTML = "<p>Pas encore de compréhension pour ce niveau.</p>";
    return;
  }

  const item = donnees[Math.floor(Math.random() * donnees.length)];
  let questionIndex = 0;

  function afficherQuestion() {
    if (questionIndex >= item.questions.length) return;
    setRepondu(false);
    const q = item.questions[questionIndex];

    elTitre.textContent = "🎧 Compréhension";
    elQuestion.innerHTML = `
      <p style="background:#e3f2fd;padding:0.8rem;border-radius:0.5rem;margin-bottom:1rem;font-size:0.95rem;line-height:1.5;">
        <strong>📖 Lis ce texte :</strong><br/>
        ${item.texte}
      </p>
      <p style="margin-top:0.5rem;"><strong>Question ${questionIndex + 1}/${item.questions.length} : ${q.q}</strong></p>
    `;

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Tape ta réponse...";
    input.style.cssText = "width:100%;padding:0.6rem;font-size:1rem;border:2px solid var(--primaire);border-radius:0.4rem;margin-bottom:0.5rem;font-family:inherit;";

    const bonnesLower = q.bonnes.map(b => b.toLowerCase());
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = "✓ Vérifier";
    btn.addEventListener("click", () => {
      if (getRepondu()) return;
      const reponse = input.value.toLowerCase().trim();
      const bonne = bonnesLower.some(b => reponse.includes(b));
      apresReponseTexte(bonne ? "bon" : "mauvais", btn, "bon");
      questionIndex++;
      if (questionIndex < item.questions.length) {
        setTimeout(afficherQuestion, 1400);
      }
    });

    elChoix.innerHTML = "";
    elChoix.appendChild(input);
    elChoix.appendChild(btn);
    input.focus();
  }

  afficherQuestion();
}
