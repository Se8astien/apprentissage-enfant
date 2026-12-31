// games-p2.js — Phase 2 Games (7 experimental games)
// VocabRéseaux, ProblèmesProgressifs, LectureExpress, HomophonesAvancés, PonctuationPuzzle, AmisDesmots, CompréhensionAudio

import { elTitre, elQuestion, getNiveauCourant, setBonneReponse, propositionsAvecBonne, afficherChoix, getDifficulte } from "./app-state.js";
import { apresReponse } from "./app-nav.js";
import { proposerMots } from "./games-outils.js";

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
  { enonce: "Tom a 2 billes. Léa lui en donne 3. Combien de billes a Tom ?", etapes: ["2 + 3 = ?"], reponse: 5, niveau: "cp" },
  { enonce: "Tu as 3 crayons. On t'en donne 4. Combien de crayons as-tu ?", etapes: ["3 + 4 = ?"], reponse: 7, niveau: "cp" },
  { enonce: "Il y a 6 oiseaux. 2 oiseaux s'envolent. Combien d'oiseaux restent ?", etapes: ["6 − 2 = ?"], reponse: 4, niveau: "cp" },
  { enonce: "Zoé a 8 bonbons. Elle en mange 3. Combien de bonbons reste-t-il ?", etapes: ["8 − 3 = ?"], reponse: 5, niveau: "cp" },
  { enonce: "Il y a 5 pommes rouges et 5 pommes vertes. Combien de pommes en tout ?", etapes: ["5 + 5 = ?"], reponse: 10, niveau: "cp" },
  { enonce: "Alex a 24 images. Il en donne 6. Combien d'images lui reste-t-il ?", etapes: ["24 − 6 = ?"], reponse: 18, niveau: "ce1" },
  { enonce: "Sophie a 35 perles. Elle en reçoit 12. Combien de perles a-t-elle ?", etapes: ["35 + 12 = ?"], reponse: 47, niveau: "ce1" },
  { enonce: "Un livre a 50 pages. Nino en a lu 20. Combien de pages reste-t-il ?", etapes: ["50 − 20 = ?"], reponse: 30, niveau: "ce1" },
  { enonce: "Il y a 4 paquets de 5 gâteaux. Combien de gâteaux en tout ?", etapes: ["4 × 5 = ?"], reponse: 20, niveau: "ce1" },
  { enonce: "Un bus a 28 passagers. 9 personnes montent. Combien de passagers y a-t-il ?", etapes: ["28 + 9 = ?"], reponse: 37, niveau: "ce1" },
  { enonce: "Paul a 145 timbres. Il en reçoit 38. Combien de timbres a-t-il ?", etapes: ["145 + 38 = ?"], reponse: 183, niveau: "ce2" },
  { enonce: "Sarah a 60 €. Elle achète un jeu à 24 €. Combien d'euros lui reste-t-il ?", etapes: ["60 − 24 = ?"], reponse: 36, niveau: "ce2" },
  { enonce: "Pierre a 6 boîtes de 8 œufs. Combien d'œufs a-t-il ?", etapes: ["6 × 8 = ?"], reponse: 48, niveau: "ce2" },
  { enonce: "On partage 24 cartes entre 4 enfants. Combien de cartes a chaque enfant ?", etapes: ["24 ÷ 4 = ?"], reponse: 6, niveau: "ce2" },
  { enonce: "Léa achète 3 cahiers à 2 € et une trousse à 7 €. Combien d'euros paie-t-elle ?", etapes: ["3 × 2 = 6", "6 + 7 = ?"], reponse: 13, niveau: "ce2" },
  { enonce: "Une école achète 48 cahiers pour 6 classes. Combien de cahiers par classe ?", etapes: ["48 ÷ 6 = ?"], reponse: 8, niveau: "cm1" },
  { enonce: "Papa a 50 €. Il achète 3 livres à 12 €. Combien d'euros lui reste-t-il ?", etapes: ["3 × 12 = 36", "50 − 36 = ?"], reponse: 14, niveau: "cm1" },
  { enonce: "Un magasin a 120 ballons. Il en vend 45 le matin et 30 le soir. Combien de ballons reste-t-il ?", etapes: ["45 + 30 = 75", "120 − 75 = ?"], reponse: 45, niveau: "cm1" },
  { enonce: "Un car a 14 rangées de 4 places. 50 places sont prises. Combien de places sont libres ?", etapes: ["14 × 4 = 56", "56 − 50 = ?"], reponse: 6, niveau: "cm1" },
  { enonce: "On range 72 œufs dans des boîtes de 6. On vend 5 boîtes. Combien de boîtes reste-t-il ?", etapes: ["72 ÷ 6 = 12", "12 − 5 = ?"], reponse: 7, niveau: "cm1" },
  { enonce: "Une boulangerie fait 14 plaques de 12 croissants. Elle en vend 125. Combien de croissants reste-t-il ?", etapes: ["14 × 12 = 168", "168 − 125 = ?"], reponse: 43, niveau: "cm2" },
  { enonce: "Luc a 36 images. Il en donne un quart à son ami. Combien d'images lui reste-t-il ?", etapes: ["36 ÷ 4 = 9", "36 − 9 = ?"], reponse: 27, niveau: "cm2" },
  { enonce: "Quatre amis paient 3 pizzas à 12 € en parts égales. Combien d'euros paie chacun ?", etapes: ["3 × 12 = 36", "36 ÷ 4 = ?"], reponse: 9, niveau: "cm2" },
  { enonce: "Un vélo à 240 € est soldé : on enlève la moitié du prix. On ajoute un casque à 25 €. Quel est le prix total, en euros ?", etapes: ["240 ÷ 2 = 120", "120 + 25 = ?"], reponse: 145, niveau: "cm2" },
  { enonce: "Un cycliste fait 18 km le matin et 24 km l'après-midi, pendant 3 jours. Combien de km fait-il en tout ?", etapes: ["18 + 24 = 42", "42 × 3 = ?"], reponse: 126, niveau: "cm2" },
];

