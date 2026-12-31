import { elTitre, elQuestion, estCE1, estCE2, estCM1, estCM2, getDifficulte, melanger } from "./app-state.js";
import { proposerMots, tirer } from "./games-outils.js";

// Portugais du Portugal (cão, comboio), pas du Brésil : le jeu affiche 🇵🇹.
const COLONNES = { en: 1, de: 2, es: 3, it: 4, pt: 5 };

const IMAGES = {
  cp: [
    ["🐱", "cat", "Katze", "gato", "gatto", "gato"],
    ["🐶", "dog", "Hund", "perro", "cane", "cão"],
    ["🏠", "house", "Haus", "casa", "casa", "casa"],
    ["🌳", "tree", "Baum", "árbol", "albero", "árvore"],
    ["⭐", "star", "Stern", "estrella", "stella", "estrela"],
    ["🌙", "moon", "Mond", "luna", "luna", "lua"],
    ["🍎", "apple", "Apfel", "manzana", "mela", "maçã"],
    ["🎈", "balloon", "Luftballon", "globo", "palloncino", "balão"],
    ["📖", "book", "Buch", "libro", "libro", "livro"],
    ["🚗", "car", "Auto", "coche", "macchina", "carro"],
    ["🌸", "flower", "Blume", "flor", "fiore", "flor"],
    ["🐟", "fish", "Fisch", "pez", "pesce", "peixe"],
    ["☀️", "sun", "Sonne", "sol", "sole", "sol"],
    ["🍰", "cake", "Kuchen", "pastel", "torta", "bolo"],
    ["🐸", "frog", "Frosch", "rana", "rana", "rã"],
  ],
  ce1: [
    ["🦋", "butterfly", "Schmetterling", "mariposa", "farfalla", "borboleta"],
    ["🐘", "elephant", "Elefant", "elefante", "elefante", "elefante"],
    ["🚀", "rocket", "Rakete", "cohete", "razzo", "foguete"],
    ["🌋", "volcano", "Vulkan", "volcán", "vulcano", "vulcão"],
    ["🦊", "fox", "Fuchs", "zorro", "volpe", "raposa"],
    ["🌵", "cactus", "Kaktus", "cactus", "cactus", "cato"],
    ["🦜", "parrot", "Papagei", "loro", "pappagallo", "papagaio"],
    ["🍞", "bread", "Brot", "pan", "pane", "pão"],
    ["🌈", "rainbow", "Regenbogen", "arcoíris", "arcobaleno", "arco-íris"],
    ["🎸", "guitar", "Gitarre", "guitarra", "chitarra", "guitarra"],
    ["🐙", "octopus", "Krake", "pulpo", "polpo", "polvo"],
    ["🦒", "giraffe", "Giraffe", "jirafa", "giraffa", "girafa"],
    ["👁️", "eye", "Auge", "ojo", "occhio", "olho"],
    ["👂", "ear", "Ohr", "oreja", "orecchio", "orelha"],
    ["✏️", "pencil", "Bleistift", "lápiz", "matita", "lápis"],
    ["🎒", "backpack", "Rucksack", "mochila", "zaino", "mochila"],
  ],
  ce2: [
    ["🏔️", "mountain", "Berg", "montaña", "montagna", "montanha"],
    ["✈️", "plane", "Flugzeug", "avión", "aereo", "avião"],
    ["🚂", "train", "Zug", "tren", "treno", "comboio"],
    ["🔬", "microscope", "Mikroskop", "microscopio", "microscopio", "microscópio"],
    ["📱", "phone", "Telefon", "teléfono", "telefono", "telefone"],
    ["🕯️", "candle", "Kerze", "vela", "candela", "vela"],
    ["🔑", "key", "Schlüssel", "llave", "chiave", "chave"],
    ["☂️", "umbrella", "Regenschirm", "paraguas", "ombrello", "guarda-chuva"],
    ["🪑", "chair", "Stuhl", "silla", "sedia", "cadeira"],
    ["🧀", "cheese", "Käse", "queso", "formaggio", "queijo"],
    ["🐢", "turtle", "Schildkröte", "tortuga", "tartaruga", "tartaruga"],
    ["🚲", "bike", "Fahrrad", "bicicleta", "bicicletta", "bicicleta"],
    ["⌚", "watch", "Uhr", "reloj", "orologio", "relógio"],
    ["👞", "shoe", "Schuh", "zapato", "scarpa", "sapato"],
  ],
  cm1: [
    ["🔭", "telescope", "Teleskop", "telescopio", "telescopio", "telescópio"],
    ["🗺️", "map", "Karte", "mapa", "mappa", "mapa"],
    ["⚡", "lightning", "Blitz", "rayo", "fulmine", "relâmpago"],
    ["🧲", "magnet", "Magnet", "imán", "calamita", "íman"],
    ["🧭", "compass", "Kompass", "brújula", "bussola", "bússola"],
    ["🌉", "bridge", "Brücke", "puente", "ponte", "ponte"],
    ["🔨", "hammer", "Hammer", "martillo", "martello", "martelo"],
    ["🐝", "bee", "Biene", "abeja", "ape", "abelha"],
    ["✂️", "scissors", "Schere", "tijeras", "forbici", "tesoura"],
    ["🪜", "ladder", "Leiter", "escalera", "scala", "escada"],
    ["🎁", "gift", "Geschenk", "regalo", "regalo", "presente"],
    ["🥄", "spoon", "Löffel", "cuchara", "cucchiaio", "colher"],
    ["🏰", "castle", "Schloss", "castillo", "castello", "castelo"],
    ["🔔", "bell", "Glocke", "campana", "campana", "sino"],
  ],
  cm2: [
    ["⚖️", "scales", "Waage", "balanza", "bilancia", "balança"],
    ["🔋", "battery", "Batterie", "pila", "batteria", "pilha"],
    ["🦷", "tooth", "Zahn", "diente", "dente", "dente"],
    ["🦴", "bone", "Knochen", "hueso", "osso", "osso"],
    ["🧠", "brain", "Gehirn", "cerebro", "cervello", "cérebro"],
    ["🌾", "wheat", "Weizen", "trigo", "grano", "trigo"],
    ["👑", "crown", "Krone", "corona", "corona", "coroa"],
    ["⚓", "anchor", "Anker", "ancla", "ancora", "âncora"],
    ["🕷️", "spider", "Spinne", "araña", "ragno", "aranha"],
    ["🦉", "owl", "Eule", "búho", "gufo", "coruja"],
    ["🔒", "padlock", "Vorhängeschloss", "candado", "lucchetto", "cadeado"],
    ["🏝️", "island", "Insel", "isla", "isola", "ilha"],
    ["🪶", "feather", "Feder", "pluma", "piuma", "pena"],
    ["🧵", "thread", "Faden", "hilo", "filo", "fio"],
  ],
};

