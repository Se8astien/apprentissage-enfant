import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { choisirJeuxConseilles, choisirJeuDuJour, jeuLePlusFragile, CONSEILS_PAR_NIVEAU, NB_CONSEILS } from "../../app-conseils.js";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const cartes = [...html.matchAll(/data-jeu="([^"]+)"\s+data-cat="([^"]+)"\s+data-niveaux="([^"]+)"/g)]
  .map(([, id, cat, niveaux]) => ({ id, cat, niveaux: niveaux.split(" ") }));
const jeuxDe = (n) => cartes.filter((c) => c.niveaux.includes(n)).map((c) => c.id);

for (const niveau of ["cp", "ce1", "ce2", "cm1", "cm2"]) {
  test(`${niveau} : les conseils de base existent au menu pour cette classe`, () => {
    const dispo = jeuxDe(niveau);
    for (const id of CONSEILS_PAR_NIVEAU[niveau]) assert.ok(dispo.includes(id), `${id} absent en ${niveau}`);
  });

  test(`${niveau} : ${NB_CONSEILS} jeux conseillés, sans doublon`, () => {
    const r = choisirJeuxConseilles({ niveau, disponibles: jeuxDe(niveau) });
    assert.equal(r.length, NB_CONSEILS);
    assert.equal(new Set(r).size, r.length);
  });
}

test("un jeu fragile passe en premier", () => {
  const stats = { heure: { bonnes: 1, total: 6 }, addition: { bonnes: 9, total: 10 } };
  assert.equal(choisirJeuxConseilles({ niveau: "cp", disponibles: jeuxDe("cp"), stats })[0], "heure");
});

test("trop peu de réponses ne suffit pas à juger un jeu fragile", () => {
  assert.equal(jeuLePlusFragile({ heure: { bonnes: 0, total: 4 } }, ["heure"]), null);
});

test("un jeu masqué par les parents n'est jamais conseillé", () => {
  const disponibles = jeuxDe("cp").filter((j) => j !== "addition");
  const stats = { addition: { bonnes: 0, total: 10 } };
  assert.ok(!choisirJeuxConseilles({ niveau: "cp", disponibles, stats }).includes("addition"));
});

test("le jeu du jour évite le dernier jeu joué", () => {
  assert.equal(choisirJeuDuJour(["addition", "sons"], "addition", 0), "sons");
  assert.equal(choisirJeuDuJour(["addition"], "addition", 0), "addition");
  assert.equal(choisirJeuDuJour([], null, 0), null);
});

test("le jeu du jour change avec le jour, sauf si une priorité est donnée", () => {
  const liste = ["a", "b", "c"];
  assert.notEqual(choisirJeuDuJour(liste, null, 0), choisirJeuDuJour(liste, null, 1));
  assert.equal(choisirJeuDuJour(liste, null, 1, "a"), "a");
});

test("chaque catégorie de carte est accessible depuis un filtre", () => {
  const filtres = new Set([...html.matchAll(/data-cats="([^"]+)"/g)].flatMap(([, c]) => c.split(" ")));
  for (const { id, cat } of cartes) assert.ok(filtres.has(cat), `${id} (${cat}) sans filtre`);
});
