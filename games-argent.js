// games-argent.js — compter l'argent, payer, rendre la monnaie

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
  getRepondu,
  melanger,
  entiersDistincts,
  getDifficulte,
} from "./app-state.js";

import { apresReponse, apresReponseTexte } from "./app-nav.js";
import { tirer } from "./games-outils.js";

// ── Pièces ────────────────────────────────────────────────────────────────────
const PIECES_DEF = [
  { val: 1,   label: "1c",  color: "#b87333", r: 18 },
  { val: 2,   label: "2c",  color: "#b87333", r: 20 },
  { val: 5,   label: "5c",  color: "#b87333", r: 22 },
  { val: 10,  label: "10c", color: "#c0c0c0", r: 22 },
  { val: 20,  label: "20c", color: "#c0c0c0", r: 24 },
  { val: 50,  label: "50c", color: "#c0c0c0", r: 26 },
  { val: 100, label: "1€",  color: "#f9ca24", r: 28 },
  { val: 200, label: "2€",  color: "#f9ca24", r: 30 },
];

function labelCents(v) {
  if (v === 0) return "0€";
  return v < 100 ? `${v}c` : labelEuros(v);
}

function labelEuros(v) {
  if (v === 0) return "0€";
  if (v % 100 === 0) return `${v / 100}€`;
  const euros = Math.floor(v / 100);
  const cents = String(v % 100).padStart(2, "0");
  return euros > 0 ? `${euros},${cents}€` : `0,${cents}€`;
}

const ARTICLES_BOUTIQUE = [
  { nom: "un livre", emoji: "📚" },
  { nom: "un jouet", emoji: "🧸" },
  { nom: "une glace", emoji: "🍦", petitPrix: true },
  { nom: "un cahier", emoji: "📓", petitPrix: true },
  { nom: "des crayons", emoji: "✏️" },
  { nom: "un ballon", emoji: "⚽" },
  { nom: "une gomme", emoji: "🧽", petitPrix: true },
  { nom: "un gâteau", emoji: "🍰" },
];

// Fausses réponses avec la même sorte de prix que la bonne : « 3,37€ » se repère trop vite parmi des prix ronds.
function prixProches(bonne, pas, min = pas) {
  const proches = [];
  for (let i = 1; i <= 4; i++) {
    if (bonne - i * pas >= min) proches.push(bonne - i * pas);
    proches.push(bonne + i * pas);
  }
  return melanger(proches).slice(0, 3);
}

function svgPiecesLigne(pieces) {
  let x = 0;
  let circles = "";
  pieces.forEach((p) => {
    x += p.r + 6;
    circles += `<circle cx="${x}" cy="32" r="${p.r}" fill="${p.color}" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>`;
    circles += `<text x="${x}" y="${32 + p.r * 0.27}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="${Math.round(p.r * 0.65)}" font-weight="700" fill="rgba(0,0,0,0.5)">${p.label}</text>`;
    x += p.r + 6;
  });
  return `<svg width="${x}" height="64" viewBox="0 0 ${x} 64">${circles}</svg>`;
}

// ── Billets ───────────────────────────────────────────────────────────────────
const BILLETS_DEF = [
  { val: 500,  label: "5€",  color: "#2ecc71" },
  { val: 1000, label: "10€", color: "#3498db" },
  { val: 2000, label: "20€", color: "#9b59b6" },
  { val: 5000, label: "50€", color: "#e67e22" },
];

function svgBillet(val, label, color) {
  return `<svg width="64" height="32" viewBox="0 0 72 36">
    <rect x="1" y="1" width="70" height="34" rx="4" fill="${color}" stroke="rgba(0,0,0,0.2)" stroke-width="1"/>
    <text x="36" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="white" font-family="Fredoka,sans-serif">${label}</text>
  </svg>`;
}

