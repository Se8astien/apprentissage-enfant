// games-orthographe.js — OrthoPuzzle : orthographe d'usage progressive
// Niveaux: CE1 (homophones) → CE2 (sons) → CM1 (pluriels) → CM2 (difficultés)
// Pédagogie: Pattern + Exception (pas de règles abstraites)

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
  afficherChoix,
  getDifficulte,
  getNiveauCourant,
  NIVEAU,
} from "./app-state.js";

import { apresReponse, apresReponseTexte } from "./app-nav.js";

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
];

// ============================================================================
// Orchestrateur: mini-jeux courts par niveau
// ============================================================================

export async function lancerOrthoPuzzle() {
  const niveau = getNiveauCourant();
  const diff = getDifficulte();

  let puzzle;

  if (niveau === NIVEAU.CP || niveau === NIVEAU.CE1) {
    puzzle = HOMOPHONES_CE1[Math.floor(Math.random() * HOMOPHONES_CE1.length)];
    lancerHomophonesSimple(puzzle);
  } else if (niveau === NIVEAU.CE2) {
    // 50% homophones révision + 50% sons
    const choix = Math.random() > 0.5 ? "homo" : "sons";
    if (choix === "homo") {
      puzzle = HOMOPHONES_CE1[Math.floor(Math.random() * HOMOPHONES_CE1.length)];
      lancerHomophonesSimple(puzzle);
    } else {
      puzzle = SONS_CE2[Math.floor(Math.random() * SONS_CE2.length)];
      lancerSonsComplexes(puzzle);
    }
  } else if (niveau === NIVEAU.CM1) {
    puzzle = PLURIELS_CM1[Math.floor(Math.random() * PLURIELS_CM1.length)];
    lancerPlurielAccord(puzzle);
  } else if (niveau === NIVEAU.CM2) {
    puzzle = DIFFICULTES_CM2[Math.floor(Math.random() * DIFFICULTES_CM2.length)];
    lancerDifficulteCM2(puzzle);
  }
}

// ============================================================================
// CE1: Homophones simples avec contexte
// ============================================================================

function lancerHomophonesSimple(puzzle) {
  const { alt, exemple, reponse, explication } = puzzle;

  elTitre.textContent = "✏️ Orthographe : Homophones";

  elQuestion.innerHTML = `
    <div style="background: #fbfbff; border-radius: 0.8rem; padding: 1rem; margin-bottom: 0.8rem;">
      <div style="font-size: 1rem; line-height: 1.7; color: #2d3436;">
        <strong>Complète la phrase :</strong>
        <br><br>
        <span style="font-size: 1.05rem;">
          ${exemple.replace(/___/g, '<span style="background: #ffe0b2; padding: 0.2rem 0.4rem; border-radius: 0.3rem;">___</span>')}
        </span>
      </div>

      <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #ddd;">
        <strong style="color: #6c5ce7;">💡 Astuce :</strong>
        <p style="margin: 0.5rem 0 0; font-size: 0.9rem; color: #555;">
          ${explication}
        </p>
      </div>
    </div>
  `;

  setBonneReponse(reponse);

  // Options: le mot bon + alternative
  const options = melanger([reponse, alt]);
  elChoix.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = opt;
    btn.dataset.valeur = opt;
    btn.addEventListener("click", () => {
      const correct = opt === reponse;
      if (correct) {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #00b894; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #f0fff5; border-radius: 0.5rem;";
        feedback.innerHTML = `✅ Bravo ! C'est <strong>${reponse}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      } else {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #e17055; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #ffe5e0; border-radius: 0.5rem;";
        feedback.innerHTML = `❌ Non. C'est <strong>${reponse}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      }
      setTimeout(() => apresReponseTexte(opt, btn, reponse), 2000);
    });
    elChoix.appendChild(btn);
  });
}

// ============================================================================
// CE2: Sons complexes avec discrimination
// ============================================================================

