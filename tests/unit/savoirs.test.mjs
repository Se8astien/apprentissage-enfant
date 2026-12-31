import { test } from "node:test";
import assert from "node:assert/strict";
import { SAVOIRS, questionsPour } from "../../games-savoirs.js";

const CLASSES = ["cp", "ce1", "ce2", "cm1", "cm2"];

for (const matiere of ["histoire", "sciences", "geographie"]) {
  test(`${matiere} : assez de questions nouvelles par classe, sans doublon`, () => {
    for (const n of CLASSES) {
      const propres = SAVOIRS[matiere].filter((q) => q.niveau === n);
      assert.ok(propres.length >= (matiere === "geographie" ? 6 : 10), `${matiere} ${n} : ${propres.length}`);
    }
    const textes = SAVOIRS[matiere].map((q) => q.q);
    assert.equal(new Set(textes).size, textes.length);
  });

  test(`${matiere} : une bonne réponse, au moins deux fausses, toutes différentes`, () => {
    for (const q of SAVOIRS[matiere]) {
      assert.ok(q.autres.length >= 2, q.q);
      assert.equal(new Set([q.r, ...q.autres]).size, q.autres.length + 1, q.q);
      assert.ok(CLASSES.includes(q.niveau), q.q);
    }
  });

  test(`${matiere} : un enfant de CM ne reçoit pas de question de CP ou de CE`, () => {
    for (const n of ["cm1", "cm2"]) {
      assert.ok(questionsPour(matiere, n).every((q) => q.niveau.startsWith("cm")));
    }
    assert.ok(questionsPour(matiere, "cm1").every((q) => q.niveau === "cm1"));
  });
}

test("la Révolution est au CM1 et le XXe siècle au CM2", () => {
  const niveauDe = (r) => SAVOIRS.histoire.find((q) => q.r === r)?.niveau;
  assert.equal(niveauDe("1789"), "cm1");
  assert.equal(niveauDe("1945"), "cm2");
});
