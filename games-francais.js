// games-francais.js — types et formes de phrases, préfixes et suffixes

import { elQuestion, elTitre, estCE1, estGrand } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

const PHRASES = {
  "Elle raconte": [
    "Le chat dort sur le lit.", "Nous mangeons à midi.", "Ma sœur aime la musique.", "Il pleut depuis ce matin.",
    "Les enfants jouent dans la cour.", "Le train arrive en gare.", "Tom a perdu son bonnet.",
  ],
  "Elle pose une question": [
    "Où est mon cartable ?", "Veux-tu jouer avec moi ?", "Quand partez-vous ?", "Qui a mangé le gâteau ?",
    "Est-ce que tu viens demain ?", "Pourquoi le bébé pleure-t-il ?", "Combien coûte ce livre ?",
  ],
  "Elle donne un ordre": [
    "Range ta chambre.", "Fermez la porte.", "Mange ta soupe.", "Écoutez la consigne.",
    "Prends ton manteau.", "Attendez votre tour.", "Ne cours pas dans l'escalier.",
  ],
};

const NOMS_GRANDS = {
  "Elle raconte": "Déclarative (elle raconte)",
  "Elle pose une question": "Interrogative (elle demande)",
  "Elle donne un ordre": "Impérative (elle ordonne)",
};

const NEGATIONS = [
  ["Le chat dort.", "Le chat ne dort pas.", "Le chat dort bien.", "Le chat dort-il ?"],
  ["Léa mange une pomme.", "Léa ne mange pas de pomme.", "Léa mange deux pommes.", "Léa mange-t-elle une pomme ?"],
  ["Nous partons demain.", "Nous ne partons pas demain.", "Nous partons aujourd'hui.", "Partons-nous demain ?"],
  ["Il pleut.", "Il ne pleut pas.", "Il pleut beaucoup.", "Pleut-il ?"],
  ["Tu joues encore.", "Tu ne joues plus.", "Tu joues souvent.", "Joues-tu encore ?"],
  ["Paul arrive toujours en retard.", "Paul n'arrive jamais en retard.", "Paul arrive parfois en retard.", "Paul arrive-t-il en retard ?"],
  ["Je vois quelqu'un.", "Je ne vois personne.", "Je vois ton frère.", "Vois-tu quelqu'un ?"],
  ["Elle a faim.", "Elle n'a pas faim.", "Elle a très faim.", "A-t-elle faim ?"],
];

const EXCLAMATIVES = [
  ["Comme ce jardin est beau !", "Ce jardin est beau.", "Ce jardin est-il beau ?"],
  ["Quelle belle surprise !", "C'est une surprise.", "Est-ce une surprise ?"],
  ["Que cette soupe est chaude !", "Cette soupe est chaude.", "Cette soupe est-elle chaude ?"],
  ["Quel grand château !", "Le château est grand.", "Le château est-il grand ?"],
  ["Comme tu as grandi !", "Tu as grandi.", "As-tu grandi ?"],
  ["Qu'il fait froid !", "Il fait froid.", "Fait-il froid ?"],
];

function encadrer(phrase) {
  return `<p style="font-size:1.3rem;font-weight:600;line-height:1.5">${phrase}</p>`;
}

function poserType() {
  const types = Object.keys(PHRASES);
  const bonne = tirer(types);
  const nom = (t) => (estCE1() ? t : NOMS_GRANDS[t]);
  elQuestion.innerHTML = `<p>${estCE1() ? "Que fait cette phrase ?" : "Quel est le type de cette phrase ?"}</p>${encadrer(tirer(PHRASES[bonne]))}`;
  proposerMots(nom(bonne), types.filter((t) => t !== bonne).map(nom));
}

function poserNegation() {
  const [phrase, bonne, ...fausses] = tirer(NEGATIONS);
  elQuestion.innerHTML = `<p>Quelle phrase dit <strong>le contraire</strong>, à la forme négative ?</p>${encadrer(phrase)}`;
  proposerMots(bonne, fausses);
}

