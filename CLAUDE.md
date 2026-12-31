# Apprentissage Magique — Guide pour Claude

Application web éducative pour enfants du CP au CM2 (6–11 ans). Jeux de maths, langage, logique et musique avec un compagnon renard.

## Utilisateurs

**Les utilisateurs sont des enfants de 6 à 11 ans.** Toute décision UX doit partir de ce fait.

- Boutons larges, faciles à taper sur tablette ou téléphone avec un petit doigt
- Textes courts, mots simples, phrases directes — pas de jargon
- Feedback immédiat et positif — encourager même en cas d'erreur
- Pas de gestes complexes, pas de double-clic, pas de drag-and-drop
- Les icônes et emojis aident à comprendre sans lire
- Les animations et sons renforcent le plaisir et la compréhension
- Aucune action destructive sans confirmation claire (ex. : ne jamais perdre la progression)
- Les parents configurent l'app (choix de classe, genre) — les enfants jouent

## Architecture

**Vanilla JS + ES modules natifs** — pas de bundler, pas de framework, pas de dépendances d’exécution. Les seules dépendances **npm** sont en **dev** : Playwright pour les tests smoke (voir **Tests**).

```
index.html              ~700 lignes  — HTML statique, écrans cachés/visibles via JS
style.css              ~4700 lignes  — styles, catégories jeux, animations
app-state.js            ~380 lignes  — état partagé, constantes, helpers purs, rendu écrans
app-route.js             ~30 lignes  — étape onboarding/menu selon localStorage + helpers landing
app-renard.js           ~400 lignes  — compagnon renard (accessoires, dressing, streak)
app-nav.js              ~640 lignes  — navigation menu/jeu, combo, apresReponse, révision
app-init.js             ~660 lignes  — point d’entrée : init état, routeur, listeners boutons
app-gamification.js     ~270 lignes  — badges (27), missions du jour, stats de jeu
app-conseils.js          ~45 lignes  — choix des jeux conseillés (« Pour toi ») et du jeu lancé par « Jouer »
games-registry.js       ~120 lignes  — registre dynamique des lanceurs de jeux (source de vérité)
games-groupes.js         ~75 lignes  — jeux proches réunis sous une seule carte (GROUPES : jeu du menu → jeux proposés par classe)
app-regroupement.js      ~95 lignes  — réunit au démarrage étoiles, stats et réglages des jeux regroupés
games-maths.js         ~1120 lignes  — jeux mathématiques (CP→CM2)
games-formes.js         ~900 lignes  — jeux géométrie/formes (CP→CM2)
games-temps.js          ~820 lignes  — jeux temps/mesures (CP→CM2)
games-argent.js         ~400 lignes  — monnaie : compter, payer, rendre la monnaie (CP→CM2). Euros entiers au CP, centimes dès le CE1
games-avance.js         ~550 lignes  — jeux calcul avancé (CE1→CM2)
games-langage.js       ~1000 lignes  — jeux de français et de lecture (CP→CM2)
games-conjugaison.js    ~140 lignes  — conjugaison (CE1→CM2) : phrases fabriquées à partir de tables de verbes
games-langues.js        ~290 lignes  — jeux de langues étrangères : tables de mots communes aux 5 langues
games-textes.js          ~600 lignes  — textes à lire et leurs questions, par classe
games-outils.js          ~35 lignes  — aides partagées : tirer(), proposerMots(bonne, fausses), poserSavoir(matiere, titre)
games-nombres.js         ~35 lignes  — aides pures : nombres à virgule, « de » ou « d' »
games-savoirs.js        ~270 lignes  — questions d'histoire, sciences et géographie, par classe
games-francais.js       ~160 lignes  — types de phrases (CE1→CM2), préfixes et suffixes (CE2→CM2)
games-donnees.js        ~130 lignes  — tableaux et graphiques en barres (CP→CM2)
games-solides.js        ~150 lignes  — solides, faces et sommets, volumes (CP→CM2)
games-hasard.js          ~95 lignes  — premières probabilités (CM1→CM2)
games-algo.js           ~320 lignes  — jeux algorithmie/logique (CP→CM2)
games-musique.js        ~120 lignes  — jeux musique/rythme (CP→CM2)
seo-pages.css            ~90 lignes  — style partagé des landing pages SEO
app-mesure.js            ~75 lignes  — compteurs anonymes envoyés à notre serveur (actif seulement sur apprentissage-magique.fr)
stats/                               — serveur de stats Node + SQLite, totaux publics sur /stats/chiffres.json
deploy/                              — mise en ligne sur le VPS commun, même modèle que mur-de-mots (voir docs/DEPLOIEMENT-VPS.md)
```

