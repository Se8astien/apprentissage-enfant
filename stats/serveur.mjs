import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { decalerJour, jourParis, ouvrirBase } from "./base.mjs";

const NIVEAUX = ["cp", "ce1", "ce2", "cm1", "cm2"];
const SOURCES = new Set(["direct", "google", "autre-moteur", "reseaux-sociaux", "autre-site"]);
const TYPES_JEU = new Set(["partie", "bonne", "erreur", "indice", "duel"]);
const PERIODES = new Set([7, 30, 90, 365]);
const TAILLE_MAX = 16 * 1024;
const EVENEMENTS_MAX = 100;

const lire = (nom) => readFileSync(new URL(nom, import.meta.url), "utf8");
const TABLEAU = lire("tableau.html");
const NOMS_JEUX = new Map(Object.entries(JSON.parse(lire("noms-jeux.json"))));

export function validerEvenement(e) {
  if (!e || typeof e !== "object") return null;
  if (e.t === "vue") {
    return typeof e.page === "string" && /^\/(?:[a-z0-9-]{1,60}(?:\.html)?)?$/.test(e.page)
      ? { type: "vue", cle: e.page, niveau: "" }
      : null;
  }
  if (e.t === "visite") return SOURCES.has(e.source) ? { type: "visite", cle: e.source, niveau: "" } : null;
  if (!TYPES_JEU.has(e.t) || !NIVEAUX.includes(e.niveau)) return null;
  if (typeof e.jeu !== "string" || !/^[a-zA-Z0-9_-]{1,40}$/.test(e.jeu)) return null;
  return { type: e.t, cle: e.jeu, niveau: e.niveau };
}

const taux = (bonnes, erreurs) =>
  bonnes + erreurs > 0 ? Math.round((bonnes / (bonnes + erreurs)) * 100) : null;

function grouper(lignes, champ) {
  const groupes = new Map();
  for (const l of lignes) {
    if (!groupes.has(l[champ])) groupes.set(l[champ], {});
    const g = groupes.get(l[champ]);
    g[l.type] = (g[l.type] || 0) + l.total;
  }
  return groupes;
}

function bilan(g = {}) {
  const bonnes = g.bonne || 0;
  const erreurs = g.erreur || 0;
  return { parties: g.partie || 0, questions: bonnes + erreurs, taux: taux(bonnes, erreurs) };
}

