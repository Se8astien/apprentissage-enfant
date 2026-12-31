// Jeux de français et de lecture (les langues étrangères sont dans games-langues.js)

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

const PHRASES_DETECTIVE = [
  { bonne: "Le chat joue dans le jardin.", fausses: ["Les chat joue dans le jardin.", "Le chat jouent dans le jardin."] },
  { bonne: "Nous mangeons des pommes.", fausses: ["Nous mangeons des pomme.", "Nous mangeont des pommes."] },
  { bonne: "Ils sont contents de gagner.", fausses: ["Il sont contents de gagner.", "Ils sont content de gagner."] },
  { bonne: "Tu as fini ton exercice.", fausses: ["Tu a fini ton exercice.", "Tu as fini tes exercice."] },
  { bonne: "Les enfants lisent une histoire.", fausses: ["Les enfant lisent une histoire.", "Les enfants lit une histoire."] },
  { bonne: "Elle chante très bien.", fausses: ["Elle chantent très bien.", "Elle chantes très bien."] },
  { bonne: "On n'oublie pas ses affaires.", fausses: ["On n'oublie pas c'est affaires.", "On n'oublie pas ses affaire."] },
  { bonne: "Demain, nous irons au parc avec mes amis.", fausses: ["Demain, nous irons au parc avec mes ami.", "Demain, nous iront au parc avec mes amis."] },
  { bonne: "Le renard est malin.", fausses: ["Le renard et malin.", "Le renard est malins."] },
  { bonne: "C'est mon livre préféré.", fausses: ["Ces mon livre préféré.", "C'est mon livre préférée."] },
  { bonne: "Les fleurs sont jolies.", fausses: ["Les fleurs son jolies.", "Les fleurs sont jolie."] },
  { bonne: "Où vas-tu ce matin ?", fausses: ["Ou vas-tu ce matin ?", "Où va-tu ce matin ?"] },
];

const ATELIER_ACCORDS = [
  { phrase: "Les ___ jouent dans la cour.", bonne: "enfants", fausses: ["enfant", "enfantes", "enfan"] },
  { phrase: "La petite fille est ___ .", bonne: "contente", fausses: ["content", "contentes", "conten"] },
  { phrase: "Ils ont une maison ___ .", bonne: "bleue", fausses: ["bleu", "bleues", "bleus"] },
  { phrase: "Mes amis sont très ___ .", bonne: "gentils", fausses: ["gentil", "gentiles", "gentille"] },
  { phrase: "La voiture rouge est ___ .", bonne: "rapide", fausses: ["rapides", "rapidu", "rapid"] },
  { phrase: "Les fleurs sont ___ .", bonne: "jolies", fausses: ["jolie", "jolis", "joliees"] },
  { phrase: "Mon frère et moi sommes ___ .", bonne: "prêts", fausses: ["prêt", "prête", "prêtes"] },
  { phrase: "Cette histoire est ___ .", bonne: "intéressante", fausses: ["intéressant", "intéressants", "intéressantes"] },
];

const CONJ_MISSION_CE1 = [
  { phrase: "Hier, nous ___ au parc.", bonne: "sommes allés", fausses: ["irons", "allez", "vont"] },
  { phrase: "Demain, tu ___ ton poème.", bonne: "réciteras", fausses: ["récites", "récitais", "récite"] },
  { phrase: "Chaque matin, je ___ mes dents.", bonne: "brosse", fausses: ["brosses", "brossait", "brossera"] },
  { phrase: "Vous ___ très vite en récréation.", bonne: "courez", fausses: ["court", "courons", "couraient"] },
];

const CONJ_MISSION_CE2 = [
  { phrase: "Si nous avons du temps, nous ___ un jeu.", bonne: "ferons", fausses: ["ferions", "faisait", "ferez"] },
  { phrase: "La semaine dernière, elle ___ sa leçon.", bonne: "apprenait", fausses: ["apprendra", "apprend", "appris"] },
  { phrase: "Tous les soirs, ils ___ leurs affaires.", bonne: "rangent", fausses: ["range", "ranges", "rangez"] },
  { phrase: "Demain, tu ___ ton dessin.", bonne: "finiras", fausses: ["finissais", "finira", "finir"] },
];

const CONJ_MISSION_CM = [
  { phrase: "Quand vous aurez fini, vous ___ vos résultats.", bonne: "noterez", fausses: ["notiez", "noteriez", "noter"] },
  { phrase: "Pendant que je lisais, ils ___ en silence.", bonne: "écrivaient", fausses: ["écrivent", "écriront", "écrire"] },
  { phrase: "Si tu veux progresser, tu ___ chaque jour.", bonne: "réviseras", fausses: ["réviserais", "révisais", "réviser"] },
  { phrase: "Nous ___ déjà la réponse quand tu es arrivé.", bonne: "savions", fausses: ["savons", "saurons", "savent"] },
];

const MOTS_JUNGLE = [
  { indice: "🐘 Grand animal avec une trompe", bonne: "éléphant", fausses: ["girafe", "rhinocéros", "hippopotame"] },
  { indice: "🦜 Oiseau qui répète des mots", bonne: "perroquet", fausses: ["toucan", "hibou", "pigeon"] },
  { indice: "🐒 Il se balance de branche en branche et aime les bananes", bonne: "singe", fausses: ["zèbre", "éléphant", "crocodile"] },
  { indice: "🐍 Reptile qui rampe", bonne: "serpent", fausses: ["lézard", "crocodile", "tortue"] },
  { indice: "🦁 Roi des animaux", bonne: "lion", fausses: ["tigre", "panthère", "guépard"] },
  { indice: "🦓 Animal rayé noir et blanc", bonne: "zèbre", fausses: ["cheval", "girafe", "âne"] },
  { indice: "🐊 Reptile avec de grandes dents, qui vit dans l'eau", bonne: "crocodile", fausses: ["lion", "serpent", "perroquet"] },
  { indice: "🦋 Insecte coloré qui vole", bonne: "papillon", fausses: ["abeille", "guêpe", "libellule"] },
];

// ── Syllabes ──────────────────────────────────────────────────────────────────
const MOTS_SYLLABES_CP = [
  { mot: "maison", emoji: "🏠", parties: ["mai", "son"] },
  { mot: "lapin", emoji: "🐰", parties: ["la", "pin"] },
  { mot: "chapeau", emoji: "🎩", parties: ["cha", "peau"] },
  { mot: "robot", emoji: "🤖", parties: ["ro", "bot"] },
  { mot: "vélo", emoji: "🚲", parties: ["vé", "lo"] },
  { mot: "ballon", emoji: "⚽", parties: ["bal", "lon"] },
  { mot: "sapin", emoji: "🎄", parties: ["sa", "pin"] },
  { mot: "bateau", emoji: "⛵", parties: ["ba", "teau"] },
  { mot: "soleil", emoji: "☀️", parties: ["so", "leil"] },
  { mot: "mouton", emoji: "🐑", parties: ["mou", "ton"] },
  { mot: "matin", emoji: "🌅", parties: ["ma", "tin"] },
  { mot: "pomme", emoji: "🍎", parties: ["pom", "me"] },
  { mot: "nuage", emoji: "☁️", parties: ["nu", "age"] },
  { mot: "tigre", emoji: "🐯", parties: ["ti", "gre"] },
  { mot: "gâteau", emoji: "🍰", parties: ["gâ", "teau"] },
];

const MOTS_SYLLABES_CE1 = [
  { mot: "papillon", emoji: "🦋", parties: ["pa", "pil", "lon"] },
  { mot: "chocolat", emoji: "🍫", parties: ["cho", "co", "lat"] },
  { mot: "tomate", emoji: "🍅", parties: ["to", "ma", "te"] },
  { mot: "biberon", emoji: "🍼", parties: ["bi", "be", "ron"] },
  { mot: "camion", emoji: "🚚", parties: ["ca", "mion"] },
  { mot: "princesse", emoji: "👸", parties: ["prin", "ces", "se"] },
  { mot: "dinosaure", emoji: "🦕", parties: ["di", "no", "sau", "re"] },
  { mot: "araignée", emoji: "🕷️", parties: ["a", "rai", "gnée"] },
  { mot: "éléphant", emoji: "🐘", parties: ["é", "lé", "phant"] },
  { mot: "kimono", emoji: "👘", parties: ["ki", "mo", "no"] },
  { mot: "girafe", emoji: "🦒", parties: ["gi", "ra", "fe"] },
  { mot: "tortue", emoji: "🐢", parties: ["tor", "tue"] },
  { mot: "ananas", emoji: "🍍", parties: ["a", "na", "nas"] },
  { mot: "carotte", emoji: "🥕", parties: ["ca", "rot", "te"] },
  { mot: "licorne", emoji: "🦄", parties: ["li", "cor", "ne"] },
];

