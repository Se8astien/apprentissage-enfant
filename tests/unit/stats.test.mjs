import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ouvrirBase, jourParis } from "../../stats/base.mjs";
import { creerServeur } from "../../stats/serveur.mjs";

const SECRET = "secret-de-test-assez-long-0123456789";
const ORIGINE = "https://apprentissage-magique.fr";
const MIDI = new Date("2026-12-30T11:00:00Z");

async function avecServeur(fn, { optionsBase, ...options } = {}) {
  const base = ouvrirBase(":memory:", optionsBase);
  const serveur = creerServeur({ base, secret: SECRET, origines: [ORIGINE], maintenant: () => MIDI, ...options });
  await new Promise((r) => serveur.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${serveur.address().port}`;
  const envoyer = (e, headers = {}) =>
    fetch(`${url}/e`, { method: "POST", headers: { origin: ORIGINE, ...headers }, body: typeof e === "string" ? e : JSON.stringify({ e }) });
  try {
    await fn({ base, url, envoyer });
  } finally {
    await new Promise((r) => { serveur.close(r); serveur.closeAllConnections(); });
    base.fermer();
  }
}

test("le jour suit l'heure de Paris, pas UTC", () => {
  assert.equal(jourParis(new Date("2026-12-30T23:30:00Z")), "2026-12-31");
  assert.equal(jourParis(new Date("2026-07-01T22:30:00Z")), "2026-07-02");
});

test("les événements envoyés ressortent dans le résumé", () =>
  avecServeur(async ({ url, envoyer }) => {
    const rep = await envoyer([
      { t: "vue", page: "/" },
      { t: "visite", source: "google" },
      { t: "partie", jeu: "addition", niveau: "cp" },
      { t: "bonne", jeu: "addition", niveau: "cp" },
      { t: "bonne", jeu: "addition", niveau: "cp" },
      { t: "bonne", jeu: "addition", niveau: "cp" },
      { t: "erreur", jeu: "addition", niveau: "cp" },
    ]);
    assert.equal(rep.status, 204);
    const d = await (await fetch(`${url}/t/${SECRET}/donnees?jours=7`)).json();
    assert.deepEqual(d.totaux, { visites: 1, vues: 1, parties: 1, questions: 4, taux: 75, indices: 0, duels: 0 });
    assert.equal(d.parJour.length, 7);
    assert.deepEqual(d.parJour.at(-1), { jour: "2026-12-30", visites: 1, parties: 1 });
    assert.deepEqual(d.jeux, [{ jeu: "addition", nom: "🎈 Addition", parties: 1, questions: 4, taux: 75 }]);
    assert.deepEqual(d.niveaux.find((n) => n.niveau === "cp"), { niveau: "cp", parties: 1, questions: 4, taux: 75 });
    assert.deepEqual(d.pages, [{ nom: "/", total: 1 }]);
    assert.deepEqual(d.sources, [{ nom: "google", total: 1 }]);
  }));

test("sans question posée, le taux est absent et non 0", () =>
  avecServeur(async ({ url }) => {
    const d = await (await fetch(`${url}/t/${SECRET}/donnees`)).json();
    assert.equal(d.totaux.taux, null);
    assert.equal(d.parJour.length, 30);
  }));

test("les événements inconnus ou mal formés sont ignorés", () =>
  avecServeur(async ({ base, envoyer }) => {
    await envoyer([
      { t: "prenom", valeur: "Léa" },
      { t: "partie", jeu: "<script>", niveau: "cp" },
      { t: "partie", jeu: "addition", niveau: "terminale" },
      { t: "vue", page: "/?email=a@b.fr" },
      { t: "visite", source: "site-perso.example" },
      { t: "constructor" },
      null,
    ]);
    assert.equal(base.lignes().length, 0);
    assert.equal((await envoyer("pas du json")).status, 400);
    assert.equal((await envoyer("null")).status, 400);
  }));

test("une autre origine et un corps trop gros sont refusés", () =>
  avecServeur(async ({ base, envoyer }) => {
    assert.equal((await envoyer([{ t: "vue", page: "/" }], { origin: "https://autre.example" })).status, 403);
    assert.equal((await envoyer("x".repeat(20000))).status, 413);
    assert.equal(base.lignes().length, 0);
  }));

test("trop d'envois depuis une même adresse sont freinés", () =>
  avecServeur(async ({ envoyer }) => {
    const e = [{ t: "vue", page: "/" }];
    const ip = { "x-forwarded-for": "9.9.9.9, 1.2.3.4" };
    assert.equal((await envoyer(e, ip)).status, 204);
    assert.equal((await envoyer(e, ip)).status, 204);
    assert.equal((await envoyer(e, { "x-forwarded-for": "8.8.8.8, 1.2.3.4" })).status, 429);
    assert.equal((await envoyer(e, { "x-forwarded-for": "5.6.7.8" })).status, 204);
  }, { limiteParMinute: 2 }));

test("le nombre de lignes par jour est plafonné", () =>
  avecServeur(async ({ base, envoyer }) => {
    await envoyer(["/a", "/b", "/c"].map((page) => ({ t: "vue", page })));
    await envoyer([{ t: "vue", page: "/a" }]);
    assert.deepEqual(base.lignes().map((l) => [l.cle, l.total]), [["/a", 2], ["/b", 1]]);
  }, { optionsBase: { maxLignesParJour: 2 } }));

test("le tableau n'est visible qu'avec le lien secret", () =>
  avecServeur(async ({ url }) => {
    for (const chemin of ["/", "/t", "/t/mauvais", "/t/mauvais/donnees", "/donnees"])
      assert.equal((await fetch(url + chemin)).status, 404, chemin);
    const page = await fetch(`${url}/t/${SECRET}`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get("referrer-policy"), "no-referrer");
    assert.match(page.headers.get("x-robots-tag"), /noindex/);
    assert.equal((await fetch(`${url}/sante`)).status, 200);
  }));

test("un secret trop court empêche le démarrage", () => {
  const base = ouvrirBase(":memory:");
  assert.throws(() => creerServeur({ base, secret: "court", origines: [ORIGINE] }), /STATS_SECRET/);
  base.fermer();
});

test("la sauvegarde est lisible, quotidienne et limitée en nombre", () => {
  const dossier = mkdtempSync(join(tmpdir(), "stats-"));
  try {
    const base = ouvrirBase(join(dossier, "stats.db"));
    base.ajouter("2026-12-28", [{ type: "vue", cle: "/", niveau: "" }]);
    for (const j of ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-30"]) base.sauvegarder(join(dossier, "s"), j, 2);
    assert.deepEqual(readdirSync(join(dossier, "s")).sort(), ["stats-2026-12-29.db", "stats-2026-12-30.db"]);
    const copie = ouvrirBase(join(dossier, "s", "stats-2026-12-30.db"));
    assert.equal(copie.lignes().length, 1);
    copie.fermer();
    base.fermer();
  } finally {
    rmSync(dossier, { recursive: true });
  }
});

test("les données de plus de 25 mois sont supprimées", () => {
  const base = ouvrirBase(":memory:");
  base.ajouter("2024-11-01", [{ type: "vue", cle: "/", niveau: "" }]);
  base.ajouter("2026-12-01", [{ type: "vue", cle: "/", niveau: "" }]);
  base.purger("2026-12-30");
  assert.deepEqual(base.lignes().map((l) => l.jour), ["2026-12-01"]);
  base.fermer();
});