const NIVEAU_SEUL = { cp: ["cp"], ce1: ["ce1"], ce2: ["ce2"], cm1: ["cm1"], cm2: ["cm2"] };

export function lancerProblèmesProgressifs() {
  const donnees = filtrerParNiveau(PROBLEMES_DONNEES, getNiveauCourant(), NIVEAU_SEUL);
  const item = donnees[Math.floor(Math.random() * donnees.length)];
  const etapes = item.etapes.map((e, i) => `<div style="padding:0.2rem">Étape ${i + 1} : <strong>${e}</strong></div>`).join("");

  elTitre.textContent = "📊 Problèmes progressifs";
  elQuestion.innerHTML = `
    <p><strong>${item.enonce}</strong></p>
    <div style="background:#f5f5f5;padding:0.6rem;border-radius:0.5rem;color:#444">${etapes}</div>
  `;
  setBonneReponse(item.reponse);
  const ecart = Math.max(4, Math.round(item.reponse / 5));
  const props = propositionsAvecBonne(item.reponse, Math.max(0, item.reponse - ecart), item.reponse + ecart, 3);
  afficherChoix(props, (val, btn) => apresReponse(val, btn, item.reponse));
}

// ── 3. LECTURE EXPRESS (speed reading + comprehension) ──────────────────────
const TEXTES_EXPRESS = [
  // CP
  {
    texte: "Maman a un chat. Il s'appelle Minou. Minou aime jouer avec la balle.",
    questions: [
      { q: "Qui a un chat ?", reponses: ["Papa", "Maman", "Grand-mère"], bonne: "Maman" },
      { q: "Comment s'appelle le chat ?", reponses: ["Minou", "Félix", "Tigre"], bonne: "Minou" },
      { q: "Avec quoi joue Minou ?", reponses: ["la souris", "la balle", "la ficelle"], bonne: "la balle" },
    ],
    niveau: "cp",
  },
  {
    texte: "Tom est au parc. Il voit un oiseau bleu. L'oiseau vole très haut.",
    questions: [
      { q: "Où est Tom ?", reponses: ["à l'école", "au parc", "à la maison"], bonne: "au parc" },
      { q: "Quelle couleur est l'oiseau ?", reponses: ["rouge", "bleu", "jaune"], bonne: "bleu" },
      { q: "Que fait l'oiseau ?", reponses: ["il dort", "il vole", "il marche"], bonne: "il vole" },
    ],
    niveau: "cp",
  },
  // CE1
  {
    texte: "Léo a un chien. Son chien s'appelle Bobo. Bobo aime courir dans le jardin. Le soir, Léo et Bobo jouent ensemble.",
    questions: [
      { q: "Comment s'appelle le chien ?", reponses: ["Léo", "Bobo", "Max"], bonne: "Bobo" },
      { q: "Où Bobo aime-t-il courir ?", reponses: ["à la plage", "dans le jardin", "en ville"], bonne: "dans le jardin" },
      { q: "Que font Léo et Bobo le soir ?", reponses: ["ils mangent", "ils jouent", "ils dorment"], bonne: "ils jouent" },
    ],
    niveau: "ce1",
  },
  {
    texte: "Clara adore les fleurs. Elle a un petit jardin avec des roses rouges et des tulipes jaunes. Chaque jour, elle arrose ses fleurs.",
    questions: [
      { q: "Qu'aime Clara ?", reponses: ["les livres", "les fleurs", "les jeux"], bonne: "les fleurs" },
      { q: "Quelle couleur sont les roses ?", reponses: ["jaunes", "rouges", "blanches"], bonne: "rouges" },
      { q: "Que fait Clara chaque jour ?", reponses: ["elle lit", "elle arrose ses fleurs", "elle joue"], bonne: "elle arrose ses fleurs" },
    ],
    niveau: "ce1",
  },
  // CE2
  {
    texte: "Léa adore les chevaux. Chaque matin, elle va au club de cheval. Elle monte Tonnerre, un cheval noir et rapide. Aujourd'hui, Léa a participé à une course et elle a gagné !",
    questions: [
      { q: "Quel est le nom du cheval ?", reponses: ["Tonnerre", "Léa", "Noir"], bonne: "Tonnerre" },
      { q: "Où va Léa ?", reponses: ["à l'école", "au club de cheval", "à la piscine"], bonne: "au club de cheval" },
      { q: "Qu'a fait Léa aujourd'hui ?", reponses: ["elle a perdu", "elle a participé à une course et gagné", "elle a dormi"], bonne: "elle a participé à une course et gagné" },
    ],
    niveau: "ce2",
  },
  {
    texte: "Max est un petit garçon qui aime les jeux. Aujourd'hui, il a trouvé une balle rouge sous son lit. Il l'a lancée très haut et elle est tombée dans un buisson. Max a dû chercher longtemps avant de la retrouver.",
    questions: [
      { q: "Qui est Max ?", reponses: ["un chien", "un petit garçon", "un chat"], bonne: "un petit garçon" },
      { q: "Quelle couleur était la balle ?", reponses: ["bleue", "rouge", "verte"], bonne: "rouge" },
      { q: "Où la balle est-elle tombée ?", reponses: ["dans l'eau", "sous le lit", "dans un buisson"], bonne: "dans un buisson" },
    ],
    niveau: "ce2",
  },
  {
    texte: "Sarah mange une pomme dans le jardin. Elle voit un oiseau qui vole parmi les fleurs. L'oiseau chante une jolie chanson. Sarah sourit en écoutant.",
    questions: [
      { q: "Où est Sarah ?", reponses: ["à l'école", "dans le jardin", "à la maison"], bonne: "dans le jardin" },
      { q: "Qu'est-ce que Sarah mange ?", reponses: ["une banane", "une pomme", "une orange"], bonne: "une pomme" },
      { q: "Que fait l'oiseau ?", reponses: ["il dort", "il chante", "il mange"], bonne: "il chante" },
    ],
    niveau: "ce2",
  },
  // CM1
  {
    texte: "Le renard roux longeait la forêt quand il aperçut une poule. Elle picorait près d'une barrière rouge. Le renard était affamé, mais la maison était trop proche. Il continua sa route.",
    questions: [
      { q: "Quel animal le renard a-t-il vu ?", reponses: ["un lapin", "une poule", "un canard"], bonne: "une poule" },
      { q: "Pourquoi le renard n'a-t-il pas attaqué ?", reponses: ["la poule était trop rapide", "la maison était proche", "il n'avait pas faim"], bonne: "la maison était proche" },
      { q: "Quelle était la couleur de la barrière ?", reponses: ["bleue", "verte", "rouge"], bonne: "rouge" },
    ],
    niveau: "cm1",
  },
  {
    texte: "Un jour, un jeune garçon nommé Hugo découvrit une vieille carte au grenier. La carte montrait un trésor caché près d'un rocher bleu. Hugo décida de partir en expédition avec son chien fidèle.",
    questions: [
      { q: "Quel est le nom du garçon ?", reponses: ["Henry", "Hugo", "Harry"], bonne: "Hugo" },
      { q: "Où a-t-il trouvé la carte ?", reponses: ["à la bibliothèque", "au grenier", "dans un magasin"], bonne: "au grenier" },
      { q: "Quelle couleur était le rocher ?", reponses: ["gris", "noir", "bleu"], bonne: "bleu" },
    ],
    niveau: "cm1",
  },
  {
    texte: "La bibliothèque municipale accueille chaque jour des centaines de visiteurs. Les enfants adorent la section jeunesse avec ses histoires colorées. Les adultes apprécient le calme pour lire ou travailler.",
    questions: [
      { q: "Qui vient à la bibliothèque ?", reponses: ["seulement les adultes", "seulement les enfants", "des centaines de visiteurs"], bonne: "des centaines de visiteurs" },
      { q: "Qu'y a-t-il dans la section jeunesse ?", reponses: ["des ordinateurs", "des histoires colorées", "des bureaux"], bonne: "des histoires colorées" },
      { q: "Que font les adultes à la bibliothèque ?", reponses: ["ils jouent", "ils lisent ou travaillent", "ils cuisinent"], bonne: "ils lisent ou travaillent" },
    ],
    niveau: "cm1",
  },
];

