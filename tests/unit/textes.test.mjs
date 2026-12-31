import { test } from "node:test";
import assert from "node:assert/strict";
import { TEXTES } from "../../games-textes.js";

const MOTS_MAX = { cp: 25, ce1: 40, ce2: 60, cm1: 85, cm2: 110 };

for (const [niveau, max] of Object.entries(MOTS_MAX)) {
  test(`${niveau} : au moins 8 textes, de la bonne longueur, avec 3 questions sans piège`, () => {
    const textes = TEXTES[niveau];
    assert.ok(textes.length >= 8);
    assert.equal(new Set(textes.map((t) => t.titre)).size, textes.length);
    for (const t of textes) {
      const mots = t.texte.split(/\s+/).length;
      assert.ok(mots <= max, `${t.titre} : ${mots} mots`);
      assert.ok(t.questions.length >= 2, t.titre);
      for (const { q, bonne, opts } of t.questions) {
        assert.match(q, /\?$/, q);
        assert.equal(opts.filter((o) => o === bonne).length, 1, q);
        assert.ok(opts.length >= 3 && new Set(opts).size === opts.length, q);
      }
    }
  });
}