function lancerSonsComplexes(puzzle) {
  const { mot, description, options, bonne, explication } = puzzle;

  elTitre.textContent = "🔤 Orthographe : Sons Complexes";

  elQuestion.innerHTML = `
    <div style="background: #fbfbff; border-radius: 0.8rem; padding: 1rem; margin-bottom: 0.8rem;">
      <div style="font-size: 1rem; color: #2d3436;">
        <strong>${description}</strong>
        <br><br>
        <span style="font-size: 1.3rem; font-weight: 700; color: #6c5ce7;">
          ${mot}
        </span>
      </div>

      <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #ddd;">
        <strong style="color: #6c5ce7;">💡 Astuce :</strong>
        <p style="margin: 0.5rem 0 0; font-size: 0.9rem; color: #555;">
          ${explication}
        </p>
      </div>
    </div>
  `;

  setBonneReponse(bonne);
  const shuffledOpts = melanger(options);
  elChoix.innerHTML = "";
  shuffledOpts.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = opt;
    btn.dataset.valeur = opt;
    btn.addEventListener("click", () => {
      const correct = opt === bonne;
      if (correct) {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #00b894; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #f0fff5; border-radius: 0.5rem;";
        feedback.innerHTML = `✅ Exact ! ${explication}`;
        elQuestion.appendChild(feedback);
      } else {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #e17055; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #ffe5e0; border-radius: 0.5rem;";
        feedback.innerHTML = `❌ Non. La bonne réponse est <strong>${bonne}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      }
      setTimeout(() => apresReponseTexte(opt, btn, bonne), 2000);
    });
    elChoix.appendChild(btn);
  });
}

// ============================================================================
// CM1: Pluriels et accords
// ============================================================================

function lancerPlurielAccord(puzzle) {
  const { singular, plural_options, correct, explication } = puzzle;

  elTitre.textContent = "📝 Orthographe : Pluriels & Accords";

  elQuestion.innerHTML = `
    <div style="background: #fbfbff; border-radius: 0.8rem; padding: 1rem; margin-bottom: 0.8rem;">
      <div style="font-size: 1rem; color: #2d3436;">
        <strong>Mets au pluriel :</strong>
        <br><br>
        <span style="font-size: 1.2rem; color: #6c5ce7;">
          ${singular}
        </span>
        <br><br>
        <span style="font-size: 0.9rem; color: #666;">
          ↓ devient…
        </span>
      </div>

      <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #ddd;">
        <strong style="color: #6c5ce7;">💡 Astuce :</strong>
        <p style="margin: 0.5rem 0 0; font-size: 0.9rem; color: #555;">
          ${explication}
        </p>
      </div>
    </div>
  `;

  setBonneReponse(correct);
  const shuffledPlural = melanger(plural_options);
  elChoix.innerHTML = "";
  shuffledPlural.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = opt;
    btn.dataset.valeur = opt;
    btn.addEventListener("click", () => {
      const correct_val = opt === correct;
      if (correct_val) {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #00b894; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #f0fff5; border-radius: 0.5rem;";
        feedback.innerHTML = `✅ Juste ! <strong>${correct}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      } else {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #e17055; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #ffe5e0; border-radius: 0.5rem;";
        feedback.innerHTML = `❌ Non. La bonne réponse est <strong>${correct}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      }
      setTimeout(() => apresReponseTexte(opt, btn, correct), 2000);
    });
    elChoix.appendChild(btn);
  });
}

// ============================================================================
// CM2: Difficultés hautes fréquence
// ============================================================================

function lancerDifficulteCM2(puzzle) {
  const { phrase, options, correct, explication } = puzzle;

  elTitre.textContent = "🎯 Orthographe : Difficultés CM2";

  elQuestion.innerHTML = `
    <div style="background: #fbfbff; border-radius: 0.8rem; padding: 1rem; margin-bottom: 0.8rem;">
      <div style="font-size: 1rem; color: #2d3436; line-height: 1.8;">
        <strong>Complète :</strong>
        <br><br>
        <span style="font-size: 1.05rem;">
          ${phrase.replace(/___/, '<span style="background: #ffe0b2; padding: 0.2rem 0.4rem; border-radius: 0.3rem;">___</span>')}
        </span>
      </div>

      <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #ddd;">
        <strong style="color: #6c5ce7;">💡 Astuce :</strong>
        <p style="margin: 0.5rem 0 0; font-size: 0.9rem; color: #555;">
          ${explication}
        </p>
      </div>
    </div>
  `;

  setBonneReponse(correct);
  const shuffledOpts2 = melanger(options);
  elChoix.innerHTML = "";
  shuffledOpts2.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-choix";
    btn.textContent = opt;
    btn.dataset.valeur = opt;
    btn.addEventListener("click", () => {
      const correct_val = opt === correct;
      if (correct_val) {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #00b894; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #f0fff5; border-radius: 0.5rem;";
        feedback.innerHTML = `✅ Bravo ! <strong>${correct}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      } else {
        const feedback = document.createElement("div");
        feedback.style.cssText = "color: #e17055; font-size: 0.9rem; margin-top: 0.8rem; padding: 0.5rem; background: #ffe5e0; border-radius: 0.5rem;";
        feedback.innerHTML = `❌ Non. La bonne réponse est <strong>${correct}</strong>. ${explication}`;
        elQuestion.appendChild(feedback);
      }
      setTimeout(() => apresReponseTexte(opt, btn, correct), 2000);
    });
    elChoix.appendChild(btn);
  });
}

// ============================================================================
// Variantes spécialisées par niveau
// ============================================================================

export async function lancerOrthopuzzleCE1() {
  const puzzle = HOMOPHONES_CE1[Math.floor(Math.random() * HOMOPHONES_CE1.length)];
  lancerHomophonesSimple(puzzle);
}

export async function lancerOrthopuzzleCE2() {
  const puzzle = SONS_CE2[Math.floor(Math.random() * SONS_CE2.length)];
  lancerSonsComplexes(puzzle);
}

export async function lancerOrthopuzzleCM1() {
  const puzzle = PLURIELS_CM1[Math.floor(Math.random() * PLURIELS_CM1.length)];
  lancerPlurielAccord(puzzle);
}

export async function lancerOrthopuzzleCM2() {
  const puzzle = DIFFICULTES_CM2[Math.floor(Math.random() * DIFFICULTES_CM2.length)];
  lancerDifficulteCM2(puzzle);
}
