import { test } from "node:test";
import assert from "node:assert/strict";
import { avecDe, ecrireDecimal, faussesDecimales, nombreVoisin } from "../../games-nombres.js";

test("« d' » devant une voyelle, « de » sinon", () => {
  assert.equal(avecDe("animaux"), "d'animaux");
  assert.equal(avecDe("objets"), "d'objets");
  assert.equal(avecDe("unités"), "d'unités");
  assert.equal(avecDe("étoiles"), "d'étoiles");
  assert.equal(avecDe("fruits"), "de fruits");
  assert.equal(avecDe("habitants"), "d'habitants");
  assert.equal(avecDe("haricots"), "de haricots");
});

test("un nombre à virgule s'écrit avec ses zéros utiles seulement", () => {
  assert.equal(ecrireDecimal(307, 2), "3,07");
  assert.equal(ecrireDecimal(350, 2), "3,5");
  assert.equal(ecrireDecimal(400, 2), "4");
  assert.equal(ecrireDecimal(5, 3), "0,005");
});

test("trois fausses réponses, toutes différentes de la bonne", () => {
  for (let i = 0; i < 300; i++) {
    const ch = 1 + (i % 3);
    const n = 1 + Math.floor(Math.random() * 5000);
    const f = faussesDecimales(n, ch);
    assert.equal(f.length, 3);
    assert.equal(new Set([ecrireDecimal(n, ch), ...f]).size, 4);
  }
});

test("un nombre voisin a autant de chiffres et commence pareil", () => {
  for (let i = 0; i < 300; i++) {
    const n = 100 + Math.floor(Math.random() * 999999);
    const v = nombreVoisin(n);
    assert.notEqual(v, n);
    assert.equal(String(v).length, String(n).length);
    assert.equal(String(v)[0], String(n)[0]);
  }
});
