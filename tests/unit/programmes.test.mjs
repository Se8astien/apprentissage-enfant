import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const classesDe = (jeu) => html.match(new RegExp(`data-jeu="${jeu}"[^>]*data-niveaux="([^"]+)"`))[1].split(" ");

test("chaque notion commence dans la classe prévue par le programme", () => {
  const debut = { symetrie: "ce2", perimetre: "ce2", fractions: "ce1", donnees: "cp", solides: "cp", hasard: "cm1", decimaux: "cm1" };
  for (const [jeu, classe] of Object.entries(debut)) assert.equal(classesDe(jeu)[0], classe, jeu);
});