export function resumer(base, aujourdhui, jours) {
  const debut = decalerJour(aujourdhui, 1 - jours);
  const lignes = base.lignes(debut, aujourdhui);
  const total = {};
  for (const l of lignes) total[l.type] = (total[l.type] || 0) + l.total;
  const parJour = grouper(lignes, "jour");
  const deJeu = lignes.filter((l) => TYPES_JEU.has(l.type));
  const parNiveau = grouper(deJeu, "niveau");
  const classement = (type) =>
    [...grouper(lignes.filter((l) => l.type === type), "cle")]
      .map(([nom, g]) => ({ nom, total: g[type] }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  const { parties, questions, taux: reussite } = bilan(total);

  return {
    jours,
    totaux: {
      visites: total.visite || 0,
      vues: total.vue || 0,
      parties,
      questions,
      taux: reussite,
      indices: total.indice || 0,
      duels: total.duel || 0,
    },
    parJour: Array.from({ length: jours }, (_, i) => {
      const jour = decalerJour(debut, i);
      const g = parJour.get(jour) || {};
      return { jour, visites: g.visite || 0, parties: g.partie || 0 };
    }),
    jeux: [...grouper(deJeu, "cle")]
      .map(([jeu, g]) => ({ jeu, nom: NOMS_JEUX.get(jeu) || jeu, ...bilan(g) }))
      .sort((a, b) => b.parties - a.parties || b.questions - a.questions)
      .slice(0, 10),
    niveaux: NIVEAUX.map((niveau) => ({ niveau, ...bilan(parNiveau.get(niveau)) })),
    pages: classement("vue"),
    sources: classement("visite"),
  };
}

// Les adresses IP ne servent qu'à freiner les abus : gardées une minute en mémoire, jamais écrites.
function creerFrein(limite) {
  let compteurs = new Map();
  const minuterie = setInterval(() => { compteurs = new Map(); }, 60_000);
  minuterie.unref();
  return {
    depasse(ip) {
      const n = (compteurs.get(ip) || 0) + 1;
      compteurs.set(ip, n);
      return n > limite;
    },
    arreter: () => clearInterval(minuterie),
  };
}

function lireCorps(req) {
  return new Promise((resoudre, rejeter) => {
    const morceaux = [];
    let taille = 0;
    req.on("data", (m) => {
      taille += m.length;
      if (taille <= TAILLE_MAX) morceaux.push(m);
    });
    req.on("end", () => resoudre(taille > TAILLE_MAX ? null : Buffer.concat(morceaux).toString("utf8")));
    req.on("error", rejeter);
  });
}

const empreinte = (texte) => createHash("sha256").update(texte).digest();

export function creerServeur({ base, secret, origines, limiteParMinute = 600, maintenant = () => new Date() }) {
  if (!secret || secret.length < 24 || !/^[\w-]+$/.test(secret)) {
    throw new Error("STATS_SECRET doit contenir au moins 24 lettres, chiffres, - ou _ (ex. : openssl rand -hex 24)");
  }
  const attendu = empreinte(secret);
  const autorisees = new Set(origines);
  const frein = creerFrein(limiteParMinute);

  async function recevoir(req) {
    if (!autorisees.has(req.headers.origin)) return 403;
    // La dernière adresse est celle ajoutée par notre proxy ; les précédentes sont falsifiables.
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress).split(",").at(-1).trim();
    if (frein.depasse(ip)) return 429;
    const corps = await lireCorps(req);
    if (corps === null) return 413;
    let evenements;
    try {
      evenements = JSON.parse(corps)?.e;
    } catch {
      return 400;
    }
    if (!Array.isArray(evenements)) return 400;
    const valides = evenements.slice(0, EVENEMENTS_MAX).map(validerEvenement).filter(Boolean);
    if (valides.length > 0) base.ajouter(jourParis(maintenant()), valides);
    return 204;
  }

  const serveur = createServer(async (req, res) => {
    const repondre = (statut, type, corps) => {
      res.writeHead(statut, {
        "content-type": `${type}; charset=utf-8`,
        "cache-control": "no-store",
        "referrer-policy": "no-referrer",
        "x-robots-tag": "noindex, nofollow",
        "x-content-type-options": "nosniff",
        "content-security-policy":
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      });
      res.end(corps);
    };
    try {
      const url = new URL(req.url, "http://local");
      if (req.method === "POST" && url.pathname === "/e") {
        res.writeHead(await recevoir(req));
        return res.end();
      }
      if (req.method === "GET" && url.pathname === "/sante") return repondre(200, "text/plain", "ok");
      const m = /^\/t\/([\w-]+)(\/donnees)?$/.exec(url.pathname);
      if (req.method !== "GET" || !m || !timingSafeEqual(empreinte(m[1]), attendu)) {
        return repondre(404, "text/plain", "Introuvable");
      }
      if (!m[2]) return repondre(200, "text/html", TABLEAU);
      const demande = Number(url.searchParams.get("jours"));
      const jours = PERIODES.has(demande) ? demande : 30;
      return repondre(200, "application/json", JSON.stringify(resumer(base, jourParis(maintenant()), jours)));
    } catch (err) {
      console.error(err);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  });
  serveur.on("close", frein.arreter);
  return serveur;
}

if (import.meta.main ?? process.argv[1]?.endsWith("serveur.mjs")) {
  const dossier = process.env.STATS_DOSSIER || "/donnees";
  const base = ouvrirBase(join(dossier, "stats.db"));
  const serveur = creerServeur({
    base,
    secret: process.env.STATS_SECRET,
    origines: (process.env.STATS_ORIGINES || "https://apprentissage-magique.fr,https://www.apprentissage-magique.fr").split(","),
  });
  const entretenir = () => {
    try {
      const jour = jourParis();
      base.purger(jour);
      base.sauvegarder(join(dossier, "sauvegardes"), jour);
    } catch (err) {
      console.error("Sauvegarde impossible", err);
    }
  };
  entretenir();
  setInterval(entretenir, 3_600_000).unref();
  serveur.listen(Number(process.env.PORT) || 8787, () => console.log("Stats prêtes"));
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => {
      serveur.close(() => { base.fermer(); process.exit(0); });
      serveur.closeAllConnections();
    });
  }
}