const MOTS_SYLLABES_CE2 = [
  { mot: "bibliothèque", emoji: "📚", parties: ["bi", "blio", "thè", "que"] },
  { mot: "anniversaire", emoji: "🎂", parties: ["an", "ni", "ver", "sai", "re"] },
  { mot: "médicament", emoji: "💊", parties: ["mé", "di", "ca", "ment"] },
  { mot: "hippopotame", emoji: "🦛", parties: ["hip", "po", "po", "ta", "me"] },
  { mot: "calculatrice", emoji: "🧮", parties: ["cal", "cu", "la", "tri", "ce"] },
  { mot: "hélicoptère", emoji: "🚁", parties: ["hé", "li", "cop", "tè", "re"] },
  { mot: "aquarium", emoji: "🐠", parties: ["a", "qua", "rium"] },
  { mot: "photographie", emoji: "📷", parties: ["pho", "to", "gra", "phie"] },
  { mot: "thermomètre", emoji: "🌡️", parties: ["ther", "mo", "mè", "tre"] },
  { mot: "gymnaste", emoji: "🤸", parties: ["gym", "nas", "te"] },
  { mot: "dictionnaire", emoji: "📖", parties: ["dic", "tion", "nai", "re"] },
  { mot: "élémentaire", emoji: "🏫", parties: ["é", "lé", "men", "tai", "re"] },
];

