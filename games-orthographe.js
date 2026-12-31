// games-orthographe.js — OrthoPuzzle : orthographe d'usage progressive
// Niveaux: CE1 (homophones) → CE2 (sons) → CM1 (pluriels) → CM2 (difficultés)
// Pédagogie: Pattern + Exception (pas de règles abstraites)

import { elTitre, elQuestion, estCE2, estCM1, estCM2 } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

// ============================================================================
// CE1: Homophones simples (et/est, a/à, on/ont)
// ============================================================================

const HOMOPHONES_CE1 = [
  { reponse: "et", alt: "est", exemple: "Je suis allé au parc ___ j'ai joué.", explication: "Remplace par « était ». Si la phrase marche, écris « est ». Sinon, écris « et »." },
  { reponse: "est", alt: "et", exemple: "Mon chat ___ noir.", explication: "Remplace par « était ». Si la phrase marche, écris « est ». Sinon, écris « et »." },
  { reponse: "et", alt: "est", exemple: "Lila mange une pomme ___ une poire.", explication: "Remplace par « était ». Si la phrase marche, écris « est ». Sinon, écris « et »." },
  { reponse: "a", alt: "à", exemple: "Elle ___ une balle rouge.", explication: "Remplace par « avait ». Si la phrase marche, écris « a ». Sinon, écris « à »." },
  { reponse: "à", alt: "a", exemple: "Nous jouons ___ la balle.", explication: "Remplace par « avait ». Si la phrase marche, écris « a ». Sinon, écris « à »." },
  { reponse: "à", alt: "a", exemple: "Papa va ___ la piscine.", explication: "Remplace par « avait ». Si la phrase marche, écris « a ». Sinon, écris « à »." },
  { reponse: "on", alt: "ont", exemple: "Ce soir, ___ joue au parc.", explication: "Remplace par « avaient ». Si la phrase marche, écris « ont ». Sinon, écris « on »." },
  { reponse: "ont", alt: "on", exemple: "Les enfants ___ joué dehors.", explication: "Remplace par « avaient ». Si la phrase marche, écris « ont ». Sinon, écris « on »." },
  { reponse: "est", alt: "et", exemple: "La porte ___ ouverte.", explication: "Remplace par « était ». Si la phrase marche, écris « est ». Sinon, écris « et »." },
  { reponse: "et", alt: "est", exemple: "Le chien ___ le chat dorment.", explication: "Remplace par « était ». Si la phrase marche, écris « est ». Sinon, écris « et »." },
  { reponse: "a", alt: "à", exemple: "Mon frère ___ sept ans.", explication: "Remplace par « avait ». Si la phrase marche, écris « a ». Sinon, écris « à »." },
  { reponse: "à", alt: "a", exemple: "Je donne une pomme ___ Léa.", explication: "Remplace par « avait ». Si la phrase marche, écris « a ». Sinon, écris « à »." },
  { reponse: "on", alt: "ont", exemple: "Demain, ___ mange des crêpes.", explication: "Remplace par « avaient ». Si la phrase marche, écris « ont ». Sinon, écris « on »." },
  { reponse: "ont", alt: "on", exemple: "Mes parents ___ une voiture bleue.", explication: "Remplace par « avaient ». Si la phrase marche, écris « ont ». Sinon, écris « on »." },
  { reponse: "son", alt: "sont", exemple: "Paul cherche ___ manteau.", explication: "Remplace par « étaient ». Si la phrase marche, écris « sont ». Sinon, écris « son »." },
  { reponse: "sont", alt: "son", exemple: "Les fleurs ___ jolies.", explication: "Remplace par « étaient ». Si la phrase marche, écris « sont ». Sinon, écris « son »." },
];

// ============================================================================
// CE2: Sons complexes (s/ss/c, é/è, ou/où)
// ============================================================================

