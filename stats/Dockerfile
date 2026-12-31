FROM node:22-alpine
WORKDIR /app
COPY base.mjs serveur.mjs tableau.html noms-jeux.json ./
# Un git pull en umask 077 donne des fichiers en 600 : « node » doit pouvoir les lire.
RUN chmod a+r ./* && mkdir /donnees && chown node:node /donnees
USER node
EXPOSE 8787
CMD ["node", "--disable-warning=ExperimentalWarning", "serveur.mjs"]