## État partagé (app-state.js)

L'état mutable est exposé via getters/setters pour éviter les imports circulaires :

```js
getBonneReponse() / setBonneReponse(v)   // réponse correcte de la question courante
getRepondu() / setRepondu(v)             // l'enfant a-t-il déjà répondu ?
getJeuCourant() / setJeuCourant(v)       // clé du jeu actif (ex: "addition")
getNiveauCourant()                       // 'cp' | 'ce1' | 'ce2' | 'cm1' | 'cm2'
getDifficulte()                          // 0=débutant | 1=normal | 2=expert
```

## Patterns clés

### Brancher CP / CE1 / CE2 / CM1 / CM2
```js
import { estCE1, estCE2, estCM1, estCM2, estGrand } from './app-state.js';

if (estCM2()) {
  // logique CM2
} else if (estCM1()) {
  // logique CM1
} else if (estCE2()) {
  // logique CE2
} else if (estCE1()) {
  // logique CE1
} else {
  // logique CP
}

// Adapter le ton selon l'âge (CM1/CM2 = plus mature) :
if (estGrand()) { /* "Excellent !", "Très bon travail !" */ }
```

### Difficulté progressive
```js
import { getDifficulte } from './app-state.js';
const diff = getDifficulte(); // 0, 1 ou 2

// Paramétrer un jeu selon la difficulté :
const maxVal = estCM2() ? [999999, 999999, 999999][diff]
             : estCM1() ? [99999,  99999,  99999][diff]
             : estCE2()  ? [9999,   9999,   9999][diff]
             : estCE1()  ? [30,     55,     79][diff]
             :              [5,      8,     10][diff];
```

### Valider une réponse
```js
import { apresReponse } from './app-nav.js';
btn.addEventListener('click', () => apresReponse(valeur, btn, getBonneReponse()));
```

### Valider une réponse texte (signe, décimal…)
```js
import { apresReponseTexte } from './app-nav.js';
btn.addEventListener('click', () => apresReponseTexte(texte, btn, getBonneReponse()));
```

### Générer des propositions
```js
import { propositionsAvecBonne, afficherChoix } from './app-state.js';
const props = propositionsAvecBonne(bonne, min, max, 3); // 3 fausses + 1 bonne
afficherChoix(props, (val, btn) => apresReponse(val, btn, getBonneReponse()));
```

### Proposer des mots ou des phrases
```js
import { proposerMots } from './games-outils.js';
proposerMots(bonne, fausses); // boutons mélangés, une seule bonne réponse
```
Une question par lancement : c'est `apresReponse` qui passe à la suivante. Une seule réponse doit être juste (attention aux synonymes et aux phrases sans indice de temps).

### Ajouter un jeu
1. Créer `lancerMonJeu()` dans le fichier `games-*.js` approprié, puis l'exporter
2. Déclarer le jeu dans `games-registry.js` (clé `data-jeu` → `[module, nomExport]`)
3. Ajouter un bouton `.carte-jeu` dans `index.html`, dans la bonne section, avec `data-jeu="monJeu"`, `data-cat="..."` (présente dans un filtre `.jeux-cat`) et `data-niveaux="..."`
4. Ajouter sa description par classe dans `app-menu-descriptions.js`

Si le jeu ressemble à un jeu existant : pas de nouvelle carte, l’ajouter au groupe dans `games-groupes.js`. Pour les aides et leçons, la clé à utiliser est `varianteActive(jeu)`.

## Niveaux et difficulté

- **Classe** (`cp`/`ce1`/`ce2`/`cm1`/`cm2`) : choisie à l'onboarding, stockée dans `localStorage`
- **Difficulté** (`0`/`1`/`2`) : progression automatique dans la session
  - 0 = Débutant → paramètres plus simples, visuels emoji
  - 1 = Normal → standard pour la classe
  - 2 = Expert → paramètres étendus, moins d'aide visuelle