const SONS_CE2 = [
  { description: "Quelle est la bonne écriture ?", mot: "Les élèves sont en ___.", options: ["classe", "clase"], bonne: "classe", explication: "Entre deux voyelles, il faut « ss » pour entendre [s]. Un seul « s » fait [z], comme dans « rose »." },
  { description: "Quelle est la bonne écriture ?", mot: "Reste bien ___ !", options: ["sage", "saje"], bonne: "sage", explication: "À la fin d'un mot, le son [j] s'écrit souvent « ge », comme dans « page »." },
  { description: "Quelle est la bonne écriture ?", mot: "En ___, il fait chaud.", options: ["été", "étè", "ètè"], bonne: "été", explication: "« é » se dit la bouche presque fermée, « è » la bouche plus ouverte." },
  { description: "Quelle est la bonne écriture ?", mot: "___ est mon cartable ?", options: ["Où", "Ou"], bonne: "Où", explication: "Si tu parles d'un endroit, mets un accent. Si tu peux dire « ou bien », n'en mets pas." },
  { description: "Quelle est la bonne écriture ?", mot: "Ce ___ joue au ballon.", options: ["garçon", "garcon"], bonne: "garçon", explication: "Devant a, o et u, le « c » a besoin d'une cédille pour faire [s]." },
  { description: "Quelle est la bonne écriture ?", mot: "Le ___ mange des miettes.", options: ["pigeon", "pigon"], bonne: "pigeon", explication: "Devant a, o et u, on ajoute un « e » après le « g » pour faire [j]." },
  { description: "Quelle est la bonne écriture ?", mot: "Le ___ nage dans l'eau.", options: ["poisson", "poison"], bonne: "poisson", explication: "Entre deux voyelles, il faut « ss » pour faire le son [s]." },
  { description: "Quelle est la bonne écriture ?", mot: "J'ai pris une ___ de français.", options: ["leçon", "lecon"], bonne: "leçon", explication: "Devant a, o et u, le « c » a besoin d'une cédille pour faire le son [s]." },
  { description: "Quelle est la bonne écriture ?", mot: "Il fait de la ___ au parc.", options: ["balançoire", "balancoire"], bonne: "balançoire", explication: "Devant a, o et u, le « c » a besoin d'une cédille pour faire le son [s]." },
  { description: "Quelle est la bonne écriture ?", mot: "Une ___ vole vers la fleur.", options: ["mouche", "mouge"], bonne: "mouche", explication: "Le son [ch] s'écrit « ch »." },
  { description: "Quelle est la bonne écriture ?", mot: "Mon ___ est au crayon.", options: ["dessin", "desin"], bonne: "dessin", explication: "Entre deux voyelles, il faut « ss » pour faire le son [s]." },
  { description: "Quelle est la bonne écriture ?", mot: "J'ai mal à la ___.", options: ["jambe", "janbe"], bonne: "jambe", explication: "Devant m, b et p, on écrit « m » et pas « n »." },
  { description: "Quelle est la bonne écriture ?", mot: "Il y a une ___ sur la table.", options: ["lampe", "lanpe"], bonne: "lampe", explication: "Devant m, b et p, on écrit « m » et pas « n »." },
  { description: "Quelle est la bonne écriture ?", mot: "Papa joue de la ___.", options: ["guitare", "gitare"], bonne: "guitare", explication: "Devant e et i, on écrit « gu » pour garder le son dur." },
  { description: "Quelle est la bonne écriture ?", mot: "Nous ___ une tarte.", options: ["mangeons", "mangons"], bonne: "mangeons", explication: "Devant a, o et u, on ajoute un « e » après le « g » pour garder le son [j]." },
  { description: "Quelle est la bonne écriture ?", mot: "La ___ brille au plafond.", options: ["lumière", "lumiére", "lumiere"], bonne: "lumière", explication: "« è » se dit la bouche ouverte, « é » la bouche presque fermée." },
];

// ============================================================================
// CM1: Pluriels et accords
// ============================================================================