// Les mots d'un même groupe servent de fausses réponses les uns aux autres.
const TRADUCTIONS = {
  cp: [
    [
      ["rouge", "red", "rot", "rojo", "rosso", "vermelho"],
      ["bleu", "blue", "blau", "azul", "blu", "azul"],
      ["jaune", "yellow", "gelb", "amarillo", "giallo", "amarelo"],
      ["vert", "green", "grün", "verde", "verde", "verde"],
      ["noir", "black", "schwarz", "negro", "nero", "preto"],
    ],
    [
      ["un", "one", "eins", "uno", "uno", "um"],
      ["deux", "two", "zwei", "dos", "due", "dois"],
      ["trois", "three", "drei", "tres", "tre", "três"],
      ["quatre", "four", "vier", "cuatro", "quattro", "quatro"],
      ["cinq", "five", "fünf", "cinco", "cinque", "cinco"],
    ],
    [
      ["chat", "cat", "Katze", "gato", "gatto", "gato"],
      ["chien", "dog", "Hund", "perro", "cane", "cão"],
      ["maison", "house", "Haus", "casa", "casa", "casa"],
      ["livre", "book", "Buch", "libro", "libro", "livro"],
      ["ami", "friend", "Freund", "amigo", "amico", "amigo"],
      ["eau", "water", "Wasser", "agua", "acqua", "água"],
      ["soleil", "sun", "Sonne", "sol", "sole", "sol"],
      ["pomme", "apple", "Apfel", "manzana", "mela", "maçã"],
      ["voiture", "car", "Auto", "coche", "macchina", "carro"],
      ["table", "table", "Tisch", "mesa", "tavolo", "mesa"],
    ],
  ],
  ce1: [
    [
      ["manger", "to eat", "essen", "comer", "mangiare", "comer"],
      ["jouer", "to play", "spielen", "jugar", "giocare", "brincar"],
      ["dormir", "to sleep", "schlafen", "dormir", "dormire", "dormir"],
      ["courir", "to run", "laufen", "correr", "correre", "correr"],
      ["lire", "to read", "lesen", "leer", "leggere", "ler"],
      ["boire", "to drink", "trinken", "beber", "bere", "beber"],
    ],
    [
      ["grand", "big", "groß", "grande", "grande", "grande"],
      ["petit", "small", "klein", "pequeño", "piccolo", "pequeno"],
      ["chaud", "hot", "heiß", "caliente", "caldo", "quente"],
      ["froid", "cold", "kalt", "frío", "freddo", "frio"],
      ["heureux", "happy", "glücklich", "feliz", "felice", "feliz"],
      ["rapide", "fast", "schnell", "rápido", "veloce", "rápido"],
      ["beau", "beautiful", "schön", "bonito", "bello", "bonito"],
    ],
    [
      ["tête", "head", "Kopf", "cabeza", "testa", "cabeça"],
      ["main", "hand", "Hand", "mano", "mano", "mão"],
      ["pied", "foot", "Fuß", "pie", "piede", "pé"],
      ["nez", "nose", "Nase", "nariz", "naso", "nariz"],
      ["bouche", "mouth", "Mund", "boca", "bocca", "boca"],
    ],
    [
      ["école", "school", "Schule", "escuela", "scuola", "escola"],
      ["famille", "family", "Familie", "familia", "famiglia", "família"],
      ["fleur", "flower", "Blume", "flor", "fiore", "flor"],
      ["mer", "sea", "Meer", "mar", "mare", "mar"],
      ["crayon", "pencil", "Bleistift", "lápiz", "matita", "lápis"],
    ],
  ],
  ce2: [
    [
      ["nager", "to swim", "schwimmen", "nadar", "nuotare", "nadar"],
      ["chanter", "to sing", "singen", "cantar", "cantare", "cantar"],
      ["écrire", "to write", "schreiben", "escribir", "scrivere", "escrever"],
      ["danser", "to dance", "tanzen", "bailar", "ballare", "dançar"],
      ["dessiner", "to draw", "zeichnen", "dibujar", "disegnare", "desenhar"],
    ],
    [
      ["facile", "easy", "einfach", "fácil", "facile", "fácil"],
      ["difficile", "difficult", "schwierig", "difícil", "difficile", "difícil"],
      ["important", "important", "wichtig", "importante", "importante", "importante"],
      ["triste", "sad", "traurig", "triste", "triste", "triste"],
      ["nouveau", "new", "neu", "nuevo", "nuovo", "novo"],
    ],
    [
      ["montagne", "mountain", "Berg", "montaña", "montagna", "montanha"],
      ["forêt", "forest", "Wald", "bosque", "foresta", "floresta"],
      ["rivière", "river", "Fluss", "río", "fiume", "rio"],
      ["île", "island", "Insel", "isla", "isola", "ilha"],
      ["pluie", "rain", "Regen", "lluvia", "pioggia", "chuva"],
      ["neige", "snow", "Schnee", "nieve", "neve", "neve"],
    ],
    [
      ["histoire", "history", "Geschichte", "historia", "storia", "história"],
      ["géographie", "geography", "Geografie", "geografía", "geografia", "geografia"],
      ["musique", "music", "Musik", "música", "musica", "música"],
      ["mathématiques", "maths", "Mathematik", "matemáticas", "matematica", "matemática"],
      ["sciences", "science", "Naturwissenschaften", "ciencias", "scienze", "ciências"],
    ],
  ],
  cm1: [
    [
      ["hier", "yesterday", "gestern", "ayer", "ieri", "ontem"],
      ["aujourd'hui", "today", "heute", "hoy", "oggi", "hoje"],
      ["demain", "tomorrow", "morgen", "mañana", "domani", "amanhã"],
      ["toujours", "always", "immer", "siempre", "sempre", "sempre"],
      ["jamais", "never", "nie", "nunca", "mai", "nunca"],
    ],
    [
      ["pays", "country", "Land", "país", "paese", "país"],
      ["roi", "king", "König", "rey", "re", "rei"],
      ["guerre", "war", "Krieg", "guerra", "guerra", "guerra"],
      ["paix", "peace", "Frieden", "paz", "pace", "paz"],
      ["voyage", "journey", "Reise", "viaje", "viaggio", "viagem"],
      ["découverte", "discovery", "Entdeckung", "descubrimiento", "scoperta", "descoberta"],
      ["environnement", "environment", "Umwelt", "medio ambiente", "ambiente", "ambiente"],
    ],
    [
      ["apprendre", "to learn", "lernen", "aprender", "imparare", "aprender"],
      ["comprendre", "to understand", "verstehen", "entender", "capire", "compreender"],
      ["gagner", "to win", "gewinnen", "ganar", "vincere", "ganhar"],
      ["perdre", "to lose", "verlieren", "perder", "perdere", "perder"],
      ["choisir", "to choose", "wählen", "elegir", "scegliere", "escolher"],
    ],
  ],
  cm2: [
    [
      ["loi", "law", "Gesetz", "ley", "legge", "lei"],
      ["liberté", "freedom", "Freiheit", "libertad", "libertà", "liberdade"],
      ["égalité", "equality", "Gleichheit", "igualdad", "uguaglianza", "igualdade"],
      ["gouvernement", "government", "Regierung", "gobierno", "governo", "governo"],
      ["citoyen", "citizen", "Bürger", "ciudadano", "cittadino", "cidadão"],
      ["siècle", "century", "Jahrhundert", "siglo", "secolo", "século"],
    ],
    [
      ["énergie", "energy", "Energie", "energía", "energia", "energia"],
      ["lumière", "light", "Licht", "luz", "luce", "luz"],
      ["santé", "health", "Gesundheit", "salud", "salute", "saúde"],
      ["terre", "earth", "Erde", "tierra", "terra", "terra"],
      ["air", "air", "Luft", "aire", "aria", "ar"],
    ],
    [
      ["courageux", "brave", "mutig", "valiente", "coraggioso", "corajoso"],
      ["généreux", "generous", "großzügig", "generoso", "generoso", "generoso"],
      ["dangereux", "dangerous", "gefährlich", "peligroso", "pericoloso", "perigoso"],
      ["honnête", "honest", "ehrlich", "honesto", "onesto", "honesto"],
      ["utile", "useful", "nützlich", "útil", "utile", "útil"],
    ],
    [
      ["protéger", "to protect", "schützen", "proteger", "proteggere", "proteger"],
      ["construire", "to build", "bauen", "construir", "costruire", "construir"],
      ["partager", "to share", "teilen", "compartir", "condividere", "partilhar"],
      ["oublier", "to forget", "vergessen", "olvidar", "dimenticare", "esquecer"],
      ["inventer", "to invent", "erfinden", "inventar", "inventare", "inventar"],
    ],
  ],
};