export function lancerSyllabes() {
  elTitre.textContent = "📖 Syllabes";
  const liste = estCE2() ? MOTS_SYLLABES_CE2 : estCE1() ? MOTS_SYLLABES_CE1 : MOTS_SYLLABES_CP;
  const item = liste[Math.floor(Math.random() * liste.length)];
  const parties = item.parties;
  const indexCache = Math.floor(Math.random() * parties.length);
  const syllabeCachee = parties[indexCache];

  const affiche = parties.map((s, i) =>
    i === indexCache
      ? `<span style="color:var(--rose);border-bottom:3px solid var(--rose);padding:0 2px;min-width:2ch;display:inline-block">___</span>`
      : `<span>${s}</span>`
  ).join('<span style="opacity:0.4;margin:0 1px">·</span>');

  elQuestion.innerHTML =
    `<p>Quelle syllabe manque ? <span style="font-size:2.2rem">${item.emoji}</span></p>` +
    `<p style="font-size:1.7rem;font-weight:700;color:var(--primaire);letter-spacing:0.04em;margin-top:0.5rem">${affiche}</p>`;

  const toutesListes = [...MOTS_SYLLABES_CP, ...MOTS_SYLLABES_CE1, ...MOTS_SYLLABES_CE2];
  const piscine = [...new Set(toutesListes.flatMap((m) => m.parties))].filter((s) => s !== syllabeCachee);
  const distracteurs = melanger(piscine).slice(0, 3);
  const options = melanger([syllabeCachee, ...distracteurs]);
  setBonneReponse(options.indexOf(syllabeCachee));

  elChoix.innerHTML = "";
  options.forEach((syl, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.textContent = syl;
    b.dataset.valeur = String(idx);
    b.addEventListener("click", () => apresReponse(idx, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerDetectiveErreurs() {
  elTitre.textContent = "🕵️ Détective des erreurs";
  const item = PHRASES_DETECTIVE[Math.floor(Math.random() * PHRASES_DETECTIVE.length)];
  const options = melanger([item.bonne, ...item.fausses]);
  setBonneReponse(item.bonne);

  elQuestion.innerHTML =
    "<p>Une seule phrase est bien écrite. Laquelle ?</p>";

  elChoix.innerHTML = "";
  options.forEach((texte) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "0.95rem";
    b.textContent = texte;
    b.dataset.valeur = texte;
    b.addEventListener("click", () => apresReponseTexte(texte, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerAtelierAccords() {
  elTitre.textContent = "🧩 Atelier des accords";
  const diff = getDifficulte();
  const pool = diff === 0 ? ATELIER_ACCORDS.slice(0, 5) : diff === 1 ? ATELIER_ACCORDS.slice(0, 7) : ATELIER_ACCORDS;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  setBonneReponse(item.bonne);

  elQuestion.innerHTML =
    "<p style='font-size:0.92rem;margin-bottom:0.35rem'>Choisis le bon mot pour compléter :</p>" +
    `<p style="font-size:1.15rem;font-weight:700;color:var(--primaire);margin:0">${item.phrase}</p>`;

  elChoix.innerHTML = "";
  options.forEach((texte) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = texte;
    b.dataset.valeur = texte;
    b.addEventListener("click", () => apresReponseTexte(texte, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerConjugaisonMission() {
  elTitre.textContent = "🧠 Conjugaison mission";
  const diff = getDifficulte();
  const base = estCM2() || estCM1() ? CONJ_MISSION_CM : estCE2() ? CONJ_MISSION_CE2 : CONJ_MISSION_CE1;
  const extra = estCM2() ? CONJ_MISSION_CE2 : estCM1() ? CONJ_MISSION_CE2.slice(0, 2) : estCE2() ? CONJ_MISSION_CE1.slice(0, 2) : [];
  const pool = diff === 0 ? base : diff === 1 ? [...base, ...extra] : [...base, ...extra, ...CONJ_MISSION_CM.slice(0, 2)];
  const item = pool[Math.floor(Math.random() * pool.length)];
  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  setBonneReponse(item.bonne);
  elQuestion.innerHTML =
    "<p style='font-size:0.92rem;margin-bottom:0.35rem'>Mission : choisis la bonne conjugaison.</p>" +
    `<p style="font-size:1.08rem;font-weight:700;color:var(--primaire);margin:0">${item.phrase}</p>`;
  elChoix.innerHTML = "";
  options.forEach((texte) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "0.98rem";
    b.textContent = texte;
    b.dataset.valeur = texte;
    b.addEventListener("click", () => apresReponseTexte(texte, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerMotsJungle() {
  elTitre.textContent = "🌴 Mots de la jungle";
  const diff = getDifficulte();
  const pool = diff === 0 ? MOTS_JUNGLE.slice(0, 5) : diff === 1 ? MOTS_JUNGLE.slice(0, 7) : MOTS_JUNGLE;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  setBonneReponse(item.bonne);
  elQuestion.innerHTML =
    "<p style='font-size:0.92rem;margin-bottom:0.35rem'>Trouve le bon mot grâce à l'indice :</p>" +
    `<p style="font-size:1.08rem;font-weight:700;color:var(--primaire);margin:0">${item.indice}</p>`;
  elChoix.innerHTML = "";
  options.forEach((texte) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "0.98rem";
    b.textContent = texte;
    b.dataset.valeur = texte;
    b.addEventListener("click", () => apresReponseTexte(texte, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── Lecture ───────────────────────────────────────────────────────────────────
const MOTS_IMAGES_CP = [
  { emoji: "🐱", mot: "chat",       fausses: ["chien", "lapin", "ours"] },
  { emoji: "🐶", mot: "chien",      fausses: ["chat", "loup", "renard"] },
  { emoji: "🐰", mot: "lapin",      fausses: ["souris", "chat", "loup"] },
  { emoji: "🍎", mot: "pomme",      fausses: ["poire", "cerise", "orange"] },
  { emoji: "🌸", mot: "fleur",      fausses: ["arbre", "feuille", "fruit"] },
  { emoji: "🏠", mot: "maison",     fausses: ["château", "école", "garage"] },
  { emoji: "⭐", mot: "étoile",     fausses: ["lune", "soleil", "nuage"] },
  { emoji: "🌙", mot: "lune",       fausses: ["soleil", "étoile", "nuage"] },
  { emoji: "🐟", mot: "poisson",    fausses: ["requin", "crabe", "baleine"] },
  { emoji: "🚂", mot: "train",      fausses: ["bus", "avion", "bateau"] },
  { emoji: "🦁", mot: "lion",       fausses: ["tigre", "ours", "loup"] },
  { emoji: "🐸", mot: "grenouille", fausses: ["canard", "lézard", "serpent"] },
  { emoji: "🌈", mot: "arc-en-ciel",fausses: ["nuage", "soleil", "pluie"] },
  { emoji: "🎈", mot: "ballon",     fausses: ["bulle", "bateau", "bouton"] },
  { emoji: "🍓", mot: "fraise",     fausses: ["cerise", "tomate", "pomme"] },
];

const MOTS_IMAGES_CE1 = [
  { emoji: "🦋", mot: "papillon",  fausses: ["libellule", "coccinelle", "abeille"] },
  { emoji: "🐘", mot: "éléphant",  fausses: ["hippopotame", "rhinocéros", "girafe"] },
  { emoji: "🚀", mot: "fusée",     fausses: ["avion", "hélicoptère", "satellite"] },
  { emoji: "🦊", mot: "renard",    fausses: ["loup", "chacal", "coyote"] },
  { emoji: "🐊", mot: "crocodile", fausses: ["tortue", "lézard", "requin"] },
  { emoji: "🌋", mot: "volcan",    fausses: ["montagne", "colline", "falaise"] },
  { emoji: "🐙", mot: "pieuvre",   fausses: ["méduse", "calmar", "crabe"] },
  { emoji: "🦒", mot: "girafe",    fausses: ["zèbre", "éléphant", "chameau"] },
  { emoji: "🌵", mot: "cactus",    fausses: ["palmier", "bambou", "arbuste"] },
  { emoji: "🦜", mot: "perroquet", fausses: ["toucan", "flamant", "pélican"] },
  { emoji: "🐉", mot: "dragon",    fausses: ["dauphin", "lion", "serpent"] },
  { emoji: "🏔️", mot: "montagne",  fausses: ["colline", "falaise", "volcan"] },
];

const MOTS_IMAGES_CE2 = [
  { emoji: "🗺️", mot: "carte",        fausses: ["boussole","atlas","globe"] },
  { emoji: "🏛️", mot: "monument",     fausses: ["château","temple","musée"] },
  { emoji: "🔭", mot: "télescope",    fausses: ["microscope","lunette","jumelle"] },
  { emoji: "🧬", mot: "biologie",     fausses: ["chimie","physique","médecine"] },
  { emoji: "⚗️", mot: "expérience",   fausses: ["mélange","réaction","chimie"] },
  { emoji: "🎭", mot: "théâtre",      fausses: ["cinéma","cirque","spectacle"] },
  { emoji: "📰", mot: "journal",      fausses: ["magazine","livre","affiche"] },
  { emoji: "🧭", mot: "boussole",     fausses: ["carte","compas","montre"] },
  { emoji: "🏗️", mot: "construction", fausses: ["bâtiment","usine","chantier"] },
  { emoji: "🎨", mot: "peinture",     fausses: ["dessin","sculpture","photographie"] },
  { emoji: "🌡️", mot: "température",  fausses: ["météo","chaleur","mesure"] },
  { emoji: "💻", mot: "ordinateur",   fausses: ["tablette","téléphone","écran"] },
];

export function lancerLecture() {
  elTitre.textContent = "📚 Lecture";
  const liste = estCE2() ? MOTS_IMAGES_CE2 : estCE1() ? MOTS_IMAGES_CE1 : MOTS_IMAGES_CP;
  const item = liste[Math.floor(Math.random() * liste.length)];

  elQuestion.innerHTML =
    "<p style='font-size:0.95rem;margin-bottom:0.25rem'>Quel mot correspond à cette image ?</p>" +
    `<span style="font-size:4.5rem;line-height:1.2;display:block">${item.emoji}</span>`;

  const fausses = melanger(item.fausses).slice(0, 3);
  const options = melanger([item.mot, ...fausses]);
  setBonneReponse(options.indexOf(item.mot));

  elChoix.innerHTML = "";
  options.forEach((mot, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = mot;
    b.dataset.valeur = String(idx);
    b.addEventListener("click", () => apresReponse(idx, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── Sons (phonétique Montessori) ──────────────────────────────────────────────
const MOTS_SONS_CP = [
  { mot: "POMME", emoji: "🍎", initial: "P", final: "M" },
  { mot: "BATEAU", emoji: "⛵", initial: "B", final: "O" },
  { mot: "CHAT", emoji: "🐱", initial: "CH", final: "A" },
  { mot: "DENT", emoji: "🦷", initial: "D", final: "AN" },
  { mot: "FLEUR", emoji: "🌸", initial: "F", final: "R" },
  { mot: "LAPIN", emoji: "🐰", initial: "L", final: "IN" },
  { mot: "LIVRE", emoji: "📖", initial: "L", final: "R" },
  { mot: "MAISON", emoji: "🏠", initial: "M", final: "ON" },
  { mot: "OISEAU", emoji: "🐦", initial: "OI", final: "O" },
  { mot: "PLUIE", emoji: "🌧️", initial: "P", final: "I" },
  { mot: "RENARD", emoji: "🦊", initial: "R", final: "R" },
  { mot: "SAPIN", emoji: "🎄", initial: "S", final: "IN" },
  { mot: "TOMATE", emoji: "🍅", initial: "T", final: "T" },
  { mot: "VACHE", emoji: "🐄", initial: "V", final: "CH" },
  { mot: "MOUTON", emoji: "🐑", initial: "M", final: "ON" },
  { mot: "VÉLO", emoji: "🚲", initial: "V", final: "O" },
];

const SONS_CE1 = [
  { mot: "BOUCHE", emoji: "👄", son: "OU", fausses: ["ON", "AN", "OI"] },
  { mot: "LAPIN", emoji: "🐰", son: "IN", fausses: ["OU", "ON", "OI"] },
  { mot: "MOUTON", emoji: "🐑", son: "ON", fausses: ["IN", "AN", "OI"] },
  { mot: "ORANGE", emoji: "🍊", son: "AN", fausses: ["ON", "IN", "OU"] },
  { mot: "CITRON", emoji: "🍋", son: "ON", fausses: ["OU", "AN", "OI"] },
  { mot: "BLEU", emoji: "🔵", son: "EU", fausses: ["OU", "ON", "OI"] },
  { mot: "MAISON", emoji: "🏠", son: "ON", fausses: ["IN", "OU", "AN"] },
  { mot: "POISSON", emoji: "🐟", son: "OI", fausses: ["OU", "IN", "AN"] },
  { mot: "JARDIN", emoji: "🌱", son: "IN", fausses: ["ON", "OU", "OI"] },
  { mot: "ÉLÉPHANT", emoji: "🐘", son: "AN", fausses: ["ON", "IN", "OU"] },
  { mot: "HIBOU", emoji: "🦉", son: "OU", fausses: ["ON", "OI", "AN"] },
  { mot: "ÉTOILE", emoji: "⭐", son: "OI", fausses: ["OU", "ON", "IN"] },
];

const SONS_CE2 = [
  { mot: "MÉDAILLE", emoji: "🏅", son: "AILLE", fausses: ["EILLE", "EUILLE", "OUILLE"] },
  { mot: "GRENOUILLE", emoji: "🐸", son: "OUILLE", fausses: ["AILLE", "EILLE", "EUILLE"] },
  { mot: "ABEILLE", emoji: "🐝", son: "EILLE", fausses: ["AILLE", "EUILLE", "OUILLE"] },
  { mot: "FEUILLE", emoji: "🍃", son: "EUILLE", fausses: ["EILLE", "AILLE", "OUILLE"] },
  { mot: "BOUTEILLE", emoji: "🍾", son: "EILLE", fausses: ["AILLE", "EUILLE", "OUILLE"] },
  { mot: "CITROUILLE", emoji: "🎃", son: "OUILLE", fausses: ["AILLE", "EUILLE", "EILLE"] },
];

const POOL_SONS_CP = ["A", "B", "CH", "D", "F", "I", "L", "M", "O", "OU", "P", "R", "S", "T", "V", "AN", "ON", "IN"];

function poserSon(consigne, item, bonne, fausses) {
  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.3rem">${consigne}</p>` +
    `<span style="font-size:4rem;line-height:1.2;display:block">${item.emoji}</span>` +
    `<p style="font-size:1.8rem;font-weight:700;color:var(--primaire);letter-spacing:0.05em">${item.mot}</p>`;
  proposerMots(bonne, fausses);
}

export function lancerSons() {
  elTitre.textContent = "🔤 Les sons";
  if (estCE2() || estCE1()) {
    const item = tirer(estCE2() ? SONS_CE2 : SONS_CE1);
    poserSon("Quel son entends-tu dans ce mot ?", item, item.son, item.fausses);
    return;
  }
  const item = tirer(MOTS_SONS_CP);
  const demanderFinal = getDifficulte() >= 1 && Math.random() < 0.5;
  const bonne = demanderFinal ? item.final : item.initial;
  const position = demanderFinal ? "à la <strong>fin</strong>" : "au <strong>début</strong>";
  const fausses = melanger(POOL_SONS_CP.filter((son) => son !== bonne && !item.mot.startsWith(son))).slice(0, 3);
  poserSon(`Quel son entends-tu ${position} de ce mot ?`, item, bonne, fausses);
}

// ── Grammaire Montessori ──────────────────────────────────────────────────────
const PHRASES_GRAMMAIRE = [
  { phrase: "Le **chat** mange.", mot: "chat", nature: "nom" },
  { phrase: "La fille **court** vite.", mot: "court", nature: "verbe" },
  { phrase: "Un gros **chien** aboie.", mot: "chien", nature: "nom" },
  { phrase: "Le chat **mange** du poisson.", mot: "mange", nature: "verbe" },
  { phrase: "La **petite** souris dort.", mot: "petite", nature: "adjectif" },
  { phrase: "**Le** soleil brille.", mot: "Le", nature: "determinant" },
  { phrase: "Un **beau** jardin fleuri.", mot: "beau", nature: "adjectif" },
  { phrase: "Les enfants **jouent** dehors.", mot: "jouent", nature: "verbe" },
  { phrase: "**Une** pomme rouge tombe.", mot: "Une", nature: "determinant" },
  { phrase: "Le lapin **saute** haut.", mot: "saute", nature: "verbe" },
  { phrase: "La **grande** maison blanche.", mot: "grande", nature: "adjectif" },
  { phrase: "**Mon** renard est roux.", mot: "Mon", nature: "determinant" },
  { phrase: "Le **papillon** vole.", mot: "papillon", nature: "nom" },
  { phrase: "Les **jolies** fleurs parfumées.", mot: "jolies", nature: "adjectif" },
  { phrase: "**Ta** sœur chante bien.", mot: "Ta", nature: "determinant" },
  { phrase: "Les oiseaux **chantent** le matin.", mot: "chantent", nature: "verbe" },
  { phrase: "Une **grosse** tortue marche.", mot: "grosse", nature: "adjectif" },
  { phrase: "**L'**éléphant boit de l'eau.", mot: "L'", nature: "determinant" },
  { phrase: "Le **soleil** réchauffe la terre.", mot: "soleil", nature: "nom" },
  { phrase: "Les enfants **dessinent** des maisons.", mot: "dessinent", nature: "verbe" },
];

const NATURES_LABELS = {
  nom:         { label: "▲ Nom",         css: "grammaire-nom" },
  verbe:       { label: "● Verbe",        css: "grammaire-verbe" },
  adjectif:    { label: "▲ Adjectif",     css: "grammaire-adjectif" },
  determinant: { label: "▲ Déterminant",  css: "grammaire-determinant" },
};

const PHRASES_CM1 = [
  { phrase: "**Le chat** dort sur le canapé.", mot: "Le chat", nature: "sujet" },
  { phrase: "Les enfants **jouent** dans la cour.", mot: "jouent", nature: "verbe" },
  { phrase: "**La maîtresse** explique la leçon.", mot: "La maîtresse", nature: "sujet" },
  { phrase: "Le chien **court** très vite.", mot: "court", nature: "verbe" },
  { phrase: "**Les oiseaux** chantent dans le jardin.", mot: "Les oiseaux", nature: "sujet" },
  { phrase: "Marie **mange** une pomme rouge.", mot: "mange", nature: "verbe" },
  { phrase: "**Le soleil** réchauffe la terre.", mot: "Le soleil", nature: "sujet" },
  { phrase: "Les fleurs **poussent** au printemps.", mot: "poussent", nature: "verbe" },
];

const PHRASES_CM2 = [
  { phrase: "Je **le** mange.", mot: "le", nature: "cod" },
  { phrase: "Il **lui** parle tous les jours.", mot: "lui", nature: "coi" },
  { phrase: "Nous **les** voyons souvent.", mot: "les", nature: "cod" },
  { phrase: "Elle **leur** écrit une lettre.", mot: "leur", nature: "coi" },
  { phrase: "Tu **me** donnes ce livre.", mot: "me", nature: "coi" },
  { phrase: "Je **te** regarde.", mot: "te", nature: "cod" },
  { phrase: "Marie **nous** appelle.", mot: "nous", nature: "cod" },
  { phrase: "Paul **nous** répond.", mot: "nous", nature: "coi" },
  { phrase: "Léa mange **une pomme**.", mot: "une pomme", nature: "cod" },
  { phrase: "Tom parle **à sa sœur**.", mot: "à sa sœur", nature: "coi" },
  { phrase: "Nous regardons **un film**.", mot: "un film", nature: "cod" },
  { phrase: "Elle téléphone **à son ami**.", mot: "à son ami", nature: "coi" },
  { phrase: "Il **y** pense souvent.", mot: "y", nature: "coi" },
];

export function lancerGrammaire() {
  elTitre.textContent = "▲ Grammaire";
  const diff = getDifficulte();

  if (estCM2()) {
    const item = PHRASES_CM2[Math.floor(Math.random() * PHRASES_CM2.length)];
    const phraseHtml = item.phrase.replace(/\*\*(.+?)\*\*/g, '<strong class="mot-cible">$1</strong>');
    setBonneReponse(item.nature);
    elQuestion.innerHTML =
      `<p style="font-size:0.9rem;margin-bottom:0.5rem">Le mot en gras est-il un COD ou un COI ?</p>` +
      `<p style="font-size:1.3rem;font-weight:600;line-height:1.5">${phraseHtml}</p>`;
    elChoix.innerHTML = "";
    [
      { val: "cod", label: "COD (complément d'objet direct)" },
      { val: "coi", label: "COI (complément d'objet indirect)" },
    ].forEach(({ val, label }) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn-choix";
      b.style.cssText = "font-size:0.85rem;text-align:left;";
      b.textContent = label; b.dataset.valeur = val;
      b.addEventListener("click", () => apresReponseTexte(val, b, getBonneReponse()));
      elChoix.appendChild(b);
    });
    return;
  }

  if (estCM1()) {
    const item = PHRASES_CM1[Math.floor(Math.random() * PHRASES_CM1.length)];
    const phraseHtml = item.phrase.replace(/\*\*(.+?)\*\*/g, '<strong class="mot-cible">$1</strong>');
    setBonneReponse(item.nature);
    elQuestion.innerHTML =
      `<p style="font-size:0.9rem;margin-bottom:0.5rem">Le groupe en gras est-il le sujet ou le verbe ?</p>` +
      `<p style="font-size:1.3rem;font-weight:600;line-height:1.5">${phraseHtml}</p>`;
    elChoix.innerHTML = "";
    [
      { val: "sujet", label: "Sujet" },
      { val: "verbe", label: "Verbe" },
    ].forEach(({ val, label }) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn-choix";
      b.textContent = label; b.dataset.valeur = val;
      b.addEventListener("click", () => apresReponseTexte(val, b, getBonneReponse()));
      elChoix.appendChild(b);
    });
    return;
  }

  let naturesDisponibles;
  if (estCE2() || (estCE1() && diff >= 2)) {
    naturesDisponibles = ["nom", "verbe", "adjectif", "determinant"];
  } else if (estCE1() || diff >= 1) {
    naturesDisponibles = ["nom", "verbe", "adjectif"];
  } else {
    naturesDisponibles = ["nom", "verbe"];
  }

  const candidats = PHRASES_GRAMMAIRE.filter(p => naturesDisponibles.includes(p.nature));
  const item = candidats[Math.floor(Math.random() * candidats.length)];

  const phraseHtml = item.phrase.replace(/\*\*(.+?)\*\*/g, '<strong class="mot-cible">$1</strong>');
  setBonneReponse(item.nature);

  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.5rem">Quelle est la nature du mot en gras ?</p>` +
    `<p style="font-size:1.3rem;font-weight:600;line-height:1.5">${phraseHtml}</p>`;

  elChoix.innerHTML = "";
  naturesDisponibles.forEach(nature => {
    const info = NATURES_LABELS[nature];
    const b = document.createElement("button");
    b.type = "button";
    b.className = `btn-choix ${info.css}`;
    b.style.fontSize = "1rem";
    b.textContent = info.label;
    b.dataset.valeur = nature;
    b.addEventListener("click", () => apresReponseTexte(nature, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── Lecture de phrases (phrase → image) ──────────────────────────────────────
const SCENES_CP = [
  { emoji: "🐱😴", phrase: "Le chat dort.", fausses: ["Le chien mange.", "La fille court.", "Le lapin saute."] },
  { emoji: "🐶🏃", phrase: "Le chien court.", fausses: ["Le chat dort.", "La fille mange.", "Le chien dort."] },
  { emoji: "👧🍎", phrase: "La fille mange une pomme.", fausses: ["Le garçon boit.", "La fille dort.", "Le chat mange."] },
  { emoji: "☀️😎", phrase: "Il fait beau et chaud.", fausses: ["Il pleut beaucoup.", "Il neige dehors.", "Il fait froid."] },
  { emoji: "🐸🌿", phrase: "La grenouille saute dans l'herbe.", fausses: ["Le canard nage.", "Le lapin court.", "La grenouille dort."] },
  { emoji: "🎈🎉", phrase: "C'est une fête joyeuse.", fausses: ["Il fait froid.", "La fille pleure.", "Le chat miaule."] },
  { emoji: "📚✏️", phrase: "L'enfant lit et écrit.", fausses: ["L'enfant dort.", "Le chien joue.", "L'enfant mange."] },
  { emoji: "🚂🏔️", phrase: "Le train passe dans la montagne.", fausses: ["Le bateau navigue.", "L'avion vole.", "Le train est à l'arrêt."] },
  { emoji: "🌹🐝", phrase: "L'abeille butine la rose.", fausses: ["Le papillon vole.", "L'abeille dort.", "La fleur pousse."] },
  { emoji: "⛵🌊", phrase: "Le bateau vogue sur la mer.", fausses: ["Le train roule.", "L'oiseau vole.", "Le bateau est au port."] },
];

const SCENES_CE1 = [
  { emoji: "👦🎒🏫", phrase: "Le garçon part à l'école avec son cartable.", fausses: ["La fille rentre à la maison.", "Le garçon joue au parc.", "Le chien attend dehors."] },
  { emoji: "🌦️🌈", phrase: "Après la pluie, un arc-en-ciel apparaît.", fausses: ["Il neige toute la nuit.", "Le soleil se couche.", "Un orage éclate."] },
  { emoji: "🐦🌳🍂", phrase: "L'oiseau chante dans le grand arbre automnal.", fausses: ["Le renard dort sous l'arbre.", "La feuille tombe dans l'eau.", "L'oiseau cherche de la nourriture."] },
  { emoji: "👩‍🍳🥣🌡️", phrase: "La cuisinière prépare une soupe chaude.", fausses: ["Le boulanger fait du pain.", "La cuisinière mange une salade.", "Le cuisinier prépare un gâteau."] },
  { emoji: "🚀⭐🌙", phrase: "La fusée voyage parmi les étoiles vers la lune.", fausses: ["Le satellite tourne autour de la Terre.", "L'astronaute marche sur Mars.", "La comète traverse le ciel."] },
];

const SCENES_CE2 = [
  { emoji: "🏛️📜🗺️", phrase: "Les explorateurs ont découvert une ancienne carte du trésor.", fausses: ["Les pirates ont caché leur or.", "Les archéologues ont trouvé une momie.", "Les savants ont inventé une machine."] },
  { emoji: "🌱💧☀️", phrase: "La plante a besoin d'eau et de lumière pour grandir.", fausses: ["L'animal hiberne pendant l'hiver.", "La graine devient un arbre en cent ans.", "La fleur s'épanouit uniquement la nuit."] },
  { emoji: "🎻🎼🎭", phrase: "L'orchestre joue une symphonie devant un grand public.", fausses: ["Le chanteur répète sa chanson seul.", "Les danseurs répètent leur chorégraphie.", "Le pianiste compose une nouvelle mélodie."] },
];

export function lancerLecturePhrase() {
  elTitre.textContent = "🖼️ Lire une phrase";
  const liste = estCE2() ? SCENES_CE2 : estCE1() ? SCENES_CE1 : SCENES_CP;
  const item = liste[Math.floor(Math.random() * liste.length)];

  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.4rem">Quelle phrase correspond à cette image ?</p>` +
    `<span style="font-size:3.5rem;line-height:1.3;display:block;letter-spacing:0.05em">${item.emoji}</span>`;

  const options = melanger([item.phrase, ...item.fausses.slice(0, 3)]);
  setBonneReponse(item.phrase);
  elChoix.innerHTML = "";
  options.forEach(phrase => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.cssText = "font-size:0.85rem;text-align:left;padding:0.6rem 0.8rem;";
    b.textContent = phrase;
    b.dataset.valeur = phrase;
    b.addEventListener("click", () => apresReponseTexte(phrase, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── Phrase mobile (compléter la phrase — mot manquant) ────────────────────────
const PHRASES_TROU_CP = [
  { avant: "Le chat", trou: "mange", apres: "du poisson.", fausses: ["court", "dort", "saute"] },
  { avant: "La fille", trou: "dessine", apres: "une maison.", fausses: ["mange", "dort", "court"] },
  { avant: "Le soleil", trou: "brille", apres: "dans le ciel.", fausses: ["tombe", "mange", "court"] },
  { avant: "Le chien", trou: "aboie", apres: "très fort.", fausses: ["miaule", "chante", "vole"] },
  { avant: "Les enfants", trou: "jouent", apres: "dans le jardin.", fausses: ["volent", "nagent", "aboient"] },
  { avant: "Le lapin", trou: "saute", apres: "dans l'herbe.", fausses: ["nage", "vole", "miaule"] },
  { avant: "La petite fille", trou: "pleure", apres: "car elle est triste.", fausses: ["rit", "chante", "court"] },
  { avant: "L'oiseau", trou: "chante", apres: "sur la branche.", fausses: ["miaule", "aboie", "rugit"] },
];

const PHRASES_TROU_CE1 = [
  { avant: "Le boulanger", trou: "prépare", apres: "du pain délicieux.", fausses: ["boit", "dessine", "écoute"] },
  { avant: "Les élèves écoutent", trou: "attentivement", apres: "la maîtresse.", fausses: ["salement", "méchamment", "lourdement"] },
  { avant: "La tortue marche", trou: "lentement", apres: "dans le jardin.", fausses: ["lent", "lente", "lenteur"] },
  { avant: "Le vent", trou: "souffle", apres: "sur les arbres.", fausses: ["mange", "lit", "nage"] },
  { avant: "Chaque matin, le coq", trou: "chante", apres: "pour réveiller la ferme.", fausses: ["dort", "lit", "nage"] },
  { avant: "La rivière", trou: "coule", apres: "dans la vallée.", fausses: ["vole", "marche", "chante"] },
  { avant: "Les étoiles", trou: "brillent", apres: "dans la nuit noire.", fausses: ["aboient", "mangent", "nagent"] },
  { avant: "La bibliothèque est remplie de", trou: "livres", apres: "passionnants.", fausses: ["nuages", "poissons", "fourchettes"] },
];

const PHRASES_TROU_CE2 = [
  { avant: "Les chercheurs ont", trou: "découvert", apres: "une nouvelle espèce d'insecte.", fausses: ["repassé", "cuisiné", "colorié"] },
  { avant: "La cathédrale a été", trou: "construite", apres: "au Moyen Âge.", fausses: ["mangée", "plantée", "cuisinée"] },
  { avant: "Le photographe a", trou: "immortalisé", apres: "ce magnifique coucher de soleil.", fausses: ["mangé", "conduit", "planté"] },
  { avant: "Les astronautes", trou: "flottent", apres: "en apesanteur dans la station.", fausses: ["aboient", "fleurissent", "rouillent"] },
  { avant: "Les abeilles", trou: "pollinisent", apres: "les fleurs en récoltant le nectar.", fausses: ["repassent", "conduisent", "chantent"] },
];

export function lancerPhraseMobile() {
  elTitre.textContent = "📝 Phrase mobile";
  const liste = estCM2() || estCM1() || estCE2() ? PHRASES_TROU_CE2 : estCE1() ? PHRASES_TROU_CE1 : PHRASES_TROU_CP;
  const item = liste[Math.floor(Math.random() * liste.length)];

  setBonneReponse(item.trou);
  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.5rem">Quel mot manque dans cette phrase ?</p>` +
    `<p style="font-size:1.2rem;font-weight:600;line-height:1.6">` +
    `${item.avant} <span style="background:var(--primaire);color:white;padding:0.1em 0.5em;border-radius:0.4em">___</span> ${item.apres}` +
    `</p>`;

  const options = melanger([item.trou, ...item.fausses.slice(0, 3)]);
  elChoix.innerHTML = "";
  options.forEach(mot => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = mot;
    b.dataset.valeur = mot;
    b.addEventListener("click", () => apresReponseTexte(mot, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── Lecture + compréhension ───────────────────────────────────────────────────
const TEXTES_CE1 = [
  {
    texte: "Léa a un petit chat roux. Il s'appelle Caramel. Chaque soir, Caramel dort sur le lit de Léa.",
    question: "Comment s'appelle le chat de Léa ?",
    bonne: "Caramel",
    fausses: ["Foxy", "Léa", "Roux"],
  },
  {
    texte: "Tom aime beaucoup les livres. Il va à la bibliothèque tous les mercredis. Il rapporte toujours trois livres à la maison.",
    question: "Combien de livres Tom rapporte-t-il ?",
    bonne: "Trois",
    fausses: ["Un", "Deux", "Quatre"],
  },
  {
    texte: "Ce matin, il neige dans le jardin. Les enfants mettent leurs bottes et leur écharpe. Ils vont construire un bonhomme de neige.",
    question: "Que vont faire les enfants ?",
    bonne: "Un bonhomme de neige",
    fausses: ["Un château de sable", "Un gâteau", "Un dessin"],
  },
  {
    texte: "La ferme de Paul a des poules, des lapins et un cheval. Chaque matin, Paul ramasse les œufs des poules. Le cheval s'appelle Sultan.",
    question: "Comment s'appelle le cheval de Paul ?",
    bonne: "Sultan",
    fausses: ["Paul", "Poule", "Lapin"],
  },
  {
    texte: "Emma adore la peinture. Elle a des pinceaux de toutes les tailles. Hier, elle a peint un magnifique arc-en-ciel.",
    question: "Qu'a peint Emma hier ?",
    bonne: "Un arc-en-ciel",
    fausses: ["Un soleil", "Une maison", "Un chien"],
  },
];

const TEXTES_CE2 = [
  {
    texte: "Les dauphins sont des mammifères marins très intelligents. Ils communiquent entre eux grâce à des sifflements. Ils vivent en groupe.",
    question: "Comment les dauphins communiquent-ils ?",
    bonne: "Par des sifflements",
    fausses: ["Par des cris", "Par des gestes", "Par des couleurs"],
  },
  {
    texte: "Le Nil est le plus long fleuve d'Afrique. Il traverse plusieurs pays avant de se jeter dans la mer Méditerranée. Les Égyptiens anciens dépendaient de ses crues pour cultiver.",
    question: "Dans quelle mer se jette le Nil ?",
    bonne: "La mer Méditerranée",
    fausses: ["La mer Rouge", "L'océan Atlantique", "La mer Noire"],
  },
  {
    texte: "La photosynthèse permet aux plantes de fabriquer leur nourriture. Elles utilisent la lumière du soleil, l'eau et le dioxyde de carbone. En échange, elles rejettent de l'oxygène.",
    question: "Que rejettent les plantes grâce à la photosynthèse ?",
    bonne: "De l'oxygène",
    fausses: ["Du CO₂", "De l'eau", "De l'azote"],
  },
  {
    texte: "Gutenberg inventa l'imprimerie en Europe vers 1450. Cette invention permit de reproduire les livres beaucoup plus vite. Elle contribua à répandre les idées à travers le monde.",
    question: "Vers quelle année Gutenberg inventa-t-il l'imprimerie ?",
    bonne: "1450",
    fausses: ["1350", "1550", "1650"],
  },
  {
    texte: "Les abeilles jouent un rôle essentiel dans la pollinisation des fleurs. Sans elles, de nombreuses plantes ne pourraient pas se reproduire. Leur disparition menacerait l'agriculture mondiale.",
    question: "Quel rôle jouent les abeilles ?",
    bonne: "La pollinisation",
    fausses: ["La décomposition", "L'irrigation", "La photosynthèse"],
  },
];

const TEXTES_CM1 = [
  {
    texte: "Le renard est un animal sauvage très rusé. Il vit dans les forêts et les campagnes. La nuit, il chasse des lapins, des souris et des poules. Sa fourrure rousse lui permet de se cacher parmi les feuilles d'automne. Les petits renards s'appellent des renardeaux.",
    question: "Comment appelle-t-on les petits renards ?",
    bonne: "Des renardeaux",
    fausses: ["Des renards", "Des renardes", "Des renardins"],
  },
  {
    texte: "Au Moyen Âge, les chevaliers portaient une armure en métal pour se protéger au combat. Cette armure pouvait peser jusqu'à 25 kg. Les chevaliers devaient s'entraîner de nombreuses années pour manier leur épée et monter à cheval. La plupart des châteaux étaient entourés de douves remplies d'eau.",
    question: "Combien pouvait peser une armure de chevalier ?",
    bonne: "Jusqu'à 25 kg",
    fausses: ["Jusqu'à 10 kg", "Jusqu'à 50 kg", "Jusqu'à 5 kg"],
  },
  {
    texte: "Le système solaire comprend le Soleil et huit planètes. La Terre est la troisième planète à partir du Soleil. Elle est la seule planète connue à abriter la vie. Sa surface est couverte à 71 % par des océans. La Lune est le seul satellite naturel de la Terre.",
    question: "Quelle proportion de la Terre est couverte par les océans ?",
    bonne: "71 %",
    fausses: ["50 %", "85 %", "60 %"],
  },
  {
    texte: "La migration des oiseaux est un phénomène remarquable. Chaque automne, des millions d'oiseaux quittent nos régions pour passer l'hiver dans des pays plus chauds. Ils utilisent les étoiles, le Soleil et le champ magnétique terrestre pour s'orienter. Au printemps, ils reviennent pour se reproduire.",
    question: "Pourquoi les oiseaux migrent-ils en automne ?",
    bonne: "Pour passer l'hiver dans des pays plus chauds",
    fausses: ["Pour voir du pays", "Pour se reproduire", "Pour fuir les renards"],
  },
  {
    texte: "La photosynthèse est le processus par lequel les plantes fabriquent leur propre nourriture. Elles utilisent la lumière solaire, le dioxyde de carbone de l'air et l'eau du sol. En retour, elles produisent de l'oxygène. C'est pourquoi les forêts sont si importantes pour notre planète.",
    question: "Que produisent les plantes grâce à la photosynthèse ?",
    bonne: "De l'oxygène",
    fausses: ["Du CO₂", "De l'eau", "Du vent"],
  },
];

const TEXTES_CM2 = [
  {
    texte: "La démocratie est un système politique dans lequel le pouvoir appartient au peuple. Les citoyens élisent leurs représentants lors d'élections. En France, chaque citoyen de plus de 18 ans a le droit de voter. La démocratie garantit aussi des libertés fondamentales comme la liberté d'expression et la liberté de la presse.",
    question: "Quelle est l'idée principale de ce texte ?",
    bonne: "La démocratie donne le pouvoir au peuple",
    fausses: ["Les élections sont obligatoires", "La France est une dictature", "Voter est interdit avant 21 ans"],
  },
  {
    texte: "Le réchauffement climatique est causé principalement par les activités humaines. L'utilisation des énergies fossiles (pétrole, charbon, gaz) libère du dioxyde de carbone qui retient la chaleur dans l'atmosphère. Les conséquences incluent la montée du niveau des mers, des événements météorologiques extrêmes et la disparition d'espèces animales.",
    question: "Quelle est la principale cause du réchauffement climatique selon ce texte ?",
    bonne: "Les activités humaines et les énergies fossiles",
    fausses: ["Les volcans", "Le Soleil", "Les animaux"],
  },
  {
    texte: "Internet a révolutionné notre façon de communiquer et d'accéder à l'information. En quelques secondes, on peut contacter une personne à l'autre bout du monde. Cependant, il faut être vigilant : certaines informations sur Internet sont fausses. Il est important d'apprendre à vérifier les sources avant de croire ce qu'on lit.",
    question: "Quel conseil donne ce texte à propos d'Internet ?",
    bonne: "Vérifier les sources avant de croire une information",
    fausses: ["Ne jamais utiliser Internet", "Croire tout ce qu'on lit", "Internet est toujours fiable"],
  },
];

export function lancerLectureTexte() {
  elTitre.textContent = "📖 Lecture";
  const liste = estCM2() ? TEXTES_CM2 : estCM1() ? TEXTES_CM1 : estCE2() ? TEXTES_CE2 : TEXTES_CE1;
  const item = liste[Math.floor(Math.random() * liste.length)];

  setBonneReponse(item.bonne);
  elQuestion.innerHTML =
    `<div style="background:white;border-radius:0.8rem;padding:0.75rem 1rem;margin-bottom:0.6rem;font-size:0.95rem;line-height:1.6;text-align:left;box-shadow:0 2px 8px var(--ombre)">` +
    item.texte +
    `</div>` +
    `<p style="font-size:0.9rem;font-weight:700">${item.question}</p>`;

  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  elChoix.innerHTML = "";
  options.forEach(rep => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.style.cssText = "font-size:0.85rem;text-align:left;padding:0.6rem 0.8rem;";
    b.textContent = rep;
    b.dataset.valeur = rep;
    b.addEventListener("click", () => apresReponseTexte(rep, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── lancerConjugaison ─────────────────────────────────────────────────────────
const CONJ_CE1 = [
  { phrase: "Je ___ (chanter) une chanson.", bonne: "chante", fausses: ["chantes", "chantons", "chantez"] },
  { phrase: "Elle ___ (avoir) un chien.", bonne: "a", fausses: ["as", "avons", "ont"] },
  { phrase: "Nous ___ (être) fatigués.", bonne: "sommes", fausses: ["êtes", "sont", "es"] },
  { phrase: "Tu ___ (jouer) au foot.", bonne: "joues", fausses: ["joue", "jouons", "jouez"] },
  { phrase: "Ils ___ (marcher) vite.", bonne: "marchent", fausses: ["marche", "marchons", "marchez"] },
  { phrase: "Vous ___ (dessiner) bien.", bonne: "dessinez", fausses: ["dessine", "dessinons", "dessinent"] },
  { phrase: "Le chien ___ (courir) dans le jardin.", bonne: "court", fausses: ["courent", "courrons", "coures"] },
  { phrase: "Je ___ (être) content aujourd'hui.", bonne: "suis", fausses: ["es", "est", "sommes"] },
  { phrase: "Nous ___ (avoir) deux chats.", bonne: "avons", fausses: ["avez", "ont", "ai"] },
  { phrase: "Les enfants ___ (aimer) jouer dehors.", bonne: "aiment", fausses: ["aime", "aimons", "aimez"] },
];

const CONJ_CE2 = [
  { phrase: "Demain, elle ___ (partir) en voyage.", bonne: "partira", fausses: ["partait", "est partie", "partirons"] },
  { phrase: "Hier, nous ___ (manger) une pizza.", bonne: "avons mangé", fausses: ["mangeons", "mangerons", "avez mangé"] },
  { phrase: "L'année prochaine, ils ___ (visiter) Paris.", bonne: "visiteront", fausses: ["visitera", "ont visité", "visitaient"] },
  { phrase: "Hier, tu ___ (finir) tes devoirs.", bonne: "as fini", fausses: ["finis", "finiras", "a fini"] },
  { phrase: "En ce moment, je ___ (lire) un livre.", bonne: "lis", fausses: ["lirai", "lit", "lisais"] },
  { phrase: "La semaine prochaine, vous ___ (venir) chez moi.", bonne: "viendrez", fausses: ["viendront", "êtes venus", "veniez"] },
  { phrase: "Hier soir, il ___ (regarder) un film.", bonne: "a regardé", fausses: ["regarde", "regardera", "ont regardé"] },
  { phrase: "Bientôt, les oiseaux ___ (revenir) du Sud.", bonne: "reviendront", fausses: ["reviendra", "sont revenus", "revenaient"] },
  { phrase: "La semaine dernière, elles ___ (chanter) sur scène.", bonne: "ont chanté", fausses: ["chantent", "chanteront", "a chanté"] },
  { phrase: "Dans un an, je ___ (avoir) 10 ans.", bonne: "aurai", fausses: ["ai", "avais", "aie"] },
];

const CONJ_CM1 = [
  { phrase: "Hier, il ___ (manger) une pomme.", bonne: "a mangé", fausses: ["mange", "mangera", "ont mangé"] },
  { phrase: "Nous ___ (jouer) au foot hier.", bonne: "avons joué",   fausses: ["jouons", "jouerons", "avez joué"] },
  { phrase: "En ce moment, elles ___ (chanter) une chanson.", bonne: "chantent", fausses: ["chante", "chanteront", "chantaient"] },
  { phrase: "Hier soir, tu ___ (finir) tes devoirs.", bonne: "as fini", fausses: ["finis", "finiras", "a fini"] },
  { phrase: "Je ___ (avoir) faim maintenant.", bonne: "ai",          fausses: ["avais", "aurai", "aie"] },
  { phrase: "Hier, il ___ (être) malade.", bonne: "était", fausses: ["est", "sera", "étais"] },
  { phrase: "Hier, ils ___ (partir) très tôt.", bonne: "sont partis", fausses: ["partent", "partiront", "est parti"] },
  { phrase: "En ce moment, vous ___ (travailler) bien.", bonne: "travaillez", fausses: ["travaille", "travaillerez", "travailliez"] },
];

const CONJ_CM2 = [
  { phrase: "Si j'avais le temps, je ___ (voyager).", bonne: "voyagerais", fausses: ["voyage", "voyagerai", "voyageais"] },
  { phrase: "L'année prochaine, ils ___ (partir) en vacances.", bonne: "partiront", fausses: ["partira", "partaient", "partiraient"] },
  { phrase: "Quand j'___ (être) petit, j'aimais les bonbons.", bonne: "étais", fausses: ["suis", "serai", "serais"] },
  { phrase: "Si tu ___ (vouloir), tu pourrais réussir.", bonne: "voulais", fausses: ["veux", "voudras", "voudrais"] },
  { phrase: "Demain, nous ___ (finir) ce projet.", bonne: "finirons", fausses: ["finirez", "finissions", "finirions"] },
  { phrase: "Autrefois, les gens ___ (vivre) sans électricité.", bonne: "vivaient", fausses: ["vivent", "vivront", "vivraient"] },
  { phrase: "Si elle était là, elle ___ (aider) tout le monde.", bonne: "aiderait", fausses: ["aide", "aidera", "aidait"] },
  { phrase: "Vous ___ (choisir) votre métier quand vous serez grands.", bonne: "choisirez", fausses: ["choisiront", "choisiriez", "choisissiez"] },
];

export function lancerConjugaison() {
  elTitre.textContent = "✍️ Conjugaison";
  const pool = estCM2() ? CONJ_CM2 : estCM1() ? CONJ_CM1 : estCE2() ? CONJ_CE2 : CONJ_CE1;
  const item = pool[Math.floor(Math.random() * pool.length)];
  setBonneReponse(item.bonne);
  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.5rem">Quelle est la bonne conjugaison ?</p>` +
    `<p style="font-size:1.2rem;font-weight:600;line-height:1.6;background:white;border-radius:0.8rem;padding:0.75rem 1rem;box-shadow:0 2px 8px var(--ombre)">${item.phrase}</p>`;
  const options = melanger([item.bonne, ...item.fausses.slice(0, 3)]);
  elChoix.innerHTML = "";
  options.forEach(mot => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn-choix";
    b.style.fontSize = "1rem";
    b.textContent = mot; b.dataset.valeur = mot;
    b.addEventListener("click", () => apresReponseTexte(mot, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── lancerHomophones ──────────────────────────────────────────────────────────
const HOMOPHONES_CE2 = [
  { phrase: "Le chat ___ dormi toute la journée.", bonne: "a", fausse: "à" },
  { phrase: "Je vais ___ l'école à pied.", bonne: "à", fausse: "a" },
  { phrase: "Le ciel ___ bleu aujourd'hui.", bonne: "est", fausse: "et" },
  { phrase: "Elle mange une pomme ___ une poire.", bonne: "et", fausse: "est" },
  { phrase: "___ mange à midi dans la cantine.", bonne: "On", fausse: "Ont" },
  { phrase: "Les enfants ___ faim après l'école.", bonne: "ont", fausse: "on" },
  { phrase: "___ cartable est très lourd.", bonne: "Son", fausse: "Sont" },
  { phrase: "Les fleurs ___ très belles.", bonne: "sont", fausse: "son" },
  { phrase: "Tu préfères le chocolat ___ la vanille ?", bonne: "ou", fausse: "où" },
  { phrase: "___ habites-tu ?", bonne: "Où", fausse: "Ou" },
  { phrase: "___ vas-tu ?", bonne: "Où", fausse: "Ou" },
  { phrase: "Papa ___ acheté du pain.", bonne: "a", fausse: "à" },
  { phrase: "Il parle ___ son ami.", bonne: "à", fausse: "a" },
  { phrase: "Le chien ___ très gentil.", bonne: "est", fausse: "et" },
  { phrase: "La fille chante ___ danse.", bonne: "et", fausse: "est" },
  { phrase: "Le chat ___ sur le canapé.", bonne: "est", fausse: "et" },
  { phrase: "Tu habites ___ ?", bonne: "où", fausse: "ou" },
];

const HOMOPHONES_CM1 = [
  { phrase: "___ matin, le soleil brille fort.", bonne: "Ce", fausse: "Se" },
  { phrase: "Il ___ lève très tôt chaque jour.", bonne: "se", fausse: "ce" },
  { phrase: "Pose le livre ___.", bonne: "là", fausse: "la" },
  { phrase: "___ fille est très gentille.", bonne: "La", fausse: "Là" },
  { phrase: "Je ___ vois souvent dans le parc.", bonne: "la", fausse: "là" },
  { phrase: "Reste ___, ne bouge pas !", bonne: "là", fausse: "la" },
  { phrase: "___ problème est difficile.", bonne: "Ce", fausse: "Se" },
  { phrase: "Le chat ___ cache sous le lit.", bonne: "se", fausse: "ce" },
  ...HOMOPHONES_CE2,
];

const HOMOPHONES_CM2 = [
  { phrase: "Regarde ___ nuages, là-haut !", bonne: "ces", fausse: "ses" },
  { phrase: "Paul lave ___ propres mains.", bonne: "ses", fausse: "ces" },
  { phrase: "Tu vois ___ oiseaux, là-bas ?", bonne: "ces", fausse: "ses" },
  { phrase: "Léa joue avec ___ propres jouets.", bonne: "ses", fausse: "ces" },
  { phrase: "Ils aiment ___ maîtresse.", bonne: "leur", fausse: "leurs" },
  { phrase: "Elles rangent ___ affaires.", bonne: "leurs", fausse: "leur" },
  { phrase: "Il ___ a dit bonjour.", bonne: "leur", fausse: "leurs" },
  { phrase: "Les enfants prennent ___ goûters.", bonne: "leurs", fausse: "leur" },
  ...HOMOPHONES_CM1,
];

export function lancerHomophones() {
  elTitre.textContent = "📝 Homophones";
  const pool = estCM2() ? HOMOPHONES_CM2 : estCM1() ? HOMOPHONES_CM1 : HOMOPHONES_CE2;
  const item = pool[Math.floor(Math.random() * pool.length)];
  setBonneReponse(item.bonne);
  const phraseAff = item.phrase.replace("___",
    `<span style="background:var(--primaire);color:white;padding:0.1em 0.5em;border-radius:0.4em">___</span>`);
  elQuestion.innerHTML =
    `<p style="font-size:0.9rem;margin-bottom:0.3rem">Quel mot complète la phrase ?</p>` +
    `<p style="font-size:0.75rem;color:#6c5ce7;background:#f0eeff;border-radius:0.5rem;padding:0.35rem 0.7rem;margin-bottom:0.5rem;display:inline-block">` +
    `💬 <strong>Homophones</strong> = mots qui se prononcent pareil mais ne s'écrivent pas pareil</p>` +
    `<p style="font-size:1.2rem;font-weight:600;line-height:1.8;background:white;border-radius:0.8rem;padding:0.75rem 1rem;box-shadow:0 2px 8px var(--ombre)">${phraseAff}</p>`;
  elChoix.innerHTML = "";
  melanger([item.bonne, item.fausse]).forEach(mot => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn-choix";
    b.style.cssText = "font-size:1.4rem;font-weight:700;min-width:5rem;";
    b.textContent = mot; b.dataset.valeur = mot;
    b.addEventListener("click", () => apresReponseTexte(mot, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── lancerSynonymes ───────────────────────────────────────────────────────────
const SYNONYMES_CE1 = [
  { mot: "rapide", syn: "vif", ant: "lent", theme: "vitesse" },
  { mot: "grand", syn: "immense", ant: "petit", theme: "taille" },
  { mot: "beau", syn: "joli", ant: "laid", theme: "beauté" },
  { mot: "content", syn: "heureux", ant: "triste", theme: "joie" },
  { mot: "chaud", syn: "brûlant", ant: "froid", theme: "chaleur" },
  { mot: "fort", syn: "puissant", ant: "faible", theme: "force" },
  { mot: "vieux", syn: "âgé", ant: "jeune", theme: "âge" },
  { mot: "drôle", syn: "amusant", ant: "ennuyeux", theme: "humour" },
];

const SYNONYMES_CE2 = [
  { mot: "courageux", syn: "brave", ant: "peureux", theme: "courage" },
  { mot: "difficile", syn: "compliqué", ant: "facile", theme: "effort" },
  { mot: "tranquille", syn: "calme", ant: "agité", theme: "calme" },
  { mot: "intelligent", syn: "malin", ant: "bête", theme: "esprit" },
  { mot: "bizarre", syn: "étrange", ant: "normal", theme: "étrange" },
  { mot: "joyeux", syn: "gai", ant: "malheureux", theme: "joie" },
  { mot: "énorme", syn: "gigantesque", ant: "minuscule", theme: "taille" },
  { mot: "casser", syn: "briser", ant: "réparer", theme: "casse" },
];

const SYNONYMES_CM1 = [
  { mot: "minuscule", syn: "infime", ant: "colossal", theme: "taille" },
  { mot: "furieux", syn: "enragé", ant: "apaisé", theme: "calme" },
  { mot: "lumineux", syn: "brillant", ant: "sombre", theme: "lumière" },
  { mot: "précis", syn: "exact", ant: "approximatif", theme: "précision" },
  { mot: "agréable", syn: "plaisant", ant: "désagréable", theme: "plaisir" },
  { mot: "solide", syn: "résistant", ant: "fragile", theme: "force" },
];

const SYNONYMES_CM2 = [
  { mot: "bénéfique", syn: "favorable", ant: "nuisible", theme: "bien" },
  { mot: "abondant", syn: "copieux", ant: "rare", theme: "quantité" },
  { mot: "audacieux", syn: "intrépide", ant: "timide", theme: "courage" },
  { mot: "perspicace", syn: "clairvoyant", ant: "naïf", theme: "esprit" },
  { mot: "bavard", syn: "loquace", ant: "silencieux", theme: "parole" },
  { mot: "célèbre", syn: "illustre", ant: "inconnu", theme: "gloire" },
];

export function lancerSynonymes() {
  elTitre.textContent = "🔁 Synonymes";
  let pool;
  if (estCM2()) pool = [...SYNONYMES_CM1, ...SYNONYMES_CM2];
  else if (estCM1()) pool = [...SYNONYMES_CE2, ...SYNONYMES_CM1];
  else if (estCE2()) pool = [...SYNONYMES_CE1, ...SYNONYMES_CE2];
  else pool = SYNONYMES_CE1;

  const item = tirer(pool);
  const demanderSynonyme = Math.random() < 0.5;
  const bonne = demanderSynonyme ? item.syn : item.ant;
  const consigne = demanderSynonyme
    ? "Quel mot veut dire <strong>presque la même chose</strong> ?"
    : "Quel mot veut dire <strong>le contraire</strong> ?";
  elQuestion.innerHTML =
    `<p style="font-size:0.95rem;margin-bottom:0.5rem">${consigne}</p>` +
    `<p style="font-size:2rem;font-weight:700;color:var(--primaire);margin:0.4rem 0">${item.mot}</p>`;

  // Un mot du même thème pourrait être une deuxième bonne réponse.
  const autres = pool.filter((p) => p.theme !== item.theme);
  const fausses = melanger(autres).slice(0, 2).map((p) => tirer([p.syn, p.ant]));
  proposerMots(bonne, [demanderSynonyme ? item.ant : item.syn, ...fausses]);
}