- Après 10 bonnes réponses consécutives (combo ×10), difficulté proposée à la hausse
- CM1/CM2 (`estGrand()=true`) : messages sobres, compagnon renard moins enfantin (`nomGrand`)

## Compagnon renard (app-renard.js)

- 5 stades d'évolution selon les étoiles gagnées (0/21/61/151/301)
- Accessoires débloquables par streak : chapeau (3j), lunettes (7j), écharpe (30j)
- Couronne débloquée au stade 4 (renard légendaire)
- Jauges faim + bonheur diminuent avec le temps, se remplissent en jouant/nourrissant
- **Couleur du pelage** : 8 teintes au choix dans le dressing (`COULEUR_DEF`, clé `renard-couleur`) ; `"defaut"` suit les couleurs du stade, les autres teignent corps/intérieur
- **Phrases d'humeur** : la bulle de la maison varie selon l'heure, le streak, la proximité de la prochaine évolution, l'anniversaire et le retour après absence
- **Coffre à trésors quotidien** : ouvrable 1×/jour (`coffreDispoAujourdhui`/`marquerCoffreOuvert`), récompense aléatoire (étoiles/repas/jouet) — incite au retour quotidien
- **Anniversaire** : bannière + confettis au jour anniversaire de l'adoption, 1×/an (`estAnniversaireRenard`) ; message « Tu m'as manqué ! » après 2 jours+ d'absence (`joursDepuisDerniereVisite`)
- **Nourrir** : choix de 5 aliments (`ALIMENTS_DEF`) au coût/effet variables, chacun avec une réaction du renard (overlay `#nourrir-overlay`)
- **Jouer à la balle** : interaction gratuite qui fait sauter le renard et augmente le bonheur
- **Copains animaux** : débloqués par paliers d'étoiles (`COPAINS_DEF` : 🐰 50, 🐻 120, 🐧 250, 🦉 400, 🐸 600), affichés dans la maison
- **Écran Collection** (`montrerCollection`, `#ecran-collection`) : vitrine de tous les objets (décorations, accessoires, couleurs, copains) avec état débloqué/verrouillé et compteur par section

## Gamification (app-gamification.js)

- 27 badges débloquables (premiers pas, streaks, maîtrise par jeu…)
- Missions du jour : 3 objectifs renouvelés chaque jour (ex. "Fais 10 additions")
- Stats de jeu : parties jouées, taux de réussite, meilleure série

## Mises à jour UX/IA récentes

- Écran de jeu : question et réponses visibles sans défiler, puis `🦊 Aide` (indice en 2 niveaux, rappel, relire lentement, pas à pas) et `🔊 Écouter`. Aucune notification pendant une question
- Accueil : un gros bouton `Jouer` (séance de 5 questions, jeu choisi par `app-conseils.js`) + 3 raccourcis au maximum
- Onglet Jeux : 8 jeux « Pour toi » par défaut, puis filtres par matière et `Voir tous les jeux`
- Mode nuit : la carte question garde un fond clair, car les visuels des jeux sont dessinés pour ce fond
- Lecture auto de la consigne en CP (Web Speech quand dispo) : activable/désactivable dans l’espace parents (`localStorage` `am-lecture-auto-cp`, désactivé si `'0'`)
- Révision espacée : après erreur, rappels automatiques vers `+5` et `+15` questions avec mise en avant du bouton `🔁`
- Mission intelligente : une mission du jour peut cibler le jeu le plus fragile (`focus_jeu`) selon les stats, avec une courte phrase « pourquoi » dans le widget
- Retour menu : encart récap de la mini-session (réussites / à retravailler sur le jeu quitté)
- Espace parents : ajout d’un plan “3 exercices conseillés pour demain” basé sur les performances réelles
- Explications visuelles renforcées sur `addition`, `soustraction`, `fractions`
- Montée de difficulté plus fine : tient compte aussi du temps de réponse moyen récent
- Entrée : page d'accueil → classe → première question (2 touchers, sans histoire ni minuteur). Le nom du renard est demandé au retour au menu, avec 3 noms tout prêts
- Navigation jeu mobile : bouton `← Retour au menu` en bas d’écran en plus du bouton haut
- Mode Duel à deux (`app-duel.js`) : bouton `⚔️ Duel à deux` au menu, deux joueurs alternent sur le même appareil (3 questions chacun), bannière de tour dans l'écran jeu, écran de résultat avec revanche
- Décoration de la maison : boutique `🎨 Décorer` (`DECOR_DEF`, clé `renard-decor`) pour acheter des objets avec les étoiles, affichés dans la maison
- Aide visuelle pas à pas : après une erreur, bouton `🦊 Montre-moi pas à pas` qui révèle la méthode étape par étape
- Bonus surprise : ~8 % de chance d'une étoile bonus avec confettis sur une bonne réponse (événement `surprise_bonus`)
- Refonte conversion parent-centric : landing et pages SEO orientées problèmes parents (lecture difficile, concentration, écrans passifs), avec promesse claire, trust immédiat, aperçu réel du jeu (`apercu-jeu.png`), FAQ objections et CTA explicites

