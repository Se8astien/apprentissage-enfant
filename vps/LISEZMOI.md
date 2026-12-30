# Mettre le site et ses stats sur le VPS

Deux conteneurs Docker, à côté des sites déjà en place, sans y toucher :

- **site** : les pages et les jeux, sur `127.0.0.1:8788` ;
- **stats** : le compteur et sa base SQLite, joignable seulement par le site, sous `/stats/`.

Le serveur web déjà présent sur le VPS garde les ports 80 et 443 et relaie `apprentissage-magique.fr` vers le port 8788.

## 1. Installer

```bash
git clone https://github.com/Se8astien/apprentissage-enfant.git
cd apprentissage-enfant/vps
(umask 077; echo "STATS_SECRET=$(openssl rand -hex 24)" > .env)
docker compose up -d --build
curl -sI http://127.0.0.1:8788/ | head -1
curl -s http://127.0.0.1:8788/stats/sante
```

Attendu : `HTTP/1.1 200 OK`, puis `ok`. Si le port 8788 est pris, ajouter `PORT_SITE=8790` (par exemple) dans `.env`.

## 2. Relayer le domaine (exemple Nginx)

Nouveau fichier `/etc/nginx/sites-available/apprentissage-magique` :

```nginx
server {
    listen 80;
    server_name apprentissage-magique.fr www.apprentissage-magique.fr;
    access_log off;
    location / {
        proxy_pass http://127.0.0.1:8788;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/apprentissage-magique /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Ne pas rediriger `www` vers l'adresse sans `www` : la progression des enfants est enregistrée par adresse,
ceux qui jouent sur `www` perdraient la leur.

## 3. Basculer

1. Tester avant de changer le DNS (remplacer `IP_DU_VPS`) :
   `curl -sI -H "Host: apprentissage-magique.fr" http://IP_DU_VPS/ | head -1`
2. Chez le registrar, pointer `apprentissage-magique.fr` et `www` (type A) vers l'IP du VPS.
   Vérifier aussi qu'aucun enregistrement AAAA ne pointe ailleurs.
3. Dès que le DNS a changé : `sudo certbot --nginx -d apprentissage-magique.fr -d www.apprentissage-magique.fr`

Entre 2 et 3, le site est inaccessible en HTTPS pour ceux qui voient déjà le nouveau DNS : enchaîner sans attendre.
Garder Vercel quelques jours : remettre l'ancien DNS suffit pour revenir en arrière.

## Voir les stats

```bash
echo "https://apprentissage-magique.fr/stats/t/$(grep ^STATS_SECRET= .env | cut -d= -f2)"
```

Ce lien remplace le mot de passe : toute personne qui l'a voit les stats. Ne pas le publier.
Pour le changer : nouveau `STATS_SECRET` dans `.env`, puis `docker compose up -d`.

« Visites » compte les arrivées sur le site, pas des personnes uniques.

## Mettre à jour le site

Contrairement à Vercel, une modification sur GitHub n'est pas publiée toute seule :

```bash
cd apprentissage-enfant && git pull && cd vps && docker compose up -d --build
```

## Sauvegardes

Une copie de la base par jour, 14 conservées. Pour les copier hors de Docker :

```bash
docker compose cp stats:/donnees/sauvegardes ./sauvegardes
```

Les totaux de plus de 25 mois sont supprimés automatiquement. Ne jamais lancer `docker compose down -v` : cela efface la base.
