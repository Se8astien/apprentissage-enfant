# Serveur de stats

Un petit serveur Node sans dépendance et une base SQLite. Il ne garde que des **totaux par jour**
(visites, parties, réponses justes ou fausses, par jeu et par classe) : ni cookie, ni identifiant, ni adresse IP.

## Installation sur le VPS

Il faut Docker avec Compose, et un DNS `stats.apprentissage-magique.fr` (type A) vers l'IP du VPS.

```bash
git clone https://github.com/Se8astien/apprentissage-enfant.git
cd apprentissage-enfant/stats
echo "STATS_SECRET=$(openssl rand -hex 24)" > .env && chmod 600 .env
```

**Rien n'utilise les ports 80 et 443** (Caddy fournit le HTTPS) :

```bash
docker compose --profile https up -d --build
```

**Nginx, Traefik ou un autre proxy tourne déjà** : lancer seulement le serveur, puis relayer
`stats.apprentissage-magique.fr` vers `127.0.0.1:8787`.

```bash
docker compose up -d --build
```

Pour Nginx, ajouter `proxy_set_header X-Forwarded-For $remote_addr;` et `access_log off;` dans le bloc `location`.

Vérifier : `curl https://stats.apprentissage-magique.fr/sante` répond `ok`.

## Activer la mesure sur le site

Dans `app-mesure.js`, mettre `STATS_URL = "https://stats.apprentissage-magique.fr"`, puis publier.
Tant que cette valeur est vide, le site n'envoie rien.

## Voir les widgets

```bash
echo "https://stats.apprentissage-magique.fr/t/$(cut -d= -f2 .env)"
```

Ce lien remplace le mot de passe : toute personne qui l'a voit les stats. Ne pas le publier.
Pour le changer : nouveau `STATS_SECRET` dans `.env`, puis relancer la commande `up`.

## Sauvegardes

Une copie par jour, 14 conservées, dans le même volume Docker. Pour les copier hors du volume :

```bash
docker compose cp stats:/donnees/sauvegardes ./sauvegardes
```

Les totaux de plus de 25 mois sont supprimés automatiquement.

## À savoir

- « Visites » compte les arrivées sur le site, pas des personnes uniques.
- Comme tout compteur public, il peut être gonflé par quelqu'un de malveillant ; un frein par adresse limite l'effet.