## Conventions

- **Vérifier la syntaxe** après chaque modification : `node --check fichier.js`
- **Toujours brancher dans l'ordre CM2 → CM1 → CE2 → CE1 → CP** (default)
- **Ne modifier que la branche concernée** sans toucher aux autres niveaux
- **Pas de commentaires** sauf pour les invariants non-évidents
- **Pas de bundler** — les modules ES natifs suffisent, tester dans un navigateur récent
- **Copy IA/SEO** : parler d’abord au parent décideur (résultat concret + effort/temps), puis à l’enfant dans l’expérience de jeu
- **Structure des pages SEO** : problème parent → solution/pédagogie → preuves → FAQ objections → CTA
- **Témoignages** : uniquement de vrais avis de parents, avec leur accord
- **Trust obligatoire au-dessus de la ligne de flottaison** : gratuité, sans inscription, espace parents protégé, compatibilité tablette/ordinateur

## Workflow de développement

**À chaque évolution, TOUJOURS :**

1. **Écrire les tests unitaires en premier** (TDD)
   - Définir le comportement attendu dans le test avant d’écrire le code
   - Tests doivent couvrir happy path + cas limites
   - Format : assertions claires, noms explicites
2. **Lancer les tests** : `npm run ci` (verify + lint)
3. **Écrire le code** pour passer les tests
4. **Vérifier** : `npm run ci` doit passer en vert
5. **Committer** avec message détaillé (pourquoi, pas quoi)
6. **Pousser** sur la branche de feature

Ce workflow garantit :
- ✅ Zéro régression — les tests existants passent toujours
- ✅ Qualité immédiate — logique validée avant implémentation
- ✅ Documentation vivante — tests décrivent le comportement attendu
- ✅ Confiance — changements sans peur

## Tests (smoke E2E)

- **Playwright** : `tests/e2e/smoke-menu.spec.js` vérifie :
  - menu + rythme affiché et synchronisation des boutons CP–CM2 (`aria-pressed` sur `#niveau-cp` …)
  - affichage d’aide douce après erreur sur un jeu
  - présence des éléments conversion de landing (promesse parent, trust, aperçu du jeu, CTA principal)
- `tests/e2e/jeux-tous.spec.js` lance tous les jeux de chaque classe (3 difficultés) : pas de page figée, pas d’écran vide, choix tous différents, bonne réponse proposée et acceptée
- `tests/e2e/programmes.spec.js` vérifie les bornes du programme par classe (nombres, décimales, temps, fonctions) et recalcule les réponses
- **Tests unitaires** du serveur de stats : `npm run test:unit` (inclus dans `npm run ci`)
- Première installation : `npm install` puis `npx playwright install chromium`.
- Lancer : `npm run test:e2e` (démarre un serveur HTTP statique sur le dossier du projet, comme pour un navigateur réel).

## Livraison

- **Développer et committer directement sur `master`** — pas de branche de feature, pas de PR
- **Pousser sur `master`** : `git push -u origin master`
- Merger toute branche de travail sur `master` avant de considérer la tâche terminée
