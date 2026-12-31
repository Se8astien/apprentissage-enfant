// games-nombres.js — aides pures pour écrire des nombres et des quantités

export function avecDe(mot) {
  return /^([aeiouyàâéèêîôû]|h(abitant|eure|omme|istoire))/i.test(mot) ? `d'${mot}` : `de ${mot}`;
}

// n est un entier compté dans la plus petite unité : ecrireDecimal(307, 2) → "3,07"
export function ecrireDecimal(n, chiffres) {
  const base = 10 ** chiffres;
  const suite = String(n % base).padStart(chiffres, "0").replace(/0+$/, "");
  return Math.floor(n / base) + (suite ? `,${suite}` : "");
}

export function faussesDecimales(n, chiffres) {
  const bonne = ecrireDecimal(n, chiffres);
  const base = 10 ** chiffres;
  const ecarts = [1, -1, base / 10, -base / 10, base, 2, 3, -2].sort(() => Math.random() - 0.5);
  const fausses = ecarts.filter((e) => n + e > 0).map((e) => ecrireDecimal(n + e, chiffres));
  return [...new Set(fausses)].filter((f) => f !== bonne).slice(0, 3);
}

// Change un seul chiffre, jamais le premier : il faut comparer tout le nombre.
export function nombreVoisin(n) {
  const chiffres = [...String(n)].map(Number);
  const i = 1 + Math.floor(Math.random() * (chiffres.length - 1));
  chiffres[i] = (chiffres[i] + 1 + Math.floor(Math.random() * 9)) % 10;
  return Number(chiffres.join(""));
}
