# Apprentissage Magique — mise en ligne sur le VPS commun

Même modèle que Mur de mots : le Caddy de `co-passion-next` gère le HTTPS de tous les sites, par le réseau Docker
`co-passion-web`. Aucun port n'est ouvert ici et les autres sites ne changent pas.

```
Internet ──443──▶ Caddy commun ─┬─ jepeche, lecoinpeche, grenier-vide, murdemots …
                                └─ apprentissage-magique.fr ─┬─ /stats/* ─▶ apprentissage-stats (Node + SQLite)
                                                             └─ le reste ─▶ apprentissage-web (nginx)
```

## 1. Installer

```bash
cd ~ && git clone https://github.com/Se8astien/apprentissage-enfant.git
cd apprentissage-enfant
deploy/apprentissage.sh env
deploy/apprentissage.sh up
```

À ce stade, rien n'est visible sur Internet : le site est toujours servi par Vercel.

## 2. Basculer

1. Chez le registrar, pointer `apprentissage-magique.fr` et `www` (type A) vers l'IP du VPS. Supprimer tout
   enregistrement AAAA qui pointerait ailleurs.
2. Attendre que `getent hosts apprentissage-magique.fr`, lancé sur le VPS, affiche son IP.
3. Lancer aussitôt :

   ```bash
   deploy/apprentissage.sh caddy
   ```

Entre 1 et 3, les visiteurs déjà dirigés vers le VPS voient une erreur : enchaîner sans attendre.
Garder Vercel quelques jours : remettre l'ancien DNS suffit pour revenir en arrière.

`www` redirige vers l'adresse sans `www`, comme Mur de mots. La progression étant enregistrée par adresse, un enfant
qui jouait sur `www` repart de zéro (choix assumé).

## 3. Lire les stats

`https://apprentissage-magique.fr/stats/chiffres.json` : visites, parties, questions, taux de réussite et jeux les plus
joués, sur 7 jours glissants avec la semaine d'avant. Même forme que `/api/chiffres.json` des autres sites ; le widget
iPhone lit cette adresse. Elle est publique : n'y mettre que des totaux. Les pages vues, la provenance et le détail par
niveau restent dans la base.

« Visites » compte les arrivées sur le site, pas des personnes uniques.

## 4. Au quotidien

```bash
deploy/apprentissage.sh update     # publie la dernière version de GitHub (sauvegarde d'abord)
deploy/apprentissage.sh rollback   # remet la version précédente
deploy/apprentissage.sh status
deploy/apprentissage.sh logs -f
```

Contrairement à Vercel, une modification sur GitHub n'est publiée qu'avec `update`. Une version qui échoue au contrôle
est refusée et le site en ligne ne change pas.

## 5. Sauvegardes

Même phrase de chiffrement et même dossier que les autres sites (`~/.backup-passphrase`, `~/sauvegardes`, 30 jours) :

```bash
deploy/apprentissage.sh backup
deploy/apprentissage.sh restore <archive.gpg>   # REMPLACE les stats
```

Pour l'ajouter à la nuit, une ligne de plus dans `crontab -e`, sans toucher à celle des autres sites :

```
47 3 * * * cd ~/apprentissage-enfant && deploy/apprentissage.sh backup >> ~/sauvegardes/cron.log 2>&1
```

Le volume `apprentissage_donnees` est conservé à `down`, effacé par `down -v`.