const PLURIELS_CM1 = [
  { singular: "un chat", plural_options: ["les chats", "les chat", "les chatz"], correct: "les chats", explication: "Le plus souvent, on ajoute un « s » au pluriel, même si on ne l'entend pas." },
  { singular: "un outil", plural_options: ["les outils", "les outil", "les outaux"], correct: "les outils", explication: "Les mots en « -il » prennent un « s » au pluriel." },
  { singular: "un travail", plural_options: ["les travaux", "les travails", "les travailles"], correct: "les travaux", explication: "Les mots en « -ail » prennent souvent un « s », mais quelques-uns font « -aux » : travail, corail, vitrail…" },
  { singular: "un cheval", plural_options: ["les chevaux", "les chevals", "les cheveaux"], correct: "les chevaux", explication: "Beaucoup de mots en « -al » font « -aux » au pluriel." },
  { singular: "un gâteau", plural_options: ["les gâteaux", "les gâteaus", "les gâteau"], correct: "les gâteaux", explication: "Les mots en « -eau » prennent un « x » au pluriel." },
  { singular: "l'enfant", plural_options: ["les enfants", "les enfant", "les enfans"], correct: "les enfants", explication: "On ajoute un « s » sans enlever les lettres du mot." },
  { singular: "un journal", plural_options: ["des journaux", "des journals", "des journeaux"], correct: "des journaux", explication: "Beaucoup de mots en « -al » font « -aux » au pluriel." },
  { singular: "un animal", plural_options: ["des animaux", "des animals", "des animeaux"], correct: "des animaux", explication: "Beaucoup de mots en « -al » font « -aux » au pluriel." },
  { singular: "un hôpital", plural_options: ["des hôpitaux", "des hôpitals", "des hôpiteaux"], correct: "des hôpitaux", explication: "Beaucoup de mots en « -al » font « -aux » au pluriel." },
  { singular: "un bateau", plural_options: ["des bateaux", "des bateaus", "des bataux"], correct: "des bateaux", explication: "Les mots en « -eau » prennent un « x » au pluriel." },
  { singular: "un oiseau", plural_options: ["des oiseaux", "des oiseaus", "des oisaux"], correct: "des oiseaux", explication: "Les mots en « -eau » prennent un « x » au pluriel." },
  { singular: "un bijou", plural_options: ["des bijoux", "des bijous", "des bijou"], correct: "des bijoux", explication: "Sept mots en « -ou » prennent un « x » : bijou, caillou, chou, genou, hibou, joujou, pou." },
  { singular: "un genou", plural_options: ["des genoux", "des genous", "des genou"], correct: "des genoux", explication: "Sept mots en « -ou » prennent un « x » : bijou, caillou, chou, genou, hibou, joujou, pou." },
  { singular: "un clou", plural_options: ["des clous", "des cloux", "des clou"], correct: "des clous", explication: "La plupart des mots en « -ou » prennent un « s »." },
  { singular: "un trou", plural_options: ["des trous", "des troux", "des trou"], correct: "des trous", explication: "La plupart des mots en « -ou » prennent un « s »." },
  { singular: "une souris", plural_options: ["des souris", "des sourises", "des souriss"], correct: "des souris", explication: "Un mot qui finit par s, x ou z ne change pas au pluriel." },
  { singular: "un nez", plural_options: ["des nez", "des nezs", "des nes"], correct: "des nez", explication: "Un mot qui finit par s, x ou z ne change pas au pluriel." },
  { singular: "un jeu", plural_options: ["des jeux", "des jeus", "des jeu"], correct: "des jeux", explication: "Les mots en « -eu » prennent un « x » au pluriel, sauf pneu et bleu." },
  { singular: "un pneu", plural_options: ["des pneus", "des pneux", "des pneu"], correct: "des pneus", explication: "« Pneu » et « bleu » prennent un « s »." },
  { singular: "un œil", plural_options: ["des yeux", "des œils", "des yeuxs"], correct: "des yeux", explication: "« Œil » change complètement au pluriel." },
];

// ============================================================================
// CM2: Difficultés hautes fréquence
// ============================================================================

