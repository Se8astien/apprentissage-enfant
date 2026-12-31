import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const racine = new URL("../../", import.meta.url);
const pages = readdirSync(racine).filter((f) => f.endsWith(".html"));

test("aucune page n'affiche d'avis, de note moyenne ou de parents satisfaits", () => {
  assert.ok(pages.length > 10);
  for (const page of pages) {
    const html = readFileSync(new URL(page, racine), "utf8");
    assert.doesNotMatch(html, /Ce que disent les parents|<strong>(Parent|Maman|Papa) de |Note moyenne|4[.,]6★|Parents satisfaits/i, page);
  }
});

test("aucune page n'affiche de chiffre d'audience ou de résultat sans source", () => {
  for (const page of pages) {
    const html = readFileSync(new URL(page, racine), "utf8").replace(/<style>[\s\S]*?<\/style>/g, "");
    assert.doesNotMatch(html, /\d+k\+|milliers d'enfants|[+-]\d+(-\d+)?\s?%|\d+\s?%\+?\)? ?(des |d')?(enfants|de réussite|de confusion|maîtrisés|se trompent)|\d+%\+|Erreurs[^<]*\d+%|[+-]\d+ à [+-]\d+ points|Résultats? (attendus )?après \d/i, page);
  }
});
