#!/usr/bin/env bash
# Apprentissage Magique sur le VPS commun (avec Mur de mots, jepeche, lecoinpeche, grenier-vide).
# Même modèle que mur-de-mots : le Caddy de co-passion-next sert le site, aucun port n'est ouvert ici.
#
#   deploy/apprentissage.sh env [domaine]          secret neuf dans deploy/env/apprentissage.env (une seule fois)
#   deploy/apprentissage.sh up                     construit, contrôle, puis met en ligne le site et les stats
#   deploy/apprentissage.sh caddy                  ajoute le site au Caddy commun (une fois le DNS changé)
#   deploy/apprentissage.sh lien                   affiche le lien secret des stats
#   deploy/apprentissage.sh update                 git pull, sauvegarde, up
#   deploy/apprentissage.sh rollback               remet la version précédente
#   deploy/apprentissage.sh backup [dossier]       sauvegarde chiffrée des stats (défaut : ~/sauvegardes)
#   deploy/apprentissage.sh restore <archive.gpg>  REMPLACE les stats par celles de l'archive
#   deploy/apprentissage.sh status | logs [...] | down
#
# COPASSION_DIR : dossier du dépôt co-passion-next (défaut : ../co-passion-next à côté de ce dépôt).
set -euo pipefail
umask 077
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$HERE")"
ENVF="$HERE/env/apprentissage.env"
COPASSION_DIR="${COPASSION_DIR:-$(dirname "$ROOT")/co-passion-next}"
SITES="${CADDY_SITES_DIR:-$COPASSION_DIR/deploy/caddy/sites}"
BLOC="$SITES/apprentissage.Caddyfile"
NETWORK=co-passion-web
PASS="${BACKUP_PASSPHRASE_FILE:-$HOME/.backup-passphrase}"
IMAGES="web stats"