const DIFFICULTES_CM2 = [
  { phrase: "Leurs stylos sont ___.", options: ["bleus", "bleu", "bleue"], correct: "bleus", explication: "L'adjectif s'accorde avec le nom qu'il décrit : ici, « stylos »." },
  { phrase: "Chut, ___ un secret !", options: ["c'est", "s'est", "ces"], correct: "c'est", explication: "Si tu peux dire « cela est », écris « c'est »." },
  { phrase: "Leur mère ___ les enfants à l'école.", options: ["emmène", "emmènent", "emmènes"], correct: "emmène", explication: "Cherche le sujet : qui fait l'action ? Le verbe s'accorde avec lui." },
  { phrase: "Tout le monde ___ là.", options: ["est", "sont", "es"], correct: "est", explication: "« Tout le monde » parle de plusieurs personnes, mais c'est un singulier." },
  { phrase: "Les enfants ___ tous venus.", options: ["sont", "est", "son"], correct: "sont", explication: "Cherche le sujet : qui fait l'action ? Le verbe s'accorde avec lui." },
  { phrase: "Je ___ donne un livre.", options: ["leur", "leurs"], correct: "leur", explication: "« leur » devant un verbe ne change jamais. Devant un nom au pluriel, écris « leurs »." },
  { phrase: "Les élèves rangent ___ cahiers.", options: ["leurs", "leur"], correct: "leurs", explication: "« leur » devant un verbe ne change jamais. Devant un nom au pluriel, écris « leurs »." },
  { phrase: "Les filles sont ___ au parc.", options: ["allées", "allés", "aller"], correct: "allées", explication: "Avec « être », le participe passé s'accorde avec le sujet." },
  { phrase: "Ma sœur est ___ hier.", options: ["partie", "parti", "partit"], correct: "partie", explication: "Avec « être », le participe passé s'accorde avec le sujet." },
  { phrase: "Elles ont ___ une chanson.", options: ["chanté", "chantées", "chanter"], correct: "chanté", explication: "Avec « avoir », le participe passé ne s'accorde pas avec le sujet." },
  { phrase: "Il veut ___ une glace.", options: ["manger", "mangé", "mangez"], correct: "manger", explication: "Remplace par « vendre » : si ça marche, écris « -er ». Si « vendu » marche, écris « -é »." },
  { phrase: "J'ai ___ mon sac.", options: ["oublié", "oublier", "oubliez"], correct: "oublié", explication: "Remplace par « vendre » : si ça marche, écris « -er ». Si « vendu » marche, écris « -é »." },
  { phrase: "Nous allons ___ au ballon.", options: ["jouer", "joué", "jouez"], correct: "jouer", explication: "Remplace par « vendre » : si ça marche, écris « -er ». Si « vendu » marche, écris « -é »." },
  { phrase: "Il y a ___ de pain.", options: ["peu", "peux", "peut"], correct: "peu", explication: "« Peu » veut dire « pas beaucoup ». « Peux » et « peut » viennent du verbe pouvoir." },
  { phrase: "Elle ___ venir demain.", options: ["peut", "peu", "peux"], correct: "peut", explication: "Remplace par « pouvait ». Avec « elle », écris « peut »." },
  { phrase: "___ belle journée !", options: ["Quelle", "Quel", "Qu'elle"], correct: "Quelle", explication: "« Quel » s'accorde avec le nom : ici, « journée » est féminin." },
  { phrase: "Je crois ___ est malade.", options: ["qu'elle", "quelle", "quel"], correct: "qu'elle", explication: "Si tu peux dire « qu'il », écris « qu'elle »." },
  { phrase: "Il a mis ___ chaussures.", options: ["ses", "ces", "c'est"], correct: "ses", explication: "Ce sont les siennes : écris « ses »." },
  { phrase: "___ tu veux, je viens.", options: ["Si", "S'y", "Ci"], correct: "Si", explication: "« Si » annonce une condition." },
];

// ============================================================================
// Affichage
// ============================================================================

function poserOrthographe(titre, consigne, phrase, bonne, options, explication) {
  elTitre.textContent = titre;
  elQuestion.innerHTML = `
    <p>${consigne}</p>
    <p style="font-size:1.4rem;font-weight:700;color:var(--primaire);margin:0.3rem 0 0.7rem">${phrase}</p>
    <p style="background:#f0eeff;color:#2d3436;border-radius:0.8rem;padding:0.6rem;margin:0;font-size:0.95rem">💡 ${explication}</p>
  `;
  proposerMots(bonne, options.filter((o) => o !== bonne));
}

export function lancerOrthopuzzleCE1() {
  const p = tirer(HOMOPHONES_CE1);
  poserOrthographe("✏️ Orthographe : homophones", "Complète la phrase :", p.exemple, p.reponse, [p.alt], p.explication);
}

export function lancerOrthopuzzleCE2() {
  const p = tirer(SONS_CE2);
  poserOrthographe("🔤 Orthographe : les sons", p.description, p.mot, p.bonne, p.options, p.explication);
}

export function lancerOrthopuzzleCM1() {
  const p = tirer(PLURIELS_CM1);
  poserOrthographe("📝 Orthographe : les pluriels", "Mets au pluriel :", p.singular, p.correct, p.plural_options, p.explication);
}

export function lancerOrthopuzzleCM2() {
  const p = tirer(DIFFICULTES_CM2);
  poserOrthographe("🎯 Orthographe : les pièges", "Complète la phrase :", p.phrase, p.correct, p.options, p.explication);
}

export function lancerOrthoPuzzle() {
  if (estCM2()) return lancerOrthopuzzleCM2();
  if (estCM1()) return lancerOrthopuzzleCM1();
  if (estCE2()) return tirer([lancerOrthopuzzleCE1, lancerOrthopuzzleCE2])();
  return lancerOrthopuzzleCE1();
}
