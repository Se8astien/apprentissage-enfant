// games-comprehension.js — ComprendreTexte: compréhension progressive par questions
// Niveaux: CE2 (qui/quoi) → CM1 (pourquoi/comment) → CM2 (inférence/critique)
// Pédagogie: apprendre à poser les BONNES questions pour comprendre

import { elTitre, elQuestion, getNiveauCourant, NIVEAU } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

// ============================================================================
// TEXTES PAR NIVEAU (avec images emoji pour contexte)
// ============================================================================

const TEXTES_CE2 = [
  {
    titre: "La Cabane dans l'Arbre",
    texte: "Léo a construit une cabane. Elle est dans un grand chêne. Ses copains viennent y jouer après l'école. Ils jouent à des jeux de détectives.",
    emoji: "🌳",
    questions: [
      { type: "qui", q: "Qui a construit la cabane ?", opts: ["Léo", "Un copain", "Papa"], bonne: "Léo" },
      { type: "quoi", q: "Où est la cabane ?", opts: ["Dans un chêne", "En bas de l'arbre", "Sur le toit"], bonne: "Dans un chêne" },
      { type: "quoi", q: "Que font les copains dans la cabane ?", opts: ["Ils jouent", "Ils dorment", "Ils mangent du gâteau"], bonne: "Ils jouent" },
    ]
  },
  {
    titre: "Le Gâteau d'Anniversaire",
    texte: "Marine a 8 ans aujourd'hui. Maman a préparé un gâteau au chocolat. Papa a acheté des ballons rouges et bleus. Tous les copains de Marine viennent fêter son anniversaire.",
    emoji: "🎂",
    questions: [
      { type: "qui", q: "Qui fête son anniversaire ?", opts: ["Marine", "Maman", "Papa"], bonne: "Marine" },
      { type: "quoi", q: "Quel âge a Marine ?", opts: ["7 ans", "8 ans", "9 ans"], bonne: "8 ans" },
      { type: "quoi", q: "Quelle couleur ont les ballons ?", opts: ["Rouges et bleus", "Juste rouges", "Jaunes et verts"], bonne: "Rouges et bleus" },
    ]
  },
  {
    titre: "Le Chat Noir",
    texte: "Il y a un chat noir qui vit près de l'école. Il s'appelle Minou. Les enfants lui donnent à manger. Le chat aime jouer avec une balle rouge.",
    emoji: "🐱",
    questions: [
      { type: "qui", q: "Quel est le nom du chat ?", opts: ["Minou", "Félix", "Tom"], bonne: "Minou" },
      { type: "quoi", q: "De quelle couleur est le chat ?", opts: ["Noir", "Gris", "Blanc"], bonne: "Noir" },
      { type: "quoi", q: "Avec quoi le chat aime-t-il jouer ?", opts: ["Une balle rouge", "Une corde", "Une souris"], bonne: "Une balle rouge" },
    ]
  },
];

const TEXTES_CM1 = [
  {
    titre: "Marine a Peur des Abeilles",
    texte: "Marine a peur des abeilles. Elle n'aime pas aller au jardin. Sa maman a acheté des fleurs. Elle les a mises près de la maison. Maintenant, Marine ne peut pas jouer dehors.",
    emoji: "🐝",
    questions: [
      { type: "qui", q: "Qui a peur des abeilles ?", opts: ["Marine", "Maman", "Papa"], bonne: "Marine" },
      { type: "pourquoi", q: "Pourquoi Marine ne peut-elle pas jouer dehors ?", opts: ["Elle a peur des abeilles et il y a des fleurs", "Elle est malade", "Elle n'aime pas dehors"], bonne: "Elle a peur des abeilles et il y a des fleurs" },
      { type: "comment", q: "Qu'aurait pu faire maman pour aider Marine ?", opts: ["Mettre les fleurs ailleurs", "Ignorer sa peur", "Lui acheter plus de fleurs"], bonne: "Mettre les fleurs ailleurs" },
    ]
  },
  {
    titre: "L'Accident du Vélo",
    texte: "Thomas était pressé d'aller à l'école. Il a pédalé très vite. Il n'a pas regardé la route. Un caillou sur la route a fait tomber son vélo. Thomas s'est fait mal au bras. Il est allé à l'hôpital.",
    emoji: "🚴",
    questions: [
      { type: "qui", q: "Qui a eu un accident ?", opts: ["Thomas", "L'école", "Un caillou"], bonne: "Thomas" },
      { type: "pourquoi", q: "Pourquoi Thomas est-il tombé ?", opts: ["Il était pressé et n'a pas vu le caillou", "Il était malade", "La route était mouillée"], bonne: "Il était pressé et n'a pas vu le caillou" },
      { type: "lecon", q: "Quelle leçon Thomas devrait apprendre ?", opts: ["Regarder la route en pédalant", "Ne jamais aller à l'école", "Aller plus vite"], bonne: "Regarder la route en pédalant" },
    ]
  },
];

