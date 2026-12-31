// games-textes.js — textes à lire, du CP au CM2. Chaque réponse se trouve dans le texte ou s'en déduit.

export const TEXTES = {
  cp: [
    {
      titre: "Le bain",
      emoji: "🛁",
      texte: "Lila prend son bain. Elle a un canard jaune. Le canard flotte sur l'eau.",
      questions: [
        { q: "Que fait Lila ?", opts: ["Elle prend son bain", "Elle mange", "Elle dort"], bonne: "Elle prend son bain" },
        { q: "De quelle couleur est le canard ?", opts: ["Jaune", "Bleu", "Rouge"], bonne: "Jaune" },
        { q: "Où est le canard ?", opts: ["Sur l'eau", "Dans le lit", "Sur la table"], bonne: "Sur l'eau" },
      ],
    },
    {
      titre: "Le vélo de Tim",
      emoji: "🚲",
      texte: "Tim a un vélo rouge. Il roule dans le jardin. Son chien court derrière lui.",
      questions: [
        { q: "De quelle couleur est le vélo ?", opts: ["Rouge", "Vert", "Noir"], bonne: "Rouge" },
        { q: "Où roule Tim ?", opts: ["Dans le jardin", "Dans la rue", "À l'école"], bonne: "Dans le jardin" },
        { q: "Qui court derrière Tim ?", opts: ["Son chien", "Son papa", "Un chat"], bonne: "Son chien" },
      ],
    },
    {
      titre: "La soupe",
      emoji: "🥣",
      texte: "Papi fait une soupe. Il coupe une carotte et un navet. Zoé met la table.",
      questions: [
        { q: "Qui fait la soupe ?", opts: ["Papi", "Zoé", "Maman"], bonne: "Papi" },
        { q: "Que coupe Papi ?", opts: ["Une carotte et un navet", "Une pomme et une poire", "Du pain"], bonne: "Une carotte et un navet" },
        { q: "Que fait Zoé ?", opts: ["Elle met la table", "Elle lit un livre", "Elle coupe le navet"], bonne: "Elle met la table" },
      ],
    },
    {
      titre: "La neige",
      emoji: "⛄",
      texte: "Ce matin, il neige. Noé met ses bottes et son bonnet. Il fait un bonhomme de neige.",
      questions: [
        { q: "Quel temps fait-il ?", opts: ["Il neige", "Il pleut", "Il y a du soleil"], bonne: "Il neige" },
        { q: "Que met Noé ?", opts: ["Ses bottes et son bonnet", "Son maillot de bain", "Son pyjama"], bonne: "Ses bottes et son bonnet" },
        { q: "Que fait Noé dehors ?", opts: ["Un bonhomme de neige", "Du vélo", "Un gâteau"], bonne: "Un bonhomme de neige" },
      ],
    },
    {
      titre: "La poule",
      emoji: "🐔",
      texte: "La poule rousse a pondu trois œufs. Ils sont dans la paille. Lou les met dans son panier.",
      questions: [
        { q: "Combien y a-t-il d'œufs ?", opts: ["Trois", "Deux", "Cinq"], bonne: "Trois" },
        { q: "Où sont les œufs au début ?", opts: ["Dans la paille", "Dans l'eau", "Sur le toit"], bonne: "Dans la paille" },
        { q: "Où Lou met-elle les œufs ?", opts: ["Dans son panier", "Dans sa poche", "Dans son lit"], bonne: "Dans son panier" },
      ],
    },
    {
      titre: "Le doudou perdu",
      emoji: "🧸",
      texte: "Léo cherche son doudou. Il regarde sous le lit. Le doudou est là, avec une chaussette !",
      questions: [
        { q: "Que cherche Léo ?", opts: ["Son doudou", "Son livre", "Son chat"], bonne: "Son doudou" },
        { q: "Où est le doudou ?", opts: ["Sous le lit", "Dans le bain", "Dans le jardin"], bonne: "Sous le lit" },
        { q: "Avec quoi est le doudou ?", opts: ["Une chaussette", "Une pomme", "Un ballon"], bonne: "Une chaussette" },
      ],
    },
    {
      titre: "Au zoo",
      emoji: "🦒",
      texte: "Ali va au zoo avec sa classe. Il voit une girafe. Elle mange des feuilles.",
      questions: [
        { q: "Avec qui va Ali au zoo ?", opts: ["Avec sa classe", "Avec son chien", "Tout seul"], bonne: "Avec sa classe" },
        { q: "Quel animal voit Ali ?", opts: ["Une girafe", "Un lion", "Un ours"], bonne: "Une girafe" },
        { q: "Que mange la girafe ?", opts: ["Des feuilles", "Du pain", "Un poisson"], bonne: "Des feuilles" },
      ],
    },
    {
      titre: "La nuit",
      emoji: "🌙",
      texte: "Il fait nuit. Une chouette est sur la branche. Elle guette une petite souris.",
      questions: [
        { q: "Quand se passe l'histoire ?", opts: ["La nuit", "Le matin", "À midi"], bonne: "La nuit" },
        { q: "Où est la chouette ?", opts: ["Sur la branche", "Dans l'eau", "Dans une maison"], bonne: "Sur la branche" },
        { q: "Que guette la chouette ?", opts: ["Une souris", "Un chien", "Une vache"], bonne: "Une souris" },
      ],
    },
  ],
  ce1: [
    {
      titre: "La dent de Jules",
      emoji: "🦷",
      texte: "Jules mange une pomme. Aïe ! Sa dent tombe. Le soir, il la met sous son oreiller. Le matin, il trouve une pièce. Il court la montrer à sa sœur.",
      questions: [
        { q: "Que mange Jules quand sa dent tombe ?", opts: ["Une pomme", "Du pain", "Un bonbon"], bonne: "Une pomme" },
        { q: "Où Jules met-il sa dent ?", opts: ["Sous son oreiller", "Dans sa poche", "Dans un verre"], bonne: "Sous son oreiller" },
        { q: "Que trouve Jules le matin ?", opts: ["Une pièce", "Un jouet", "Une pomme"], bonne: "Une pièce" },
      ],
    },
    {
      titre: "Le marché",
      emoji: "🥕",
      texte: "Le samedi, Inès va au marché avec sa grand-mère. Elles achètent des fraises et du fromage. Inès porte le panier. Sur le chemin, elle mange une fraise en cachette.",
      questions: [
        { q: "Quel jour Inès va-t-elle au marché ?", opts: ["Le samedi", "Le lundi", "Le mercredi"], bonne: "Le samedi" },
        { q: "Qu'achètent-elles ?", opts: ["Des fraises et du fromage", "Des pommes et du pain", "Du poisson"], bonne: "Des fraises et du fromage" },
        { q: "Que fait Inès en cachette ?", opts: ["Elle mange une fraise", "Elle perd le panier", "Elle achète un jouet"], bonne: "Elle mange une fraise" },
      ],
    },
    {
      titre: "Le hérisson",
      emoji: "🦔",
      texte: "Un hérisson vit au fond du jardin. Le jour, il dort sous les feuilles. La nuit, il cherche des vers et des limaces. S'il a peur, il se met en boule.",
      questions: [
        { q: "Quand le hérisson dort-il ?", opts: ["Le jour", "La nuit", "Jamais"], bonne: "Le jour" },
        { q: "Que mange le hérisson ?", opts: ["Des vers et des limaces", "Des carottes", "Du fromage"], bonne: "Des vers et des limaces" },
        { q: "Que fait-il s'il a peur ?", opts: ["Il se met en boule", "Il crie", "Il vole"], bonne: "Il se met en boule" },
      ],
    },
    {
      titre: "La cabane sous la table",
      emoji: "⛺",
      texte: "Il pleut depuis ce matin. Nina et Sam ne peuvent pas sortir. Ils posent une grande couverture sur la table. Dessous, avec une lampe, ils jouent aux explorateurs.",
      questions: [
        { q: "Pourquoi Nina et Sam restent-ils dedans ?", opts: ["Il pleut", "Ils sont malades", "Il fait nuit"], bonne: "Il pleut" },
        { q: "Avec quoi font-ils une cabane ?", opts: ["Une table et une couverture", "Des branches", "Un parasol et du sable"], bonne: "Une table et une couverture" },
        { q: "À quoi jouent-ils ?", opts: ["Aux explorateurs", "Aux cartes", "Au ballon"], bonne: "Aux explorateurs" },
      ],
    },
    {
      titre: "Le petit pain",
      emoji: "🥖",
      texte: "Le boulanger se lève à trois heures du matin. Il prépare la pâte, puis il la met au four. À sept heures, le pain est chaud et la boutique ouvre.",
      questions: [
        { q: "À quelle heure se lève le boulanger ?", opts: ["À trois heures", "À sept heures", "À midi"], bonne: "À trois heures" },
        { q: "Où met-il la pâte ?", opts: ["Au four", "Au congélateur", "Dans un sac"], bonne: "Au four" },
        { q: "Que se passe-t-il à sept heures ?", opts: ["La boutique ouvre", "Le boulanger se lève", "Le pain brûle"], bonne: "La boutique ouvre" },
      ],
    },
    {
      titre: "Le poisson rouge",
      emoji: "🐠",
      texte: "Marin a un poisson rouge nommé Bulle. Chaque matin, il lui donne un peu à manger. Le dimanche, avec son père, il change l'eau de l'aquarium.",
      questions: [
        { q: "Comment s'appelle le poisson ?", opts: ["Bulle", "Marin", "Rouge"], bonne: "Bulle" },
        { q: "Quand Marin nourrit-il son poisson ?", opts: ["Chaque matin", "Le dimanche seulement", "Une fois par mois"], bonne: "Chaque matin" },
        { q: "Qui aide Marin à changer l'eau ?", opts: ["Son père", "Sa sœur", "Son maître"], bonne: "Son père" },
      ],
    },
    {
      titre: "La course d'escargots",
      emoji: "🐌",
      texte: "Après la pluie, Tom et Lina trouvent deux escargots. Ils les posent sur une planche. L'escargot de Tom part vite, puis il s'arrête pour manger une feuille. Celui de Lina gagne !",
      questions: [
        { q: "Quand trouvent-ils les escargots ?", opts: ["Après la pluie", "Pendant la neige", "La nuit"], bonne: "Après la pluie" },
        { q: "Pourquoi l'escargot de Tom s'arrête-t-il ?", opts: ["Il mange une feuille", "Il a peur", "Il est fatigué"], bonne: "Il mange une feuille" },
        { q: "Qui gagne la course ?", opts: ["L'escargot de Lina", "L'escargot de Tom", "Personne"], bonne: "L'escargot de Lina" },
      ],
    },
    {
      titre: "La lettre",
      emoji: "✉️",
      texte: "Chloé écrit une lettre à son cousin Hugo. Il habite loin, au bord de la mer. Elle dessine un bateau et colle un timbre. Puis elle met la lettre dans la boîte jaune.",
      questions: [
        { q: "À qui Chloé écrit-elle ?", opts: ["À son cousin", "À son maître", "À sa mère"], bonne: "À son cousin" },
        { q: "Où habite Hugo ?", opts: ["Au bord de la mer", "À la montagne", "Dans la même rue"], bonne: "Au bord de la mer" },
        { q: "Que dessine Chloé ?", opts: ["Un bateau", "Un timbre", "Une maison"], bonne: "Un bateau" },
      ],
    },
  ],
  ce2: [
    {
      titre: "La Cabane dans l'Arbre",
      emoji: "🌳",
      texte: "Léo a construit une cabane. Elle est dans un grand chêne. Ses copains viennent y jouer après l'école. Ils jouent à des jeux de détectives.",
      questions: [
        { q: "Qui a construit la cabane ?", opts: ["Léo", "Un copain", "Papa"], bonne: "Léo" },
        { q: "Où est la cabane ?", opts: ["Dans un chêne", "En bas de l'arbre", "Sur le toit"], bonne: "Dans un chêne" },
        { q: "Que font les copains dans la cabane ?", opts: ["Ils jouent", "Ils dorment", "Ils mangent du gâteau"], bonne: "Ils jouent" },
      ],
    },
    {
      titre: "Le Gâteau d'Anniversaire",
      emoji: "🎂",
      texte: "Marine a 8 ans aujourd'hui. Maman a préparé un gâteau au chocolat. Papa a acheté des ballons rouges et bleus. Tous les copains de Marine viennent fêter son anniversaire.",
      questions: [
        { q: "Qui fête son anniversaire ?", opts: ["Marine", "Maman", "Papa"], bonne: "Marine" },
        { q: "Quel âge a Marine ?", opts: ["7 ans", "8 ans", "9 ans"], bonne: "8 ans" },
        { q: "Quelle couleur ont les ballons ?", opts: ["Rouges et bleus", "Juste rouges", "Jaunes et verts"], bonne: "Rouges et bleus" },
      ],
    },
    {
      titre: "Le Chat Noir",
      emoji: "🐱",
      texte: "Il y a un chat noir qui vit près de l'école. Il s'appelle Minou. Les enfants lui donnent à manger. Le chat aime jouer avec une balle rouge.",
      questions: [
        { q: "Quel est le nom du chat ?", opts: ["Minou", "Félix", "Tom"], bonne: "Minou" },
        { q: "De quelle couleur est le chat ?", opts: ["Noir", "Gris", "Blanc"], bonne: "Noir" },
        { q: "Avec quoi le chat aime-t-il jouer ?", opts: ["Une balle rouge", "Une corde", "Une souris"], bonne: "Une balle rouge" },
      ],
    },
    {
      titre: "Le potager de l'école",
      emoji: "🌱",
      texte: "Au printemps, les élèves de CE2 ont planté des radis derrière l'école. Chaque jour, deux enfants arrosaient la terre. Au bout de quatre semaines, ils ont récolté leurs radis. Certains étaient minuscules, d'autres énormes. À midi, toute la classe les a goûtés avec du beurre.",
      questions: [
        { q: "Qu'ont planté les élèves ?", opts: ["Des radis", "Des tomates", "Des fleurs"], bonne: "Des radis" },
        { q: "Combien de temps ont-ils attendu ?", opts: ["Quatre semaines", "Deux jours", "Une année"], bonne: "Quatre semaines" },
        { q: "Comment ont-ils mangé les radis ?", opts: ["Avec du beurre", "En soupe", "Avec du sucre"], bonne: "Avec du beurre" },
      ],
    },
    {
      titre: "Le gardien du phare",
      emoji: "🗼",
      texte: "Autrefois, un gardien vivait dans chaque phare. Le soir, il montait un long escalier pour allumer la grande lampe. Sa lumière guidait les bateaux et leur évitait les rochers. Aujourd'hui, la plupart des phares s'allument tout seuls.",
      questions: [
        { q: "À quoi sert la lumière du phare ?", opts: ["À guider les bateaux", "À attirer les poissons", "À chauffer la mer"], bonne: "À guider les bateaux" },
        { q: "Que faisait le gardien le soir ?", opts: ["Il allumait la lampe", "Il fermait la plage", "Il conduisait un bateau"], bonne: "Il allumait la lampe" },
        { q: "Qu'est-ce qui a changé aujourd'hui ?", opts: ["Les phares s'allument presque tous seuls", "Il n'y a plus de bateaux", "Les gardiens sont plus nombreux"], bonne: "Les phares s'allument presque tous seuls" },
      ],
    },
    {
      titre: "La clé mystérieuse",
      emoji: "🗝️",
      texte: "En rangeant le grenier, Manon trouve une vieille clé rouillée. Elle l'essaie sur toutes les portes, mais aucune ne s'ouvre. Déçue, elle s'assoit sur un coffre. Soudain, elle sent une petite serrure sous sa main. La clé tourne ! Dans le coffre, il y a le journal de son arrière-grand-père.",
      questions: [
        { q: "Où Manon trouve-t-elle la clé ?", opts: ["Dans le grenier", "Dans le jardin", "Dans la cave"], bonne: "Dans le grenier" },
        { q: "Pourquoi Manon est-elle déçue ?", opts: ["La clé n'ouvre aucune porte", "Elle a perdu la clé", "Le coffre est vide"], bonne: "La clé n'ouvre aucune porte" },
        { q: "Que trouve-t-elle dans le coffre ?", opts: ["Un journal", "Un trésor d'or", "Une autre clé"], bonne: "Un journal" },
      ],
    },
    {
      titre: "Les abeilles au travail",
      emoji: "🐝",
      texte: "Dans une ruche, chaque abeille a un travail. Les plus jeunes nettoient les cellules. D'autres nourrissent les larves. Les plus âgées sortent chercher le nectar des fleurs. Quand une abeille trouve de belles fleurs, elle danse pour montrer le chemin aux autres.",
      questions: [
        { q: "Que font les plus jeunes abeilles ?", opts: ["Elles nettoient", "Elles sortent chercher le nectar", "Elles dorment"], bonne: "Elles nettoient" },
        { q: "Pourquoi une abeille danse-t-elle ?", opts: ["Pour montrer le chemin des fleurs", "Pour se réchauffer", "Pour faire peur"], bonne: "Pour montrer le chemin des fleurs" },
        { q: "Qui va chercher le nectar ?", opts: ["Les plus âgées", "Les larves", "Les plus jeunes"], bonne: "Les plus âgées" },
      ],
    },
    {
      titre: "Un voyage en train",
      emoji: "🚆",
      texte: "Samir prend le train pour la première fois sans ses parents. Son oncle l'attend à l'arrivée. Samir serre son billet dans sa main et compte les gares. À la troisième, il reconnaît le chapeau vert de son oncle sur le quai. Il sourit : il a réussi !",
      questions: [
        { q: "Avec qui Samir voyage-t-il d'habitude ?", opts: ["Avec ses parents", "Avec sa classe", "Avec son chien"], bonne: "Avec ses parents" },
        { q: "Comment Samir reconnaît-il son oncle ?", opts: ["À son chapeau vert", "À sa voix", "À sa valise"], bonne: "À son chapeau vert" },
        { q: "Que ressent Samir à la fin ?", opts: ["De la fierté", "De la colère", "De la tristesse"], bonne: "De la fierté" },
      ],
    },
    {
      titre: "Le castor bâtisseur",
      emoji: "🦫",
      texte: "Le castor est un grand bâtisseur. Avec ses dents très solides, il coupe des arbres. Il s'en sert pour construire un barrage sur la rivière. L'eau devient alors plus profonde, et l'entrée de sa hutte reste cachée sous l'eau. Ses ennemis ne peuvent pas y entrer.",
      questions: [
        { q: "Avec quoi le castor coupe-t-il les arbres ?", opts: ["Avec ses dents", "Avec sa queue", "Avec ses griffes"], bonne: "Avec ses dents" },
        { q: "Que construit-il sur la rivière ?", opts: ["Un barrage", "Un pont", "Un bateau"], bonne: "Un barrage" },
        { q: "Pourquoi l'entrée est-elle sous l'eau ?", opts: ["Pour se protéger des ennemis", "Pour attraper des poissons", "Pour boire plus vite"], bonne: "Pour se protéger des ennemis" },
      ],
    },
    {
      titre: "Le concours de crêpes",
      emoji: "🥞",
      texte: "Pour la fête du village, Rose participe au concours de crêpes. Elle fait sauter la première : elle retombe sur la tête de son chien ! Tout le monde rit. La deuxième se plie en deux. La troisième retombe bien à plat dans la poêle. Rose gagne le prix de la crêpe la plus drôle.",
      questions: [
        { q: "Où retombe la première crêpe ?", opts: ["Sur la tête du chien", "Dans la poêle", "Sur le sol"], bonne: "Sur la tête du chien" },
        { q: "Quelle crêpe est réussie ?", opts: ["La troisième", "La première", "La deuxième"], bonne: "La troisième" },
        { q: "Quel prix gagne Rose ?", opts: ["Le prix de la crêpe la plus drôle", "Le prix de la plus grande crêpe", "Aucun prix"], bonne: "Le prix de la crêpe la plus drôle" },
      ],
    },
    {
      titre: "La marée",
      emoji: "🌊",
      texte: "Au bord de l'océan, la mer monte puis descend chaque jour : c'est la marée. À marée basse, on peut marcher sur le sable et voir des crabes dans les flaques. Mais attention ! Quand l'eau remonte, il faut vite revenir vers la plage.",
      questions: [
        { q: "Qu'est-ce que la marée ?", opts: ["La mer qui monte et descend", "Une grosse tempête", "Un poisson"], bonne: "La mer qui monte et descend" },
        { q: "Quand peut-on voir les crabes ?", opts: ["À marée basse", "À marée haute", "Seulement la nuit"], bonne: "À marée basse" },
        { q: "Que faire quand l'eau remonte ?", opts: ["Revenir vers la plage", "Aller plus loin", "S'asseoir sur le sable"], bonne: "Revenir vers la plage" },
      ],
    },
  ],
  cm1: [
    {
      titre: "Marine a Peur des Abeilles",
      emoji: "🐝",
      texte: "Marine a peur des abeilles. Elle n'aime pas aller au jardin. Sa maman a acheté des fleurs. Elle les a mises près de la maison. Maintenant, Marine ne peut pas jouer dehors.",
      questions: [
        { q: "Qui a peur des abeilles ?", opts: ["Marine", "Maman", "Papa"], bonne: "Marine" },
        { q: "Pourquoi Marine ne peut-elle pas jouer dehors ?", opts: ["Elle a peur des abeilles et il y a des fleurs", "Elle est malade", "Elle n'aime pas dehors"], bonne: "Elle a peur des abeilles et il y a des fleurs" },
        { q: "Qu'aurait pu faire maman pour aider Marine ?", opts: ["Mettre les fleurs ailleurs", "Ignorer sa peur", "Lui acheter plus de fleurs"], bonne: "Mettre les fleurs ailleurs" },
      ],
    },
    {
      titre: "L'Accident du Vélo",
      emoji: "🚴",
      texte: "Thomas était pressé d'aller à l'école. Il a pédalé très vite. Il n'a pas regardé la route. Un caillou sur la route a fait tomber son vélo. Thomas s'est fait mal au bras. Il est allé à l'hôpital.",
      questions: [
        { q: "Qui a eu un accident ?", opts: ["Thomas", "L'école", "Un caillou"], bonne: "Thomas" },
        { q: "Pourquoi Thomas est-il tombé ?", opts: ["Il était pressé et n'a pas vu le caillou", "Il était malade", "La route était mouillée"], bonne: "Il était pressé et n'a pas vu le caillou" },
        { q: "Quelle leçon Thomas devrait apprendre ?", opts: ["Regarder la route en pédalant", "Ne jamais aller à l'école", "Aller plus vite"], bonne: "Regarder la route en pédalant" },
      ],
    },
    {
      titre: "Le facteur à cheval",
      emoji: "📮",
      texte: "Avant les voitures et les trains, le courrier voyageait à cheval. Les cavaliers s'arrêtaient dans des relais, où ils changeaient de monture. Un cheval fatigué se reposait pendant qu'un autre, bien frais, repartait au galop. Grâce à ce système, une lettre pouvait traverser la France en quelques jours. Sans les relais, le même trajet aurait pris beaucoup plus de temps.",
      questions: [
        { q: "Pourquoi les cavaliers s'arrêtaient-ils dans les relais ?", opts: ["Pour changer de cheval", "Pour lire les lettres", "Pour dormir toute la semaine"], bonne: "Pour changer de cheval" },
        { q: "Qu'est-ce qu'une « monture » dans ce texte ?", opts: ["Un cheval", "Une paire de lunettes", "Une lettre"], bonne: "Un cheval" },
        { q: "À quoi servait ce système ?", opts: ["À livrer le courrier plus vite", "À vendre des chevaux", "À construire des routes"], bonne: "À livrer le courrier plus vite" },
      ],
    },
    {
      titre: "La panne de courant",
      emoji: "🕯️",
      texte: "Ce soir-là, toutes les lumières s'éteignirent d'un coup. Plus de télévision, plus de tablette. Farid soupira, persuadé que la soirée était gâchée. Alors sa grand-mère alluma une bougie et raconta comment, petite, elle avait traversé une rivière sur le dos d'un âne. Quand le courant revint, personne ne se leva pour rallumer la télévision.",
      questions: [
        { q: "Que pense Farid au début de la panne ?", opts: ["Que la soirée est gâchée", "Que c'est très drôle", "Qu'il va dormir"], bonne: "Que la soirée est gâchée" },
        { q: "Que fait la grand-mère ?", opts: ["Elle raconte un souvenir", "Elle répare la lumière", "Elle lit un journal"], bonne: "Elle raconte un souvenir" },
        { q: "Pourquoi personne ne rallume-t-il la télévision ?", opts: ["L'histoire est plus intéressante", "La télévision est cassée", "Tout le monde dort"], bonne: "L'histoire est plus intéressante" },
      ],
    },
    {
      titre: "Le caméléon",
      emoji: "🦎",
      texte: "On croit souvent que le caméléon change de couleur pour se cacher. En réalité, il le fait surtout pour communiquer. Ses couleurs vives peuvent dire à un rival : « Va-t'en ! » Il devient aussi plus sombre quand il a froid, car une peau foncée retient mieux la chaleur du soleil. Ses yeux, eux, bougent séparément l'un de l'autre.",
      questions: [
        { q: "Pourquoi le caméléon change-t-il surtout de couleur ?", opts: ["Pour communiquer", "Pour se cacher", "Pour dormir"], bonne: "Pour communiquer" },
        { q: "Pourquoi devient-il sombre quand il a froid ?", opts: ["Pour mieux retenir la chaleur", "Pour faire peur", "Pour ne pas être vu la nuit"], bonne: "Pour mieux retenir la chaleur" },
        { q: "Qu'ont ses yeux de particulier ?", opts: ["Ils bougent séparément", "Ils changent de forme", "Ils brillent la nuit"], bonne: "Ils bougent séparément" },
      ],
    },
    {
      titre: "Le match décisif",
      emoji: "⚽",
      texte: "Il restait une minute à jouer. Awa avait le ballon, seule devant le but. Elle pouvait tirer, mais un défenseur arrivait sur elle. À sa gauche, Louise n'était surveillée par personne. Awa hésita une seconde, puis fit la passe. But ! Toute l'équipe courut vers Louise, qui montra Awa du doigt en criant : « C'est grâce à elle ! »",
      questions: [
        { q: "Qui marque le but ?", opts: ["Louise", "Awa", "Le défenseur"], bonne: "Louise" },
        { q: "Pourquoi Awa fait-elle la passe ?", opts: ["Louise est mieux placée", "Elle a mal au pied", "L'arbitre le demande"], bonne: "Louise est mieux placée" },
        { q: "Que veut dire Louise en montrant Awa ?", opts: ["Que la passe a tout changé", "Qu'Awa a triché", "Qu'elle est fâchée"], bonne: "Que la passe a tout changé" },
      ],
    },
    {
      titre: "Le papier recyclé",
      emoji: "♻️",
      texte: "Un vieux journal peut commencer une nouvelle vie. À l'usine, on mélange les vieux papiers avec de l'eau pour obtenir une pâte. On retire l'encre, les agrafes et la colle. La pâte est ensuite étalée, pressée et séchée. Elle devient alors une grande feuille neuve. Les fibres s'abîment peu à peu : on peut recycler le papier plusieurs fois, mais pas sans fin.",
      questions: [
        { q: "Avec quoi mélange-t-on les vieux papiers ?", opts: ["Avec de l'eau", "Avec du sable", "Avec de l'encre"], bonne: "Avec de l'eau" },
        { q: "Que retire-t-on de la pâte ?", opts: ["L'encre, les agrafes et la colle", "Toute l'eau dès le début", "Les fibres"], bonne: "L'encre, les agrafes et la colle" },
        { q: "Pourquoi ne peut-on pas recycler le papier sans fin ?", opts: ["Ses fibres s'abîment", "Il devient trop lourd", "L'usine ferme"], bonne: "Ses fibres s'abîment" },
      ],
    },
    {
      titre: "Le voisin grognon",
      emoji: "🏚️",
      texte: "Tous les enfants évitaient monsieur Gruber. Il criait dès qu'un ballon tombait dans son jardin. Un jour d'hiver, Malik remarqua que son chemin n'était pas déneigé. Il prit une pelle et le dégagea sans rien dire. Le lendemain, devant la porte de Malik, il y avait trois ballons regonflés et un petit mot : « Merci. »",
      questions: [
        { q: "Pourquoi les enfants évitent-ils monsieur Gruber ?", opts: ["Il crie souvent", "Il habite trop loin", "Il a un chien méchant"], bonne: "Il crie souvent" },
        { q: "Que fait Malik pour lui ?", opts: ["Il dégage la neige", "Il lui offre un ballon", "Il lui écrit un mot"], bonne: "Il dégage la neige" },
        { q: "Qui a déposé les ballons ?", opts: ["Monsieur Gruber", "Malik", "Le facteur"], bonne: "Monsieur Gruber" },
      ],
    },
    {
      titre: "La Grande Muraille",
      emoji: "🧱",
      texte: "La Grande Muraille de Chine s'étend sur des milliers de kilomètres. Elle n'a pas été construite en une seule fois : plusieurs empereurs y ont travaillé, pendant des siècles. Elle devait protéger le pays contre les attaques venues du nord. Des soldats surveillaient depuis des tours et donnaient l'alerte avec de la fumée le jour, et du feu la nuit.",
      questions: [
        { q: "À quoi servait la muraille ?", opts: ["À protéger le pays", "À arrêter les rivières", "À relier deux villes"], bonne: "À protéger le pays" },
        { q: "Comment les soldats donnaient-ils l'alerte la nuit ?", opts: ["Avec du feu", "Avec de la fumée", "Avec des cloches"], bonne: "Avec du feu" },
        { q: "Combien de temps a duré sa construction ?", opts: ["Des siècles", "Quelques mois", "Dix ans"], bonne: "Des siècles" },
      ],
    },
    {
      titre: "L'exposé de Clara",
      emoji: "🎤",
      texte: "Clara devait présenter un exposé sur les volcans. La veille, elle répéta devant son miroir. Le matin, ses mains tremblaient et sa voix était toute petite. Puis un élève demanda : « Est-ce que la lave est plus chaude qu'un four ? » Clara connaissait la réponse par cœur. Elle releva la tête et ne regarda plus sa feuille une seule fois.",
      questions: [
        { q: "Que ressent Clara au début de l'exposé ?", opts: ["Du trac", "De la colère", "De l'ennui"], bonne: "Du trac" },
        { q: "Qu'est-ce qui l'aide à prendre confiance ?", opts: ["Une question qu'elle connaît bien", "Son miroir", "Un cadeau"], bonne: "Une question qu'elle connaît bien" },
        { q: "Comment voit-on qu'elle n'a plus peur ?", opts: ["Elle ne regarde plus sa feuille", "Elle sort de la classe", "Elle parle tout bas"], bonne: "Elle ne regarde plus sa feuille" },
      ],
    },
  ],
  cm2: [
    {
      titre: "L'Ami Oublié",
      emoji: "😢",
      texte: "Julien et Marc sont meilleurs amis depuis 3 ans. Ils font tout ensemble. Un jour, Julien organise sa fête d'anniversaire. Il oublie d'inviter Marc. Marc l'apprend par quelqu'un d'autre. Il ne parle plus à Julien.",
      questions: [
        { q: "Qui a oublié d'inviter Marc ?", opts: ["Julien", "Un copain", "Les parents"], bonne: "Julien" },
        { q: "Comment se sent probablement Marc ?", opts: ["Triste et blessé", "Heureux", "Indifférent"], bonne: "Triste et blessé" },
        { q: "Julien a-t-il bien agi ?", opts: ["Non, il a oublié son meilleur ami", "Oui, c'est normal", "Ce n'est pas grave"], bonne: "Non, il a oublié son meilleur ami" },
        { q: "Que devrait faire Julien pour arranger les choses ?", opts: ["S'excuser sincèrement à Marc", "Continuer comme si de rien n'était", "Inviter Marc la prochaine fois"], bonne: "S'excuser sincèrement à Marc" },
      ],
    },
    {
      titre: "Le Secret",
      emoji: "🤫",
      texte: "Lisa a entendu un secret sur sa meilleure amie Célia. Elle a promis de ne pas le répéter. Mais elle brûle de le dire à Célia. Elle pense que c'est important que Célia sache. Finalement, Lisa décide de ne rien dire.",
      questions: [
        { q: "Pourquoi est-ce difficile pour Lisa ?", opts: ["Elle veut protéger son amie ET respecter la confiance", "Elle est méchante", "Elle n'aime pas Célia"], bonne: "Elle veut protéger son amie ET respecter la confiance" },
        { q: "Que décide Lisa à la fin ?", opts: ["Elle ne dit rien", "Elle raconte tout", "Elle écrit une lettre"], bonne: "Elle ne dit rien" },
      ],
    },
    {
      titre: "Le premier jour de Yuna",
      emoji: "🎒",
      texte: "Yuna arrivait de Corée et ne parlait que quelques mots de français. À la récréation, elle resta près du mur, les yeux sur ses chaussures. Personne ne se moquait d'elle, mais personne n'osait l'approcher non plus. Alors Eliott sortit une craie et dessina une marelle. Sans un mot, il lui tendit un caillou. Yuna releva la tête. Dans son pays aussi, on jouait à ce jeu. Dix minutes plus tard, ils étaient huit à sauter.",
      questions: [
        { q: "Pourquoi Yuna reste-t-elle à l'écart ?", opts: ["Elle parle peu français et se sent seule", "Elle est punie", "Elle n'aime pas la récréation"], bonne: "Elle parle peu français et se sent seule" },
        { q: "Pourquoi le geste d'Eliott est-il efficace ?", opts: ["Un jeu se comprend sans parler", "Il parle coréen", "Il donne un ordre"], bonne: "Un jeu se comprend sans parler" },
        { q: "Que montre la dernière phrase ?", opts: ["Yuna n'est plus seule", "La récréation est finie", "Le jeu est trop difficile"], bonne: "Yuna n'est plus seule" },
      ],
    },
    {
      titre: "L'imprimerie",
      emoji: "📜",
      texte: "Au Moyen Âge, on recopiait les livres à la main. Il fallait des mois pour en produire un seul : ils étaient donc rares et très chers. Vers 1450, Gutenberg mit au point en Europe une presse utilisant de petites lettres en métal que l'on pouvait déplacer et réutiliser. On pouvait dès lors imprimer des centaines de pages identiques. Les livres devinrent moins coûteux, et les idées circulèrent bien plus vite.",
      questions: [
        { q: "Pourquoi les livres étaient-ils chers au Moyen Âge ?", opts: ["Ils étaient longs à recopier", "Le métal coûtait cher", "Ils étaient décorés d'or"], bonne: "Ils étaient longs à recopier" },
        { q: "Quel était l'avantage des lettres en métal ?", opts: ["On pouvait les réutiliser", "Elles étaient plus jolies", "Elles étaient invisibles"], bonne: "On pouvait les réutiliser" },
        { q: "Quelle conséquence l'imprimerie a-t-elle eue ?", opts: ["Les idées ont circulé plus vite", "Les livres sont devenus plus rares", "On a arrêté d'écrire"], bonne: "Les idées ont circulé plus vite" },
      ],
    },
    {
      titre: "La montre du grand-père",
      emoji: "⌚",
      texte: "La montre ne marchait plus depuis longtemps. Pourtant, Paul la portait chaque jour. À l'école, un camarade ricana : « Elle est toujours arrêtée sur trois heures dix ! » Paul haussa les épaules. Il ne lui expliqua pas que son grand-père la remontait chaque matin en sifflant, ni que le bracelet sentait encore un peu son atelier. Pour savoir l'heure, il y avait l'horloge de la classe.",
      questions: [
        { q: "Pourquoi Paul porte-t-il cette montre ?", opts: ["Elle lui rappelle son grand-père", "Elle donne l'heure exacte", "Elle vaut très cher"], bonne: "Elle lui rappelle son grand-père" },
        { q: "Que veut dire le camarade en ricanant ?", opts: ["Une montre arrêtée est inutile", "La montre est très belle", "Il voudrait la même"], bonne: "Une montre arrêtée est inutile" },
        { q: "Que nous apprend la dernière phrase ?", opts: ["La montre ne lui sert pas à lire l'heure", "L'horloge est en panne", "Paul est en retard"], bonne: "La montre ne lui sert pas à lire l'heure" },
      ],
    },
    {
      titre: "Les récifs de corail",
      emoji: "🪸",
      texte: "Vus de loin, les coraux ressemblent à des plantes ou à des rochers. Ce sont pourtant des animaux minuscules, qui vivent en colonies et fabriquent un squelette de calcaire. Les récifs couvrent une toute petite partie des océans, mais ils abritent environ un quart des espèces marines. Quand l'eau devient trop chaude, les coraux blanchissent et peuvent mourir. Tout un monde disparaît alors avec eux.",
      questions: [
        { q: "Que sont les coraux ?", opts: ["Des animaux", "Des plantes", "Des rochers"], bonne: "Des animaux" },
        { q: "Pourquoi les récifs sont-ils importants ?", opts: ["Ils abritent beaucoup d'espèces", "Ils couvrent tout l'océan", "Ils refroidissent l'eau"], bonne: "Ils abritent beaucoup d'espèces" },
        { q: "Qu'est-ce qui menace les coraux ?", opts: ["Une eau trop chaude", "Les marées", "Une eau trop salée"], bonne: "Une eau trop chaude" },
      ],
    },
    {
      titre: "Le vote de la classe",
      emoji: "🗳️",
      texte: "La classe devait choisir sa sortie : le musée ou l'accrobranche. Avant le vote, Jade distribua des bonbons à ceux qui promettaient de choisir l'accrobranche. Son projet l'emporta de deux voix. Mais le soir, Jade se sentit mal à l'aise. Le lendemain, elle raconta tout et demanda qu'on recommence, sans bonbons cette fois. Le musée gagna. Étrangement, elle rentra chez elle plus légère.",
      questions: [
        { q: "Pourquoi le premier vote n'était-il pas juste ?", opts: ["Jade avait acheté des voix", "Le maître avait triché", "Tout le monde était absent"], bonne: "Jade avait acheté des voix" },
        { q: "Pourquoi Jade demande-t-elle un nouveau vote ?", opts: ["Elle regrette ce qu'elle a fait", "Elle préfère le musée", "Elle n'a plus de bonbons"], bonne: "Elle regrette ce qu'elle a fait" },
        { q: "Que veut dire « elle rentra plus légère » ?", opts: ["Elle se sent soulagée", "Elle a oublié son sac", "Il fait beau dehors"], bonne: "Elle se sent soulagée" },
      ],
    },
    {
      titre: "Pourquoi dort-on ?",
      emoji: "😴",
      texte: "Dormir n'est pas du temps perdu. Pendant le sommeil, le cerveau trie les informations de la journée : il renforce ce qui est utile et oublie le reste. C'est pourquoi une leçon relue le soir est souvent mieux retenue le lendemain. Le corps, lui, fabrique l'hormone qui fait grandir. À dix ans, on a besoin d'environ neuf à onze heures de sommeil. Les écrans, tard le soir, retardent l'endormissement.",
      questions: [
        { q: "Que fait le cerveau pendant le sommeil ?", opts: ["Il trie les informations", "Il s'arrête complètement", "Il oublie tout"], bonne: "Il trie les informations" },
        { q: "Quel conseil peut-on tirer du texte ?", opts: ["Éviter les écrans tard le soir", "Dormir cinq heures", "Apprendre ses leçons la nuit"], bonne: "Éviter les écrans tard le soir" },
        { q: "Pourquoi le sommeil est-il important pour un enfant ?", opts: ["Il aide à grandir et à apprendre", "Il remplace les repas", "Il fait passer le temps"], bonne: "Il aide à grandir et à apprendre" },
      ],
    },
    {
      titre: "Le loup et la rumeur",
      emoji: "🐺",
      texte: "Un berger jura avoir vu un loup « gros comme un chien ». Au village, la boulangère parla d'un loup « gros comme un veau ». Le soir, à l'auberge, il était devenu « gros comme un cheval » et il y en avait trois. On prit les fourches, on alluma les torches. Au bord du bois, on trouva un vieux chien gris, maigre et tremblant, qui remuait la queue.",
      questions: [
        { q: "Comment la rumeur change-t-elle ?", opts: ["Le loup devient de plus en plus gros", "Le loup devient de plus en plus gentil", "Elle reste la même"], bonne: "Le loup devient de plus en plus gros" },
        { q: "Que trouve-t-on à la fin ?", opts: ["Un vieux chien", "Trois loups", "Un cheval"], bonne: "Un vieux chien" },
        { q: "Quelle leçon peut-on tirer de cette histoire ?", opts: ["Il faut vérifier avant de croire", "Les loups sont dangereux", "Il ne faut jamais sortir"], bonne: "Il faut vérifier avant de croire" },
      ],
    },
    {
      titre: "La conquête de la Lune",
      emoji: "🚀",
      texte: "En juillet 1969, l'Américain Neil Armstrong posa le pied sur la Lune. Des centaines de millions de personnes suivirent l'événement à la télévision. Le voyage avait duré environ quatre jours. Sur la Lune, il n'y a ni vent ni pluie : les traces de pas laissées par les astronautes sont donc sans doute encore là aujourd'hui. Douze hommes seulement y ont marché entre 1969 et 1972.",
      questions: [
        { q: "Pourquoi les traces de pas sont-elles sans doute encore visibles ?", opts: ["Il n'y a ni vent ni pluie", "Elles sont protégées par un mur", "Le sol est en métal"], bonne: "Il n'y a ni vent ni pluie" },
        { q: "Combien d'hommes ont marché sur la Lune entre 1969 et 1972 ?", opts: ["Douze", "Un seul", "Une centaine"], bonne: "Douze" },
        { q: "Combien de temps a duré le voyage ?", opts: ["Environ quatre jours", "Une journée", "Un mois"], bonne: "Environ quatre jours" },
      ],
    },
  ],
};