// ── lancerMonnaieCp ───────────────────────────────────────────────────────────
export function lancerMonnaieCp() {
  elTitre.textContent = "🪙 La monnaie";
  const diff = getDifficulte();

  if (estCE2()) {
    // Pick 2 notes randomly
    const noteA = BILLETS_DEF[Math.floor(Math.random() * BILLETS_DEF.length)];
    const noteB = BILLETS_DEF[Math.floor(Math.random() * BILLETS_DEF.length)];
    const total = noteA.val + noteB.val;
    setBonneReponse(total);

    const billetsSvg = [noteA, noteB]
      .map(b => svgBillet(b.val, b.label, b.color))
      .join('<span style="display:inline-block;width:12px"></span>');

    elQuestion.innerHTML = `<div class="monnaie-question">
      <p>Quelle est la valeur <strong>totale</strong> de ces billets ?</p>
      <div style="text-align:center;margin-top:0.6rem">${billetsSvg}</div>
    </div>`;

    const dist = prixProches(total, 500);
    const opts = melanger([total, ...dist]);
    elChoix.innerHTML = "";
    opts.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn-choix";
      b.textContent = labelEuros(v); b.dataset.valeur = String(v);
      b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
      elChoix.appendChild(b);
    });
    return;
  }

  // Au CP, seulement des euros entiers : les centimes arrivent au CE1.
  const pool = estCE1() ? PIECES_DEF : [...PIECES_DEF.slice(6), BILLETS_DEF[0], BILLETS_DEF[1]];
  const nbPieces = [2, 3, 4][diff] + Math.floor(Math.random() * 2);
  const maxTotal = estCE1() ? [150, 200, 300][diff] : [1000, 1500, 3000][diff];
  const chosenPieces = [];
  let total = 0;
  for (let i = 0; i < nbPieces; i++) {
    const available = pool.filter((p) => total + p.val <= maxTotal);
    if (!available.length) break;
    const p = available[Math.floor(Math.random() * available.length)];
    chosenPieces.push(p);
    total += p.val;
  }
  if (total === 0 || chosenPieces.length < 2) { lancerMonnaieCp(); return; }
  setBonneReponse(total);

  const argent = estCE1()
    ? svgPiecesLigne(chosenPieces)
    : `<div class="rendu-tas">${chosenPieces.map(svgArgent).join("")}</div>`;
  elQuestion.innerHTML = `<div class="monnaie-question">
    <p>Combien y a-t-il d'argent <strong>en tout</strong> ?</p>
    <div style="overflow-x:auto;text-align:center;margin-top:0.4rem">${argent}</div>
  </div>`;

  const dist = estCE1() ? entiersDistincts(Math.max(1, total - 20), total + 20, 3, total) : prixProches(total, 100);
  const opts = melanger([total, ...dist]);
  elChoix.innerHTML = "";
  opts.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.textContent = labelCents(v);
    b.dataset.valeur = String(v);
    b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── lancerMonnaieCe1 ──────────────────────────────────────────────────────────
