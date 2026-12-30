FROM node:22-alpine
WORKDIR /app
COPY base.mjs serveur.mjs tableau.html noms-jeux.json ./
RUN mkdir /donnees && chown node:node /donnees
USER node
EXPOSE 8787
CMD ["node", "--disable-warning=ExperimentalWarning", "serveur.mjs"]