function poserExclamation() {
  const [bonne, ...fausses] = tirer(EXCLAMATIVES);
  elQuestion.innerHTML = "<p>Quelle phrase est <strong>exclamative</strong> ? Elle montre une émotion.</p>";
  proposerMots(bonne, fausses);
}

export function lancerTypesPhrases() {
  elTitre.textContent = "💬 Les phrases";
  tirer(estCE1() ? [poserType, poserType, poserNegation] : [poserType, poserNegation, poserExclamation])();
}

const CONSTRUIRE = [
  ["lire encore", "relire", ["délire", "lecture"]],
  ["faire encore", "refaire", ["défaire", "parfaire"]],
  ["le contraire de « faire un nœud »", "défaire", ["refaire", "faisable"]],
  ["le contraire de « possible »", "impossible", ["possibilité", "possiblement"]],
  ["le contraire de « heureux »", "malheureux", ["heureusement", "bienheureux"]],
  ["le contraire de « coiffer »", "décoiffer", ["recoiffer", "coiffeur"]],
  ["une petite fille", "une fillette", ["une filiale", "un fils"]],
  ["une petite maison", "une maisonnette", ["une maisonnée", "un maçon"]],
  ["la personne qui danse", "un danseur", ["une danse", "dansant"]],
  ["la personne qui vend", "un vendeur", ["une vente", "vendu"]],
  ["l'arbre qui donne des pommes", "un pommier", ["une pommade", "un pompier"]],
  ["que l'on peut laver", "lavable", ["laveur", "lavage"]],
  ["de façon lente", "lentement", ["lenteur", "ralentir"]],
];

const CONSTRUIRE_CM = [
  ["qui n'est pas lisible", "illisible", ["lisiblement", "lisibilité"]],
  ["qui n'est pas régulier", "irrégulier", ["régulièrement", "régularité"]],
  ["qui n'est pas connu", "inconnu", ["reconnu", "connaisseur"]],
  ["avant l'histoire", "la préhistoire", ["un historien", "historique"]],
  ["le fait d'être triste", "la tristesse", ["tristement", "attrister"]],
  ["devenir plus grand", "grandir", ["grandeur", "grandement"]],
  ["sous la mer", "sous-marin", ["marinier", "mariner"]],
  ["entre plusieurs nations", "international", ["nationalité", "nationaliser"]],
];

const SENS = [
  ["« re » dans <strong>recommencer</strong>", "encore une fois", ["le contraire", "avant"]],
  ["« dé » dans <strong>débrancher</strong>", "le contraire", ["encore une fois", "trop petit"]],
  ["« im » dans <strong>impoli</strong>", "le contraire", ["encore une fois", "avant"]],
  ["« ette » dans <strong>maisonnette</strong>", "plus petit", ["plus grand", "le contraire"]],
  ["« eur » dans <strong>chanteur</strong>", "la personne qui le fait", ["plus petit", "le contraire"]],
  ["« able » dans <strong>mangeable</strong>", "que l'on peut faire", ["la personne qui le fait", "plus petit"]],
];

const SENS_CM = [
  ["« pré » dans <strong>préhistoire</strong>", "avant", ["après", "contre"]],
  ["« anti » dans <strong>antivol</strong>", "contre", ["avant", "encore une fois"]],
  ["« bi » dans <strong>bicolore</strong>", "deux", ["trois", "sans"]],
  ["« tri » dans <strong>triangle</strong>", "trois", ["deux", "avant"]],
];

export function lancerPrefixesSuffixes() {
  elTitre.textContent = "🧩 Construire un mot";
  if (Math.random() < 0.6) {
    const [sens, bonne, fausses] = tirer(estGrand() ? [...CONSTRUIRE, ...CONSTRUIRE_CM] : CONSTRUIRE);
    elQuestion.innerHTML = `<p>Quel mot veut dire :</p>${encadrer(sens)}`;
    proposerMots(bonne, fausses);
    return;
  }
  const [morceau, bonne, fausses] = tirer(estGrand() ? [...SENS, ...SENS_CM] : SENS);
  elQuestion.innerHTML = `<p>Que veut dire ce petit morceau ?</p>${encadrer(morceau)}`;
  proposerMots(bonne, fausses);
}
