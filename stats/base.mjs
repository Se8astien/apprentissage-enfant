import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const formatParis = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" });

export function jourParis(date = new Date()) {
  return formatParis.format(date);
}

export function decalerJour(jour, delta) {
  const d = new Date(`${jour}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function ouvrirBase(chemin, { maxLignesParJour = 3000 } = {}) {
  const db = new DatabaseSync(chemin);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS compteurs (
      jour TEXT NOT NULL,
      type TEXT NOT NULL,
      cle TEXT NOT NULL,
      niveau TEXT NOT NULL,
      total INTEGER NOT NULL,
      PRIMARY KEY (jour, type, cle, niveau)
    ) WITHOUT ROWID;
  `);
  const incrementer = db.prepare(
    "UPDATE compteurs SET total = total + 1 WHERE jour = ? AND type = ? AND cle = ? AND niveau = ?"
  );
  const inserer = db.prepare("INSERT INTO compteurs VALUES (?, ?, ?, ?, 1)");
  const compter = db.prepare("SELECT COUNT(*) AS n FROM compteurs WHERE jour = ?");

  return {
    ajouter(jour, evenements) {
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const { type, cle, niveau } of evenements) {
          if (incrementer.run(jour, type, cle, niveau).changes > 0) continue;
          if (compter.get(jour).n < maxLignesParJour) inserer.run(jour, type, cle, niveau);
        }
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
    lignes(depuis = "", jusqua = "9999") {
      return db
        .prepare("SELECT jour, type, cle, niveau, total FROM compteurs WHERE jour BETWEEN ? AND ?")
        .all(depuis, jusqua);
    },
    sauvegarder(dossier, jour, garder = 14) {
      mkdirSync(dossier, { recursive: true });
      const cible = join(dossier, `stats-${jour}.db`);
      if (existsSync(cible)) return;
      const temporaire = `${cible}.tmp`;
      rmSync(temporaire, { force: true });
      db.prepare("VACUUM INTO ?").run(temporaire);
      renameSync(temporaire, cible);
      const anciennes = readdirSync(dossier).filter((f) => /^stats-[\d-]{10}\.db$/.test(f)).sort();
      for (const f of anciennes.slice(0, -garder)) rmSync(join(dossier, f));
    },
    purger(aujourdhui) {
      const limite = new Date(`${aujourdhui}T00:00:00Z`);
      limite.setUTCMonth(limite.getUTCMonth() - 25);
      db.prepare("DELETE FROM compteurs WHERE jour < ?").run(limite.toISOString().slice(0, 10));
    },
    fermer: () => db.close(),
  };
}
