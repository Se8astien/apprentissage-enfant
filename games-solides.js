// games-solides.js — reconnaître les solides, compter faces, arêtes, sommets et petits cubes

import {
  afficherChoix, elQuestion, elTitre, estCE1, estCE2, estCM2, estGrand,
  getBonneReponse, getDifficulte, melanger, propositionsAvecBonne, setBonneReponse,
} from "./app-state.js";
import { apresReponse } from "./app-nav.js";
import { proposerMots, tirer } from "./games-outils.js";

const TRAIT = 'stroke="#2d3436" stroke-width="2" stroke-linejoin="round"';
const CACHE = 'fill="none" stroke="#2d3436" stroke-width="1.5" stroke-dasharray="4 4"';

function boite(l, h, p) {
  const x = (160 - l - p) / 2;
  const y = (140 - h - p) / 2 + p;
  return `<path d="M${x} ${y} h${l} v${h} h-${l} Z" fill="#a29bfe" ${TRAIT}/>` +
    `<path d="M${x} ${y} l${p} -${p} h${l} l-${p} ${p} Z" fill="#d6d1ff" ${TRAIT}/>` +
    `<path d="M${x + l} ${y} l${p} -${p} v${h} l-${p} ${p} Z" fill="#6c5ce7" ${TRAIT}/>` +
    `<path d="M${x} ${y + h} l${p} -${p} v-${h} M${x + p} ${y + h - p} h${l}" ${CACHE}/>`;
}

const SOLIDES = {
  cube: { nom: "Un cube", dessin: boite(72, 72, 30), objets: ["un dé à jouer 🎲"], faces: 6, sommets: 8, aretes: 12 },
  pave: { nom: "Un pavé droit", dessin: boite(100, 48, 28), objets: ["une boîte à chaussures 📦", "une brique 🧱"], faces: 6, sommets: 8, aretes: 12 },
  boule: {
    nom: "Une boule", objets: ["une orange 🍊", "une bille", "un ballon de foot ⚽"],
    dessin: `<circle cx="80" cy="70" r="50" fill="#a29bfe" ${TRAIT}/><path d="M30 70 a50 15 0 0 0 100 0" fill="none" ${TRAIT}/><path d="M30 70 a50 15 0 0 1 100 0" ${CACHE}/>`,
  },
  cylindre: {
    nom: "Un cylindre", objets: ["une boîte de conserve 🥫", "un rouleau de papier 🧻"],
    dessin: `<path d="M42 32 V108 a38 13 0 0 0 76 0 V32 Z" fill="#a29bfe" ${TRAIT}/><ellipse cx="80" cy="32" rx="38" ry="13" fill="#d6d1ff" ${TRAIT}/><path d="M42 108 a38 13 0 0 1 76 0" ${CACHE}/>`,
  },
  cone: {
    nom: "Un cône", objets: ["un chapeau pointu de fête 🎉", "un cornet de glace, sans la glace 🍦"],
    dessin: `<path d="M80 14 L38 108 a42 14 0 0 0 84 0 Z" fill="#a29bfe" ${TRAIT}/><path d="M38 108 a42 14 0 0 1 84 0" ${CACHE}/>`,
  },
  pyramide: {
    nom: "Une pyramide", objets: ["la pyramide de Khéops, en Égypte"], faces: 5, sommets: 5, aretes: 8,
    dessin: `<path d="M84 12 L28 104 L92 126 Z" fill="#a29bfe" ${TRAIT}/><path d="M84 12 L92 126 L136 96 Z" fill="#6c5ce7" ${TRAIT}/><path d="M28 104 L72 80 L136 96 M72 80 L84 12" ${CACHE}/>`,
  },
};

function figure(contenu, nom) {
  return `<svg class="solide-figure" viewBox="0 0 160 140" role="img" aria-label="${nom}">${contenu}</svg>`;
}

function clesConnues() {
  return estCE1() || estCE2() || estGrand() ? Object.keys(SOLIDES) : ["cube", "pave", "boule", "cylindre"];
}

