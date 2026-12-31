import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GROUPES, jeuPrincipal, variantesPour, choisirVariante, varianteActive } from "../../games-groupes.js";
import { regrouperProgression } from "../../app-regroupement.js";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const cartes = new Map([...html.matchAll(/data-jeu="([^"]+)"\s+data-cat="[^"]+"\s+data-niveaux="([^"]+)"/g)].map(([, id, n]) => [id, n.split(" ")]));

function memoire(donnees) {
  const m = new Map(Object.entries(donnees).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), lire: (k) => JSON.parse(m.get(k) ?? "null") };
}

test("chaque groupe a une seule carte, visible pour toutes les classes de ses jeux", () => {
  for (const [principal, variantes] of Object.entries(GROUPES)) {
    assert.ok(cartes.has(principal), `${principal} absent du menu`);
    const niveaux = new Set(Object.values(variantes).flat());
    assert.deepEqual([...cartes.get(principal)].sort(), [...niveaux].sort(), principal);
    for (const id of Object.keys(variantes)) if (id !== principal) assert.ok(!cartes.has(id), `${id} encore au menu`);
  }
});

test("jeuPrincipal renvoie le jeu lui-même s'il n'est pas regroupé", () => {
  assert.equal(jeuPrincipal("traduction"), "anglais");
  assert.equal(jeuPrincipal("addition"), "addition");
});

test("on alterne les jeux d'un groupe", () => {
  assert.deepEqual(variantesPour("durees", "ce1"), ["durees", "horlogeExpress", "chronoDefi"]);
  let avant = null;
  for (let i = 0; i < 50; i++) {
    const v = choisirVariante("durees", "ce1");
    assert.notEqual(v, avant);
    assert.equal(varianteActive("durees"), v);
    avant = v;
  }
  assert.equal(varianteActive("addition"), "addition");
  assert.equal(choisirVariante("orthopuzzle", "cp"), "homophonesAvances");
});

test("la progression est réunie sans rien perdre", () => {
  const s = memoire({
    "maitrise-traduction": [true, false, true],
    "maitrise-anglais": [false, true, false],
    "stats-questions": { traduction: { bonnes: 3, total: 5, derniereVisite: 9 }, anglais: { bonnes: 2, total: 2, derniereVisite: 4 }, addition: { bonnes: 1, total: 1 } },
    "am-jeux-recents": ["traduction", "addition", "anglais"],
    "am-revision-demain": { date: "2026-01-01", jeux: ["homophones", "orthopuzzle"] },
    "missions-jour": { date: "x", missions: [{ type: "focus_jeu", jeuId: "homophones" }, { type: "jeux", joues: ["traduction"] }] },
    "dernier-jeu": "x",
    "jeux-joues": ["traduction", "anglais"],
    "diff-jeu-homophones": "2",
  });
  regrouperProgression(s);
  const stats = s.lire("stats-questions");
  assert.deepEqual(s.lire("maitrise-anglais"), [true, true, true]);
  assert.deepEqual(s.lire("maitrise-traduction"), [true, false, true]);
  assert.deepEqual(stats, { anglais: { bonnes: 5, total: 7, derniereVisite: 9 }, addition: { bonnes: 1, total: 1 } });
  assert.deepEqual(s.lire("am-jeux-recents"), ["anglais", "addition"]);
  assert.deepEqual(s.lire("am-revision-demain").jeux, ["orthopuzzle"]);
  assert.equal(s.lire("missions-jour").missions[0].jeuId, "orthopuzzle");
  assert.deepEqual(s.lire("jeux-joues"), ["traduction", "anglais"]);
  assert.equal(s.getItem("diff-jeu-orthopuzzle"), "2");
  regrouperProgression(s);
  assert.deepEqual(s.lire("stats-questions"), stats);
});

test("un jeu regroupé reste masqué seulement si le parent avait masqué tous ses jeux", () => {
  const s = memoire({ "jeux-masques": ["traduction", "italien", "traductionItalien", "addition"] });
  regrouperProgression(s);
  assert.deepEqual(s.lire("jeux-masques").sort(), ["addition", "italien"]);
  regrouperProgression(s);
  assert.deepEqual(s.lire("jeux-masques").sort(), ["addition", "italien"]);
});

test("des données abîmées ou absentes ne bloquent pas l'application", () => {
  assert.doesNotThrow(() => regrouperProgression(memoire({})));
  const s = memoire({ "stats-questions": "{oups", "maitrise-traduction": "null", "jeux-masques": "12" });
  assert.doesNotThrow(() => regrouperProgression(s));
  assert.equal(s.getItem("stats-questions"), "{oups");
});