const TEXTES_CM2 = [
  {
    titre: "L'Ami Oublié",
    texte: "Julien et Marc sont meilleurs amis depuis 3 ans. Ils font tout ensemble. Un jour, Julien organise sa fête d'anniversaire. Il oublie d'inviter Marc. Marc l'apprend par quelqu'un d'autre. Il ne parle plus à Julien.",
    emoji: "😢",
    questions: [
      { type: "qui", q: "Qui a oublié d'inviter Marc ?", opts: ["Julien", "Un copain", "Les parents"], bonne: "Julien" },
      { type: "emotion", q: "Comment se sent probablement Marc ?", opts: ["Triste et blessé", "Heureux", "Indifférent"], bonne: "Triste et blessé" },
      { type: "critique", q: "Julien a-t-il bien agi ?", opts: ["Non, il a oublié son meilleur ami", "Oui, c'est normal", "Ce n'est pas grave"], bonne: "Non, il a oublié son meilleur ami" },
      { type: "solution", q: "Que devrait faire Julien pour arranger les choses ?", opts: ["S'excuser sincèrement à Marc", "Continuer comme si de rien n'était", "Inviter Marc la prochaine fois"], bonne: "S'excuser sincèrement à Marc" },
    ]
  },
  {
    titre: "Le Secret",
    texte: "Lisa a entendu un secret sur sa meilleure amie Célia. Elle a promis de ne pas le répéter. Mais elle brûle de le dire à Célia. Elle pense que c'est important que Célia sache. Finalement, Lisa décide de ne rien dire.",
    emoji: "🤫",
    questions: [
      { type: "dilemme", q: "Pourquoi est-ce difficile pour Lisa ?", opts: ["Elle veut protéger son amie ET respecter la confiance", "Elle est méchante", "Elle n'aime pas Célia"], bonne: "Elle veut protéger son amie ET respecter la confiance" },
      { type: "critique", q: "Que décide Lisa à la fin ?", opts: ["Elle ne dit rien", "Elle raconte tout", "Elle écrit une lettre"], bonne: "Elle ne dit rien" },
    ]
  },
];

// ============================================================================
// ORCHESTRATEUR: sélectionne texte et questions adaptées
// ============================================================================

export async function lancerComprendreTexte() {
  const niveau = getNiveauCourant();

  let ensemble_textes;

  if (niveau === NIVEAU.CE2) {
    ensemble_textes = TEXTES_CE2;
  } else if (niveau === NIVEAU.CM1) {
    ensemble_textes = TEXTES_CM1;
  } else if (niveau === NIVEAU.CM2) {
    ensemble_textes = TEXTES_CM2;
  } else {
    // CP/CE1: pas encore niveau compréhension
    ensemble_textes = TEXTES_CE2.slice(0, 1); // texte très simple
  }

  // Choisir texte aléatoire
  const texte_courant = ensemble_textes[Math.floor(Math.random() * ensemble_textes.length)];

  // Afficher le texte avec emoji contexte
  afficherTexteAvecQuestions(texte_courant);
}

function afficherTexteAvecQuestions({ titre, texte, emoji, questions }) {
  const { q, opts, bonne } = tirer(questions);
  elTitre.textContent = `📖 ${titre}`;
  elQuestion.innerHTML = `
    <div style="background:#fbfbff;border-radius:0.8rem;padding:0.8rem;margin-bottom:0.8rem;border-left:4px solid #6c5ce7;text-align:left">
      <p style="font-size:1rem;line-height:1.6;color:#2d3436;margin:0">${emoji} ${texte}</p>
    </div>
    <p><strong>${q}</strong></p>
  `;
  proposerMots(bonne, opts.filter((o) => o !== bonne));
}

// ============================================================================
// Variantes spécialisées par niveau (optionnel)
// ============================================================================

export async function lancerComprendreTexteCE2() {
  const texte_courant = TEXTES_CE2[Math.floor(Math.random() * TEXTES_CE2.length)];
  afficherTexteAvecQuestions(texte_courant);
}

export async function lancerComprendreTexteCM1() {
  const texte_courant = TEXTES_CM1[Math.floor(Math.random() * TEXTES_CM1.length)];
  afficherTexteAvecQuestions(texte_courant);
}

export async function lancerComprendreTexteCM2() {
  const texte_courant = TEXTES_CM2[Math.floor(Math.random() * TEXTES_CM2.length)];
  afficherTexteAvecQuestions(texte_courant);
}