function poserNom() {
  const cles = clesConnues();
  const cle = tirer(cles);
  const solide = SOLIDES[cle];
  if (Math.random() < 0.5) elQuestion.innerHTML = `<p>Comment s'appelle ce solide ?</p>${figure(solide.dessin, "Un solide")}`;
  else elQuestion.innerHTML = `<p>Quelle est la forme de cet objet ?</p><p style="font-size:1.3rem;font-weight:700">${tirer(solide.objets)}</p>`;
  // Un cube est aussi un pavé droit : les deux ne sont jamais proposés ensemble.
  const interdits = cle === "cube" ? ["cube", "pave"] : cle === "pave" ? ["cube", "pave"] : [cle];
  const fausses = melanger(cles.filter((c) => !interdits.includes(c))).slice(0, 3).map((c) => SOLIDES[c].nom);
  proposerMots(solide.nom, fausses);
}

function poserCompte() {
  const solide = SOLIDES[tirer(["cube", "pave", "pyramide"])];
  const [mot, cle] = tirer(getDifficulte() === 0 ? [["faces", "faces"], ["sommets", "sommets"]] : [["faces", "faces"], ["sommets", "sommets"], ["arêtes", "aretes"]]);
  const bonne = solide[cle];
  const aide = { faces: "Une face est un côté plat.", sommets: "Un sommet est un coin.", aretes: "Une arête est une ligne entre deux faces." }[cle];
  elQuestion.innerHTML =
    `<p>Combien ${mot === "arêtes" ? "d'arêtes" : `de ${mot}`} a ${solide.nom.toLowerCase()} ?</p>${figure(solide.dessin, solide.nom)}` +
    `<p style="font-size:0.85rem;color:#636e72">💡 ${aide}</p>`;
  setBonneReponse(bonne);
  afficherChoix(propositionsAvecBonne(bonne, Math.max(3, bonne - 3), bonne + 4, 3), (val, btn) => apresReponse(val, btn, getBonneReponse()));
}

function empilement(l, p, h) {
  const c = 24;
  const f = 11;
  const larg = l * c + p * f;
  const haut = h * c + p * f;
  let d = "";
  for (let i = 0; i < l; i++) {
    for (let k = 0; k < h; k++) d += `<rect x="${i * c}" y="${p * f + k * c}" width="${c}" height="${c}" fill="#a29bfe" ${TRAIT}/>`;
    for (let j = 0; j < p; j++) d += `<path d="M${i * c + j * f} ${(p - j) * f} l${f} -${f} h${c} l-${f} ${f} Z" fill="#d6d1ff" ${TRAIT}/>`;
  }
  for (let k = 0; k < h; k++) {
    for (let j = 0; j < p; j++) d += `<path d="M${l * c + j * f} ${(p - j) * f + k * c} l${f} -${f} v${c} l-${f} ${f} Z" fill="#6c5ce7" ${TRAIT}/>`;
  }
  return `<svg class="solide-figure" viewBox="-3 -3 ${larg + 6} ${haut + 6}" role="img" aria-label="Un bloc de petits cubes">${d}</svg>`;
}

function poserVolume() {
  const max = [3, 4, 5][getDifficulte()];
  const [l, p, h] = [2 + Math.floor(Math.random() * (max - 1)), 2 + Math.floor(Math.random() * 2), 2 + Math.floor(Math.random() * 2)];
  const bonne = l * p * h;
  const enCm = estCM2();
  elQuestion.innerHTML =
    `<p>${enCm ? "Chaque petit cube mesure <strong>1 cm³</strong>. Quel est le volume du bloc, en cm³ ?" : "Combien de petits cubes en tout, même ceux qui sont cachés ?"}</p>` +
    `${empilement(l, p, h)}<p style="font-size:0.85rem;color:#636e72">💡 Compte un étage, puis multiplie par le nombre d'étages.</p>`;
  setBonneReponse(bonne);
  const pieges = [...new Set([l * h, l * p, bonne + l, bonne - l, bonne + p, bonne + 1])].filter((n) => n !== bonne);
  afficherChoix(melanger([bonne, ...pieges.slice(0, 3)]), (val, btn) => apresReponse(val, btn, getBonneReponse()));
}

export function lancerSolides() {
  elTitre.textContent = "🧊 Les solides";
  if (estGrand()) return tirer([poserCompte, poserVolume, poserVolume, poserNom])();
  if (estCE2()) return tirer([poserNom, poserCompte])();
  poserNom();
}