const NIVEAUX = ["cp", "ce1", "ce2", "cm1", "cm2"];

function rangNiveau() {
  if (estCM2()) return 4;
  if (estCM1()) return 3;
  if (estCE2()) return 2;
  if (estCE1()) return 1;
  return 0;
}

function poser(consigne, visuel, ligne, voisins, langue) {
  const col = COLONNES[langue];
  const fausses = melanger(voisins.filter((v) => v !== ligne)).slice(0, 3).map((v) => v[col]);
  elQuestion.innerHTML = `<p style="font-size:0.95rem;margin-bottom:0.25rem">${consigne}</p>${visuel}`;
  proposerMots(ligne[col], fausses);
}

function lancerImages(titre, consigne, langue) {
  elTitre.textContent = titre;
  const mots = IMAGES[NIVEAUX[rangNiveau()]];
  const ligne = tirer(mots);
  poser(consigne, `<span style="font-size:4.5rem;line-height:1.2;display:block">${ligne[0]}</span>`, ligne, mots, langue);
}

function lancerTraductions(titre, nomLangue, langue) {
  elTitre.textContent = titre;
  const rang = rangNiveau();
  const revision = getDifficulte() === 0 && rang > 0 && Math.random() < 0.3;
  const groupe = tirer(TRADUCTIONS[NIVEAUX[revision ? rang - 1 : rang]]);
  const ligne = tirer(groupe);
  poser(
    `Comment dit-on en ${nomLangue} ?`,
    `<p style="font-size:2.2rem;font-weight:700;color:var(--primaire);margin:0">${ligne[0]}</p>`,
    ligne, groupe, langue
  );
}

export const lancerAnglaisMots = () => lancerImages("🇬🇧 English", "What is this in English?", "en");
export const lancerAllemandMots = () => lancerImages("🇩🇪 Deutsch", "Was ist das auf Deutsch?", "de");
export const lancerEspagnolMots = () => lancerImages("🇪🇸 Español", "¿Cómo se dice en español?", "es");
export const lancerItalienMots = () => lancerImages("🇮🇹 Italiano", "Come si dice in italiano?", "it");
export const lancerPortugaisMots = () => lancerImages("🇵🇹 Português", "Como se diz em português?", "pt");
export const lancerTraduction = () => lancerTraductions("🇬🇧 Traduction", "anglais", "en");
export const lancerTraductionAllemand = () => lancerTraductions("🇩🇪 Traduction", "allemand", "de");
export const lancerTraductionEspagnol = () => lancerTraductions("🇪🇸 Traduction", "espagnol", "es");
export const lancerTraductionItalien = () => lancerTraductions("🇮🇹 Traduction", "italien", "it");
export const lancerTraductionPortugais = () => lancerTraductions("🇵🇹 Traduction", "portugais", "pt");
