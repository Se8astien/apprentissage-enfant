// Compteurs anonymes envoyés à notre propre serveur (dossier stats/) : ni cookie, ni identifiant.
// Actif seulement sur le vrai site : les tests, les aperçus et le développement ne faussent pas les chiffres.
const STATS_URL = /^(www\.)?apprentissage-magique\.fr$/.test(location.hostname) ? "/stats" : "";
const ENVOI_MS = 15_000;
const LOT_MAX = 100;

let attente = [];
let minuterie = null;

function mesureAutorisee() {
  if (!STATS_URL || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return false;
  try {
    return localStorage.getItem("rgpd-consent") !== "refuse";
  } catch {
    return false;
  }
}

function envoyer() {
  clearTimeout(minuterie);
  minuterie = null;
  const lot = attente;
  attente = [];
  if (lot.length === 0 || !mesureAutorisee()) return;
  fetch(`${STATS_URL}/e`, {
    method: "POST",
    mode: "no-cors",
    credentials: "omit",
    keepalive: true,
    body: JSON.stringify({ e: lot }),
  }).catch(() => {});
}

export function mesurer(t, details = {}) {
  if (!mesureAutorisee()) return;
  attente.push({ t, ...details });
  if (attente.length >= LOT_MAX) envoyer();
  else if (!minuterie) minuterie = setTimeout(envoyer, ENVOI_MS);
}

function origineVisite() {
  if (!document.referrer) return "direct";
  const hote = new URL(document.referrer).hostname;
  if (hote === location.hostname) return null;
  if (/(^|\.)google\.[a-z.]+$/.test(hote)) return "google";
  if (/(^|\.)(bing|duckduckgo|qwant|ecosia|yahoo|lilo)\.[a-z.]+$/.test(hote)) return "autre-moteur";
  if (/(^|\.)(facebook|instagram|pinterest|tiktok|youtube|linkedin|reddit|twitter|x|t)\.(com|co|fr)$/.test(hote)) return "reseaux-sociaux";
  return "autre-site";
}

const page = location.pathname === "/index.html" ? "/" : location.pathname;
mesurer("vue", { page });
if (performance.getEntriesByType("navigation")[0]?.type === "navigate") {
  const source = origineVisite();
  if (source) mesurer("visite", { source });
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") envoyer();
});
window.addEventListener("pagehide", envoyer);