export function lancerMonnaieCe1() {
  elTitre.textContent = "🛍️ À la caisse";

  if (estCE2()) {
    // 3 items at integer euro prices (1€–15€ each). Pay with 50€ note.
    const articles = melanger(ARTICLES_BOUTIQUE).slice(0, 3);
    const prixA = (1 + Math.floor(Math.random() * 15)) * 100;
    const prixB = (1 + Math.floor(Math.random() * 15)) * 100;
    const prixC = (1 + Math.floor(Math.random() * 15)) * 100;
    const total = prixA + prixB + prixC;
    const paye = 5000; // 50€
    if (total >= paye) { lancerMonnaieCe1(); return; }
    const change = paye - total;
    setBonneReponse(change);

    elQuestion.innerHTML = `<div class="monnaie-question">
      <p style="font-size:0.85rem;margin:0 0 0.35rem">Ces 3 articles coûtent <strong>${labelEuros(prixA)}</strong>, <strong>${labelEuros(prixB)}</strong> et <strong>${labelEuros(prixC)}</strong>. Tu paies <strong>50€</strong>. Combien reçois-tu ?</p>
      <div class="monnaie-ligne">${articles[0].emoji} ${articles[0].nom} → <strong>${labelEuros(prixA)}</strong></div>
      <div class="monnaie-ligne">${articles[1].emoji} ${articles[1].nom} → <strong>${labelEuros(prixB)}</strong></div>
      <div class="monnaie-ligne">${articles[2].emoji} ${articles[2].nom} → <strong>${labelEuros(prixC)}</strong></div>
      <div class="monnaie-ligne">💵 Tu donnes <strong>50€</strong></div>
      <div class="monnaie-ligne">💰 On te rend <strong>?</strong></div>
    </div>`;

    const dist = prixProches(change, 100);
    const opts = melanger([change, ...dist]);
    elChoix.innerHTML = "";
    opts.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn-choix";
      b.textContent = labelEuros(v); b.dataset.valeur = String(v);
      b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
      elChoix.appendChild(b);
    });
    return;
  }

  // 35% : question total de 2 articles ; 65% : rendu de monnaie
  const typeTotal = Math.random() < 0.35;
  if (typeTotal) {
    const pool2 = melanger(ARTICLES_BOUTIQUE).slice(0, 2);
    const prixA = [100, 150, 200, 250, 300][Math.floor(Math.random() * 5)];
    const prixB = [100, 150, 200, 250, 300][Math.floor(Math.random() * 5)];
    const total = prixA + prixB;
    setBonneReponse(total);
    elQuestion.innerHTML = `<div class="monnaie-question">
      <p style="font-size:0.85rem;margin:0 0 0.35rem">Combien coûtent ces articles <strong>en tout</strong> ?</p>
      <div class="monnaie-ligne">${pool2[0].emoji} ${pool2[0].nom} → <strong>${labelEuros(prixA)}</strong></div>
      <div class="monnaie-ligne">${pool2[1].emoji} ${pool2[1].nom} → <strong>${labelEuros(prixB)}</strong></div>
      <div class="monnaie-ligne">💰 Total = <strong>?</strong></div>
    </div>`;
    const dist = prixProches(total, 50);
    const opts = melanger([total, ...dist]);
    elChoix.innerHTML = "";
    opts.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn-choix";
      b.textContent = labelEuros(v); b.dataset.valeur = String(v);
      b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
      elChoix.appendChild(b);
    });
    return;
  }

  const prixOptions = [100, 150, 200, 250, 300, 400, 500, 750, 1000];
  const prix = prixOptions[Math.floor(Math.random() * prixOptions.length)];
  const billets = [200, 500, 1000, 2000].filter((b) => b > prix);
  if (!billets.length) { lancerMonnaieCe1(); return; }
  const paye = billets[Math.floor(Math.random() * billets.length)];
  const monnaie = paye - prix;
  setBonneReponse(monnaie);

  const article = ARTICLES_BOUTIQUE[Math.floor(Math.random() * ARTICLES_BOUTIQUE.length)];

  elQuestion.innerHTML = `<div class="monnaie-question">
    <p style="font-size:0.85rem;margin:0 0 0.35rem">Tu paies <strong>${labelEuros(paye)}</strong>. Combien te rend-on ?</p>
    <div class="monnaie-ligne">${article.emoji} Tu achètes ${article.nom}</div>
    <div class="monnaie-ligne">🏷️ Ça coûte <strong>${labelEuros(prix)}</strong></div>
    <div class="monnaie-ligne">💵 Tu donnes <strong>${labelEuros(paye)}</strong></div>
    <div class="monnaie-ligne">💰 On te rend <strong>?</strong></div>
  </div>`;

  const dist = prixProches(monnaie, 50);
  const opts = melanger([monnaie, ...dist]);
  elChoix.innerHTML = "";
  opts.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.textContent = labelEuros(v);
    b.dataset.valeur = String(v);
    b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

export function lancerMarcheMalin() {
  elTitre.textContent = "🛒 Marché malin";
  const diff = getDifficulte();
  const nbArticles = estCE2() ? 3 : estCE1() ? [2, 2, 3][diff] : 2;
  const pool = melanger(ARTICLES_BOUTIQUE).slice(0, nbArticles);
  const prixBase = estCE2()
    ? [100, 150, 200, 250, 300, 350, 400, 500]
    : estCE1()
      ? [50, 100, 150, 200, 250, 300]
      : [100, 200, 300, 400, 500, 600];

  const prix = pool.map(() => prixBase[Math.floor(Math.random() * prixBase.length)]);
  const total = prix.reduce((acc, v) => acc + v, 0);
  setBonneReponse(total);

  const lignes = pool.map((a, i) =>
    `<div class="monnaie-ligne">${a.emoji} ${a.nom} → <strong>${labelEuros(prix[i])}</strong></div>`
  ).join("");

  elQuestion.innerHTML = `<div class="monnaie-question">
    <p style="font-size:0.9rem;margin:0 0 0.35rem">
      Tu prends ${nbArticles} article${nbArticles > 1 ? "s" : ""}. Combien dois-tu payer en tout ?
    </p>
    ${lignes}
    <div class="monnaie-ligne">🧾 Total = <strong>?</strong></div>
  </div>`;

  const faux = prixProches(total, estCE2() || estCE1() ? 50 : 100);
  const opts = melanger([total, ...faux]);
  elChoix.innerHTML = "";
  opts.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-choix";
    b.textContent = labelEuros(v);
    b.dataset.valeur = String(v);
    b.addEventListener("click", () => apresReponse(v, b, getBonneReponse()));
    elChoix.appendChild(b);
  });
}

