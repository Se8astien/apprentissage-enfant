import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { decalerJour, jourParis, ouvrirBase } from "./base.mjs";

const NIVEAUX = ["cp", "ce1", "ce2", "cm1", "cm2"];
const SOURCES = new Set(["direct", "google", "autre-moteur", "reseaux-sociaux", "autre-site"]);
const TYPES_JEU = new Set(["partie", "bonne", "erreur", "indice", "duel"]);
const TAILLE_MAX = 16 * 1024;
const EVENEMENTS_MAX = 100;

const NOMS_JEUX = new Map(Object.entries(JSON.parse(readFileSync(new URL("noms-jeux.json", import.meta.url), "utf8"))));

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

const JOURS = 7;
const JEUX_MAX = 10;

// Adresse publique : seulement des totaux, sur 7 jours glissants (heure de Paris) avec les 7 jours d'avant.
// Même forme que /api/chiffres.json des autres sites. Les pages vues, la provenance et les niveaux n'en sortent pas.
export function chiffres(base, aujourdhui, maj = new Date()) {
  const debut = decalerJour(aujourdhui, 1 - 2 * JOURS);
  const jours = Array.from({ length: 2 * JOURS }, (_, i) => decalerJour(debut, i));
  const rang = new Map(jours.map((jour, i) => [jour, i]));
  const parType = {};
  const jeux = new Map();
  for (const l of base.lignes(debut, aujourdhui)) {
    const i = rang.get(l.jour);
    (parType[l.type] ??= Array(2 * JOURS).fill(0))[i] += l.total;
    if (l.type === "partie" && i >= JOURS) jeux.set(l.cle, (jeux.get(l.cle) || 0) + l.total);
  }
  const somme = (t) => t.reduce((n, v) => n + v, 0);
  const serie = (...types) => {
    const t = jours.map((_, i) => somme(types.map((type) => parType[type]?.[i] || 0)));
    return { semaine: somme(t.slice(JOURS)), semaine_avant: somme(t.slice(0, JOURS)), jours: t.slice(JOURS) };
  };
  const bonnes = serie("bonne");
  const questions = serie("bonne", "erreur");
  const taux = (periode) => (questions[periode] > 0 ? Math.round((bonnes[periode] / questions[periode]) * 100) : null);
  return {
    maj: maj.toISOString(),
    du: jours[JOURS],
    au: aujourdhui,
    visites: serie("visite"),
    parties: serie("partie"),
    questions,
    reussite: { semaine: taux("semaine"), semaine_avant: taux("semaine_avant") },
    jeux: [...jeux]
      .map(([jeu, parties]) => ({ jeu, nom: NOMS_JEUX.get(jeu) || jeu, parties }))
      .sort((a, b) => b.parties - a.parties)
      .slice(0, JEUX_MAX),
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

export function creerServeur({ base, origines, limiteParMinute = 600, maintenant = () => new Date() }) {
  const autorisees = new Set(origines);
  const frein = creerFrein(limiteParMinute);

  // La base est lue au plus une fois par minute, quel que soit le nombre de demandes.
  let copie = null;
  const lireChiffres = () => {
    const date = maintenant();
    if (!copie || Math.abs(date - copie.date) >= 60_000) {
      copie = { date, corps: JSON.stringify(chiffres(base, jourParis(date), date)) };
    }
    return copie.corps;
  };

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
    const repondre = (statut, type, corps, cache = "no-store") => {
      res.writeHead(statut, {
        "content-type": `${type}; charset=utf-8`,
        "cache-control": cache,
        "referrer-policy": "no-referrer",
        "x-robots-tag": "noindex, nofollow",
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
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
      if (req.method === "GET" && url.pathname === "/chiffres.json") {
        return repondre(200, "application/json", lireChiffres(), "public, max-age=60");
      }
      return repondre(404, "text/plain", "Introuvable");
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