function poserLecture(titre, item) {
  const { q, reponses, bonne } = item.questions[Math.floor(Math.random() * item.questions.length)];
  elTitre.textContent = titre;
  elQuestion.innerHTML = `
    <p style="background:#fff8e1;color:#2d3436;padding:0.8rem;border-radius:0.5rem;line-height:1.6;text-align:left">${item.texte}</p>
    <p><strong>${q}</strong></p>
  `;
  proposerMots(bonne, reponses.filter((r) => r !== bonne));
}

export function lancerLectureExpress() {
  poserLecture("⚡ Lecture Express", tirerQuestion(TEXTES_EXPRESS));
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

// ── 7. COMPRÉHENSION (texte court, une question) ────────────
const COMPREHENSION_DONNEES = [
  {
    texte: "Je m'appelle Sophie. J'aime nager à la piscine. J'ai un chat noir. Il s'appelle Minou.",
    questions: [
      { q: "Comment s'appelle la fille ?", reponses: ["Sophie", "Minou", "Marie"], bonne: "Sophie" },
      { q: "Où Sophie aime-t-elle nager ?", reponses: ["à la piscine", "à la mer", "dans le lac"], bonne: "à la piscine" },
      { q: "Comment est le chat ?", reponses: ["noir", "blanc", "gris"], bonne: "noir" },
    ],
    niveau: "cp",
  },
  {
    texte: "Marc est en classe de CP. Il aime les dinosaures. Sa couleur préférée est le rouge.",
    questions: [
      { q: "En quelle classe est Marc ?", reponses: ["en CP", "en CE1", "en CM2"], bonne: "en CP" },
      { q: "Qu'est-ce que Marc aime ?", reponses: ["les dinosaures", "les chevaux", "les voitures"], bonne: "les dinosaures" },
      { q: "Quelle est sa couleur préférée ?", reponses: ["le rouge", "le bleu", "le vert"], bonne: "le rouge" },
    ],
    niveau: "cp",
  },
  {
    texte: "Hier, je suis allé au zoo avec mes parents. J'ai vu des lions, des tigres et des singes. Mon animal préféré était le panda. Il mangeait du bambou.",
    questions: [
      { q: "Où l'enfant est-il allé ?", reponses: ["au zoo", "à la ferme", "au cirque"], bonne: "au zoo" },
      { q: "Avec qui est-il allé au zoo ?", reponses: ["avec ses parents", "avec sa classe", "avec son cousin"], bonne: "avec ses parents" },
      { q: "Que mangeait le panda ?", reponses: ["du bambou", "du poisson", "des bananes"], bonne: "du bambou" },
    ],
    niveau: "ce1",
  },
  {
    texte: "Dimanche, ma famille a pique-niqué près du lac. Nous avons mangé du fromage, du pain et des fruits. Ma petite sœur a joué avec un ballon rouge.",
    questions: [
      { q: "Où la famille a-t-elle pique-niqué ?", reponses: ["près du lac", "dans la forêt", "à la plage"], bonne: "près du lac" },
      { q: "Qu'ont-ils mangé ?", reponses: ["du fromage et du pain", "des pizzas", "des crêpes"], bonne: "du fromage et du pain" },
      { q: "Avec quoi la petite sœur a-t-elle joué ?", reponses: ["un ballon", "une corde", "une poupée"], bonne: "un ballon" },
    ],
    niveau: "ce1",
  },
  {
    texte: "Dans une école de montagne, les enfants apprennent à skier l'hiver. Ils étudient aussi les animaux qui y vivent, comme les chamois et les marmottes. Cette année, la classe va marcher dans la neige avec des raquettes.",
    questions: [
      { q: "Où se trouve l'école ?", reponses: ["à la montagne", "à la mer", "en ville"], bonne: "à la montagne" },
      { q: "Que font les enfants l'hiver ?", reponses: ["ils apprennent à skier", "ils apprennent à nager", "ils font du vélo"], bonne: "ils apprennent à skier" },
      { q: "Quel animal vit à la montagne ?", reponses: ["la marmotte", "le dauphin", "le lion"], bonne: "la marmotte" },
    ],
    niveau: "ce2",
  },
  {
    texte: "La bibliothèque est ouverte du lundi au samedi. On y trouve des livres et des ordinateurs. Les enfants peuvent emprunter trois livres à la fois. C'est gratuit.",
    questions: [
      { q: "Combien de livres un enfant peut-il emprunter ?", reponses: ["trois", "deux", "dix"], bonne: "trois" },
      { q: "Quel jour la bibliothèque est-elle fermée ?", reponses: ["le dimanche", "le lundi", "le samedi"], bonne: "le dimanche" },
      { q: "Combien coûte l'emprunt ?", reponses: ["rien du tout", "trois euros", "un euro par livre"], bonne: "rien du tout" },
    ],
    niveau: "ce2",
  },
  {
    texte: "La Terre se réchauffe. Les scientifiques expliquent que c'est surtout à cause des activités humaines, comme brûler du pétrole ou du charbon. Les glaciers fondent et la mer monte. Pour agir, on peut économiser l'énergie et planter des arbres.",
    questions: [
      { q: "Quelle est la cause principale du réchauffement ?", reponses: ["les activités humaines", "les volcans", "les marées"], bonne: "les activités humaines" },
      { q: "Que se passe-t-il quand les glaciers fondent ?", reponses: ["la mer monte", "la mer disparaît", "il y a plus d'arbres"], bonne: "la mer monte" },
      { q: "Que peut-on faire pour agir ?", reponses: ["économiser l'énergie", "brûler du charbon", "couper des arbres"], bonne: "économiser l'énergie" },
    ],
    niveau: "cm1",
  },
  {
    texte: "Notre système solaire compte huit planètes autour du Soleil. La Terre est la troisième en partant du Soleil. La plus grande est Jupiter. La plus petite est Mercure.",
    questions: [
      { q: "Combien y a-t-il de planètes ?", reponses: ["huit", "sept", "neuf"], bonne: "huit" },
      { q: "Quelle est la plus grande planète ?", reponses: ["Jupiter", "Mercure", "la Terre"], bonne: "Jupiter" },
      { q: "Quelle place a la Terre en partant du Soleil ?", reponses: ["la troisième", "la première", "la huitième"], bonne: "la troisième" },
    ],
    niveau: "cm1",
  },
  {
    texte: "En 1789, le peuple français se révolte contre le roi Louis XVI. C'est la Révolution française. La même année, un texte important est écrit : la Déclaration des droits de l'homme et du citoyen. Trois ans plus tard, la République remplace la royauté.",
    questions: [
      { q: "En quelle année commence la Révolution française ?", reponses: ["1789", "1815", "1492"], bonne: "1789" },
      { q: "Quel roi régnait alors ?", reponses: ["Louis XVI", "Louis XIV", "François Ier"], bonne: "Louis XVI" },
      { q: "Quand la République arrive-t-elle ?", reponses: ["trois ans plus tard", "la même année", "cent ans plus tard"], bonne: "trois ans plus tard" },
    ],
    niveau: "cm2",
  },
  {
    texte: "Dans l'Antiquité, des savants grecs ont fait de grandes découvertes. Archimède a compris pourquoi les objets flottent dans l'eau. Euclide a écrit un célèbre livre de géométrie. Aujourd'hui, les architectes utilisent encore leurs idées.",
    questions: [
      { q: "Qui a compris pourquoi les objets flottent ?", reponses: ["Archimède", "Euclide", "Pythagore"], bonne: "Archimède" },
      { q: "De quoi parle le livre d'Euclide ?", reponses: ["de géométrie", "de cuisine", "de voyages"], bonne: "de géométrie" },
      { q: "Qui utilise encore leurs idées ?", reponses: ["les architectes", "les boulangers", "personne"], bonne: "les architectes" },
    ],
    niveau: "cm2",
  },
];

export function lancerComprehensionAudio() {
  poserLecture("📖 Compréhension", tirerQuestion(COMPREHENSION_DONNEES));
}