// ── lancerRendMonnaie ─────────────────────────────────────────────────────────
function svgArgent(p) {
  if (p.val >= 500) return svgBillet(p.val, p.label, p.color);
  const c = 32;
  return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="${c}" cy="${c}" r="${p.r}" fill="${p.color}" stroke="rgba(0,0,0,0.25)" stroke-width="2"/>
    <text x="${c}" y="${c + 7}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="20" font-weight="700" fill="#2d3436">${p.label}</text>
  </svg>`;
}

// pas : précision des prix en centimes. CP en euros entiers, centimes à partir du CE1.
function reglesRendu(diff) {
  if (estCM2()) return { pas: [10, 5, 1][diff], billets: [1000, 2000, 5000], articles: 2 };
  if (estCM1()) return { pas: [10, 5, 5][diff], billets: [1000, 2000, 5000], articles: diff === 2 ? 2 : 1 };
  if (estCE2()) return { pas: [50, 10, 5][diff], billets: [500, 1000, 2000], articles: 1 };
  if (estCE1()) return { pas: [100, 50, 10][diff], billets: diff === 0 ? [1000, 2000, 5000] : [500, 1000], articles: 1 };
  return { pas: 100, billets: [[500], [500, 1000], [1000, 2000]][diff], articles: 1 };
}

export function lancerRendMonnaie() {
  elTitre.textContent = "🏪 Rends la monnaie";
  const { pas, billets, articles } = reglesRendu(getDifficulte());
  const paye = tirer(billets);
  const crans = paye / pas;
  const minimum = Math.max(articles, Math.ceil(crans * 0.3));
  const total = (minimum + Math.floor(Math.random() * (crans - minimum))) * pas;
  const premier = articles === 2 ? Math.max(1, Math.round((total / pas) * (0.3 + Math.random() * 0.4))) * pas : total;
  const prix = articles === 2 ? [premier, total - premier] : [total];
  const aRendre = paye - total;
  const boutique = ARTICLES_BOUTIQUE.filter((a) => paye <= 500 || !a.petitPrix);
  const achats = melanger(boutique).slice(0, articles);
  const caisse = [...PIECES_DEF, ...BILLETS_DEF].filter((p) => p.val >= pas && p.val < paye);
  const rendu = [];

  setBonneReponse(labelEuros(aRendre));
  elQuestion.innerHTML = `
    <div class="monnaie-question rendu-question">
      <p>Tu es le marchand.</p>
      ${achats.map((a, i) => `<div class="monnaie-ligne">${a.emoji} ${a.nom} : <strong>${labelEuros(prix[i])}</strong></div>`).join("")}
      <div class="monnaie-ligne">💵 Le client donne <strong>${labelEuros(paye)}</strong></div>
    </div>
    <div class="rendu-tas" id="rendu-tas" aria-live="polite"></div>
    <div class="rendu-caisse" id="rendu-caisse"></div>
  `;
  const tasEl = elQuestion.querySelector("#rendu-tas");
  const caisseEl = elQuestion.querySelector("#rendu-caisse");
  const somme = () => rendu.reduce((s, p) => s + p.val, 0);

  function dessinerTas() {
    tasEl.innerHTML = rendu.length
      ? `<strong class="rendu-somme">Tu rends ${labelEuros(somme())}</strong>` +
        rendu.map((p, i) => `<button type="button" class="rendu-piece" data-rang="${i}" aria-label="Reprendre ${p.label}">${svgArgent(p)}</button>`).join("")
      : `<span class="rendu-vide">Touche les pièces et les billets…</span>`;
    tasEl.querySelectorAll(".rendu-piece").forEach((b) => b.addEventListener("click", () => {
      if (getRepondu()) return;
      rendu.splice(Number(b.dataset.rang), 1);
      dessinerTas();
    }));
  }

  caisse.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rendu-piece";
    b.dataset.val = String(p.val);
    b.setAttribute("aria-label", `Rendre ${p.label}`);
    b.innerHTML = svgArgent(p);
    b.addEventListener("click", () => {
      if (getRepondu() || rendu.length >= 15) return;
      rendu.push(p);
      dessinerTas();
    });
    caisseEl.appendChild(b);
  });
  dessinerTas();

  elChoix.innerHTML = "";
  const valider = document.createElement("button");
  valider.type = "button";
  valider.className = "btn-choix rendu-valider";
  valider.textContent = "✅ C'est rendu !";
  valider.addEventListener("click", () => {
    if (getRepondu() || !rendu.length) return;
    const donne = labelEuros(somme());
    valider.dataset.valeur = donne;
    apresReponseTexte(donne, valider, labelEuros(aRendre));
  });
  elChoix.appendChild(valider);
}