log() { printf '\033[1;33m▶ %s\033[0m\n' "$*"; }
die() { printf '\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }
get_env() { grep -E "^$1=" "$ENVF" | tail -n 1 | cut -d= -f2-; }
compose() {
  [ -f "$ENVF" ] || die "deploy/env/apprentissage.env absent : lancer « deploy/apprentissage.sh env »"
  docker compose -p apprentissage --env-file "$ENVF" -f "$HERE/stack.yml" "$@"
}
gpg_() { gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$PASS" "$@"; }
need_gpg() {
  [ -s "$PASS" ] || die "Phrase de chiffrement absente : $PASS (la même que pour les autres sites)"
  command -v gpg >/dev/null || die "gpg est requis (apt install gnupg)."
}
retag() { local i; for i in $IMAGES; do docker tag "apprentissage-$i:$1" "apprentissage-$i:$2"; done; }
has_tag() { local i; for i in $IMAGES; do docker image inspect "apprentissage-$i:$1" >/dev/null 2>&1 || return 1; done; }

cmd_env() {
  local domain="${1:-apprentissage-magique.fr}"
  [[ "$domain" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || die "Nom de domaine invalide : $domain"
  [ ! -f "$ENVF" ] || die "deploy/env/apprentissage.env existe déjà : rien n'a été changé."
  mkdir -p "$HERE/env"
  printf 'DOMAIN=%s\nSTATS_SECRET=%s\n' "$domain" "$(openssl rand -hex 24)" > "$ENVF"
  log "Créé deploy/env/apprentissage.env (à copier aussi hors du serveur)."
}

# Démarre l'image candidate à côté, sans visiteur, et vérifie qu'elle sert vraiment les pages et les stats.
controle() {
  local nom="apprentissage-controle-$$" secret i ok=0
  secret="$(get_env STATS_SECRET)"
  docker run -d --rm --name "$nom-web" --network none apprentissage-web:candidat >/dev/null
  docker run -d --rm --name "$nom-stats" --network none --tmpfs /donnees:mode=1777 -e STATS_SECRET="$secret" apprentissage-stats:candidat >/dev/null
  for i in $(seq 1 20); do
    if docker exec "$nom-web" sh -c 'for f in / /app-init.js /app-mesure.js /style.css /jeux-educatifs-cp.html /polices/fredoka.css; do wget -qO/dev/null "http://127.0.0.1:3000$f" || exit 1; done' 2>/dev/null \
      && docker exec "$nom-stats" wget -qO/dev/null "http://127.0.0.1:8787/t/$secret/donnees" 2>/dev/null; then ok=1; break; fi
    sleep 1
  done
  [ "$ok" = 1 ] || { docker logs --tail 30 "$nom-web" || true; docker logs --tail 30 "$nom-stats" || true; } 2>&1 | sed 's/^/    /'
  docker stop -t 1 "$nom-web" "$nom-stats" >/dev/null 2>&1 || true
  [ "$ok" = 1 ]
}

en_ligne() {
  log "Contrôle de la nouvelle version"
  controle || die "Nouvelle version refusée : le site en ligne n'a pas changé."
  if has_tag latest; then retag latest precedente; fi
  retag candidat latest
  log "Mise en ligne"
  if ! compose up -d --wait; then
    has_tag precedente || die "Le site ne démarre pas : deploy/apprentissage.sh logs"
    retag precedente latest
    compose up -d --wait || true
    die "La nouvelle version ne démarre pas : version précédente remise."
  fi
}

cmd_up() {
  docker network inspect "$NETWORK" >/dev/null 2>&1 || die "Réseau $NETWORK absent : le Caddy commun de co-passion-next est-il démarré ?"
  log "Construction (le site en ligne continue de servir)"
  TAG=candidat compose build
  en_ligne
  if [ -f "$BLOC" ]; then log "En ligne : https://$(get_env DOMAIN)"
  else log "Conteneurs prêts. Changer le DNS, puis : deploy/apprentissage.sh caddy"; fi
}

cmd_rollback() {
  has_tag precedente || die "Aucune version précédente sur ce serveur."
  retag precedente candidat
  en_ligne
  log "Version précédente remise en ligne."
}

cmd_caddy() {
  local c avant=""
  [ -d "$SITES" ] || die "Dossier $SITES absent : co-passion-next est-il cloné à côté (ou COPASSION_DIR renseigné) ?"
  c="$(docker ps -q --filter label=com.docker.compose.project=co-passion --filter label=com.docker.compose.service=caddy | head -n 1)"
  [ -n "$c" ] || die "Caddy commun arrêté : le démarrer d'abord (deploy/stack.sh app-up dans co-passion-next)."
  [ ! -f "$BLOC" ] || avant="$(cat "$BLOC")"
  sed "s/__DOMAINE__/$(get_env DOMAIN)/g" "$HERE/caddy/apprentissage.Caddyfile" > "$BLOC"
  chmod 644 "$BLOC"
  # Un bloc refusé ne doit pas rester : il empêcherait Caddy, donc tous les sites, de redémarrer.
  if ! docker exec "$c" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
    if [ -n "$avant" ]; then printf '%s\n' "$avant" > "$BLOC"; chmod 644 "$BLOC"; else rm -f "$BLOC"; fi
    die "Caddy a refusé la configuration : bloc retiré, les autres sites n'ont pas changé."
  fi
  log "Caddy rechargé : https://$(get_env DOMAIN) (le certificat arrive en quelques secondes si le DNS pointe ici)"
}

cmd_backup() {
  need_gpg
  local dest="${1:-$HOME/sauvegardes}" out
  mkdir -p "$dest"
  out="$dest/apprentissage-$(date +%Y-%m-%d_%H%M%S).tar.gz.gpg"
  compose exec -T stats node --disable-warning=ExperimentalWarning -e '
    const { DatabaseSync } = require("node:sqlite");
    require("node:fs").rmSync("/tmp/stats.db", { force: true });
    new DatabaseSync("/donnees/stats.db").exec("VACUUM INTO \x27/tmp/stats.db\x27");
    const r = new DatabaseSync("/tmp/stats.db").prepare("PRAGMA integrity_check").get();
    if (r.integrity_check !== "ok") process.exit(1);' || die "Copie de la base impossible"
  compose exec -T stats tar -czf - -C /tmp stats.db | gpg_ --symmetric --cipher-algo AES256 -o "$out.partiel"
  mv "$out.partiel" "$out"
  find "$dest" -name 'apprentissage-*.tar.gz.gpg' -mtime +"${KEEP_DAYS:-30}" -delete
  echo "$out ($(du -h "$out" | cut -f1))"
}

cmd_restore() {
  need_gpg
  local archive="${1:?archive}" reponse
  [ -f "$archive" ] || die "Archive introuvable"
  gpg_ -d "$archive" </dev/null | tar -tz | grep -qx stats.db || die "Archive illisible"
  read -r -p "REMPLACER les stats actuelles ? Taper stats : " reponse
  [ "$reponse" = stats ] || die "Annulé."
  compose stop stats
  gpg_ -d "$archive" </dev/null | compose run --rm -T --no-deps --entrypoint sh stats -c \
    'cd /tmp && tar -xzf - && rm -f /donnees/stats.db-wal /donnees/stats.db-shm && cp stats.db /donnees/stats.db'
  compose up -d --wait stats
  log "Stats restaurées."
}

case "${1:-}" in
  env) shift; cmd_env "$@" ;;
  up) cmd_up ;;
  caddy) cmd_caddy ;;
  lien) echo "https://$(get_env DOMAIN)/stats/t/$(get_env STATS_SECRET)" ;;
  update)
    git -C "$ROOT" pull --ff-only
    # Le script vient peut-être de changer : la suite tourne avec le nouveau.
    exec "$HERE/apprentissage.sh" _apres-pull ;;
  _apres-pull) cmd_backup; cmd_up ;;
  rollback) cmd_rollback ;;
  backup) shift; cmd_backup "$@" ;;
  restore) shift; cmd_restore "$@" ;;
  status) compose ps ;;
  logs) shift; compose logs "$@" ;;
  down) compose down ;;
  *) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 1 ;;
esac
