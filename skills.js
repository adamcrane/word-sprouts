// Skill registry. Every skill turns its word data into the same Question shape:
// { prompt, say, choices: string[], answer: string, explain? }
// so the play screen never branches on skill type.

// Reading levels, in order. A player picks one; it decides which games they see.
export const LEVELS = [
  { id: "seed", icon: "🌰", name: "Seed", blurb: "Not reading yet. Letters, sounds, and rhymes, all read aloud." },
  { id: "sprout", icon: "🌱", name: "Sprout", blurb: "Learning to read. Sight words, vowels, and simple words." },
  { id: "sapling", icon: "🌿", name: "Sapling", blurb: "Reading words. Spelling patterns and word building." },
  { id: "tree", icon: "🌳", name: "Tree", blurb: "Reading sentences. Grammar and bigger words." },
  { id: "oak", icon: "🌲", name: "Mighty Oak", blurb: "Strong reader. Word roots, idioms, and figurative language." },
];
export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
const LEVEL_IDS = LEVELS.map((l) => l.id);

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sample = (arr, n, exclude = []) =>
  shuffle(arr.filter((x) => !exclude.includes(x))).slice(0, n);
const choicesWith = (answer, wrong) => shuffle([answer, ...wrong]);

const COMPOUNDS = [
  ["sun", "flower"], ["rain", "bow"], ["cup", "cake"], ["butter", "fly"],
  ["foot", "ball"], ["star", "fish"], ["snow", "man"], ["pan", "cake"],
  ["bed", "room"], ["pop", "corn"], ["gold", "fish"], ["back", "pack"],
  ["rain", "coat"], ["sand", "box"], ["tooth", "brush"], ["mail", "box"],
  ["door", "bell"], ["sun", "set"], ["bath", "tub"], ["cow", "boy"],
  ["air", "plane"], ["lady", "bug"], ["sea", "horse"], ["hair", "cut"],
  ["dog", "house"], ["play", "ground"], ["snow", "flake"], ["home", "work"],
  ["sail", "boat"], ["foot", "print"], ["pea", "nut"], ["rattle", "snake"],
];
// Plain words that are NOT compound words, for "which one is compound?"
const NOT_COMPOUND = [
  "apple", "happy", "yellow", "tiger", "pencil", "purple", "monkey", "little",
  "orange", "kitten", "table", "lemon", "zebra", "robot", "river", "turtle",
  "wagon", "dragon", "music", "rabbit", "puppy", "garden", "pizza", "spider",
];

const RHYMES = [
  ["cat", "hat", "bat", "mat", "sat"], ["dog", "log", "frog", "fog"],
  ["pig", "wig", "big", "dig"], ["sun", "run", "fun", "bun"],
  ["cake", "lake", "make", "bake"], ["bed", "red", "fed", "sled"],
  ["hop", "mop", "top", "stop"], ["king", "ring", "sing", "wing"],
  ["bug", "rug", "hug", "mug"], ["tree", "bee", "see", "three"],
  ["star", "car", "jar", "far"], ["night", "light", "kite", "bite"],
];

const VOWELS = {
  a: { key: "cake", long: ["cake", "rain", "play", "game", "train", "snake"], short: ["cat", "map", "hat", "bag", "fan", "hand"] },
  e: { key: "tree", long: ["tree", "feet", "leaf", "bee", "seal", "green"], short: ["bed", "red", "hen", "pet", "egg", "ten"] },
  i: { key: "kite", long: ["kite", "bike", "five", "night", "pie", "slide"], short: ["pig", "fish", "sit", "milk", "hill", "chin"] },
  o: { key: "boat", long: ["boat", "home", "rope", "snow", "nose", "goat"], short: ["dog", "top", "pot", "frog", "sock", "box"] },
  u: { key: "cube", long: ["cube", "mule", "huge", "cute", "music", "unicorn"], short: ["bug", "cup", "sun", "duck", "mud", "bus"] },
};
const SHORT_KEY = { a: "cat", e: "bed", i: "pig", o: "dog", u: "bug" };

const SYLLABLES = {
  cat: 1, dog: 1, sun: 1, frog: 1, fish: 1, tree: 1,
  apple: 2, rabbit: 2, pencil: 2, tiger: 2, happy: 2, pizza: 2, monkey: 2, window: 2,
  banana: 3, butterfly: 3, elephant: 3, computer: 3, dinosaur: 3, umbrella: 3, kangaroo: 3,
  watermelon: 4, caterpillar: 4, alligator: 4, helicopter: 4,
};

const OPPOSITES = [
  ["hot", "cold"], ["big", "small"], ["up", "down"], ["happy", "sad"],
  ["fast", "slow"], ["day", "night"], ["open", "closed"], ["wet", "dry"],
  ["full", "empty"], ["loud", "quiet"], ["hard", "soft"], ["in", "out"],
  ["top", "bottom"], ["early", "late"], ["tall", "short"], ["push", "pull"],
];

const SYNONYMS = [
  ["big", "large"], ["small", "little"], ["happy", "glad"], ["fast", "quick"],
  ["start", "begin"], ["shut", "close"], ["smart", "clever"], ["scared", "afraid"],
  ["yell", "shout"], ["jump", "leap"], ["sick", "ill"], ["end", "finish"],
  ["rock", "stone"], ["gift", "present"], ["mad", "angry"], ["look", "see"],
];

const ABC_WORDS = [
  "apple", "ant", "ball", "bear", "bus", "cat", "cup", "dog", "duck", "egg",
  "fish", "frog", "goat", "girl", "hat", "hen", "ice", "jam", "jet", "kite",
  "king", "lion", "lamp", "moon", "mop", "nest", "nut", "owl", "pig", "pen",
  "queen", "rain", "red", "sun", "sock", "top", "tree", "up", "van", "web",
  "wig", "yak", "zoo", "zip",
];

const PLURAL_ES = ["box", "fox", "bus", "dish", "brush", "lunch", "bench", "glass", "dress", "wish", "watch", "peach", "kiss", "beach"];
const PLURAL_S = ["cat", "dog", "book", "tree", "cup", "frog", "star", "hat", "bird", "pig", "apple", "pencil", "car", "shoe"];

const CONTRACTIONS = [
  ["do not", "don't"], ["can not", "can't"], ["is not", "isn't"], ["I am", "I'm"],
  ["it is", "it's"], ["you are", "you're"], ["we are", "we're"], ["they are", "they're"],
  ["she is", "she's"], ["I will", "I'll"], ["did not", "didn't"], ["was not", "wasn't"],
  ["are not", "aren't"], ["let us", "let's"], ["I have", "I've"], ["will not", "won't"],
  ["does not", "doesn't"], ["could not", "couldn't"], ["we will", "we'll"], ["have not", "haven't"],
];

const SENTENCES = [
  "The dog ran home.", "My cat is soft.", "We went to the park.", "Can you help me?",
  "I like red apples.", "The sun is hot.", "Look at that big frog!", "Sam has a blue hat.",
  "Where is my book?", "Mom made pancakes.", "The bird sang a song.", "Do you like to swim?",
  "We play in the snow.", "Wow, that is a tall tree!",
];

// Prefixes and suffixes: how each one builds a word and changes its meaning.
const AFFIXES = [
  { tag: "un-", word: (b) => "un" + b, mean: (b) => `not ${b}`, rule: 'un- means "not"', bases: ["happy", "kind", "safe", "fair", "lucky", "clear"] },
  { tag: "re-", word: (b) => "re" + b, mean: (b) => `${b} again`, rule: 're- means "again"', bases: ["do", "read", "fill", "tell", "play", "build"] },
  { tag: "dis-", word: (b) => "dis" + b, mean: (b) => `the opposite of ${b}`, rule: 'dis- means "the opposite of"', bases: ["agree", "like", "obey", "appear", "trust"] },
  { tag: "pre-", word: (b) => "pre" + b, mean: (b) => `${b} before`, rule: 'pre- means "before"', bases: ["heat", "view", "pay", "wash"] },
  { tag: "-ful", word: (b) => b + "ful", mean: (b) => `full of ${b}`, rule: '-ful means "full of"', bases: ["care", "hope", "joy", "fear", "thank"] },
  { tag: "-less", word: (b) => b + "less", mean: (b) => `without ${b}`, rule: '-less means "without"', bases: ["care", "hope", "fear", "help", "spot"] },
];

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Picture words keyed by the letter (and sound) they start with.
const FIRST_SOUNDS = {
  B: ["🐻 bear", "⚽ ball", "🍌 banana", "🐝 bee"],
  C: ["🐱 cat", "🐄 cow", "🥕 carrot", "🎂 cake"],
  D: ["🐶 dog", "🦆 duck", "🚪 door", "🍩 donut"],
  F: ["🐟 fish", "🦊 fox", "🍴 fork", "🔥 fire"],
  G: ["🐐 goat", "🎸 guitar", "🍇 grapes", "👻 ghost"],
  H: ["🎩 hat", "🐴 horse", "🏠 house", "❤️ heart"],
  J: ["🧃 juice", "🪼 jellyfish", "🫙 jar", "🤹 juggle"],
  L: ["🦁 lion", "🍋 lemon", "🍭 lollipop", "🍃 leaf"],
  M: ["🐵 monkey", "🌙 moon", "🥛 milk", "🐭 mouse"],
  N: ["👃 nose", "🪺 nest", "🥜 nut", "🌃 night"],
  P: ["🐷 pig", "🍕 pizza", "🐧 penguin", "🍐 pear"],
  R: ["🐰 rabbit", "🌈 rainbow", "🤖 robot", "💍 ring"],
  S: ["☀️ sun", "🐍 snake", "🧦 sock", "⭐ star"],
  T: ["🐯 tiger", "🌳 tree", "🐢 turtle", "🍅 tomato"],
  V: ["🎻 violin", "🌋 volcano", "🚐 van", "🏐 volleyball"],
  W: ["🪱 worm", "🍉 watermelon", "🌊 wave", "🐺 wolf"],
  Y: ["🪀 yo-yo", "🧶 yarn", "💛 yellow", "🥱 yawn"],
  Z: ["🦓 zebra", "⚡ zap", "🤐 zipper", "🏁 zoom"],
};
const wordOf = (pic) => pic.split(" ").pop();

const SIGHT_WORDS = [
  "the", "and", "a", "to", "said", "you", "he", "it", "in", "was", "for", "on", "are", "with",
  "they", "at", "be", "this", "have", "from", "one", "had", "but", "not", "what", "all", "were",
  "we", "when", "can", "there", "your", "she", "do", "how", "will", "up", "look", "see", "go",
  "come", "little", "my", "me", "here", "where", "play", "jump", "big", "run", "who", "like",
];

// [one, many, wrong guesses]
const IRREGULAR_PLURALS = [
  ["child", "children", ["childs", "childrens"]], ["mouse", "mice", ["mouses", "mices"]],
  ["man", "men", ["mans", "mens"]], ["woman", "women", ["womans", "womens"]],
  ["tooth", "teeth", ["tooths", "teeths"]], ["foot", "feet", ["foots", "feets"]],
  ["goose", "geese", ["gooses", "geeses"]], ["wolf", "wolves", ["wolfs", "wolfes"]],
  ["sheep", "sheep", ["sheeps", "sheepes"]], ["deer", "deer", ["deers", "deeres"]],
];
// [today, yesterday, wrong guesses]
const IRREGULAR_PAST = [
  ["run", "ran", ["runned", "runs"]], ["go", "went", ["goed", "goes"]], ["eat", "ate", ["eated", "eats"]],
  ["see", "saw", ["seed", "sees"]], ["swim", "swam", ["swimmed", "swims"]], ["write", "wrote", ["writed", "writes"]],
  ["take", "took", ["taked", "takes"]], ["come", "came", ["comed", "comes"]], ["give", "gave", ["gived", "gives"]],
  ["sit", "sat", ["sitted", "sits"]], ["drink", "drank", ["drinked", "drinks"]], ["fly", "flew", ["flied", "flying"]],
  ["catch", "caught", ["catched", "catches"]], ["think", "thought", ["thinked", "thinks"]], ["buy", "bought", ["buyed", "buys"]],
];

// [sentence with ___, answer, wrong]
const HOMOPHONES = [
  ["___ going to the park.", "They're", ["There", "Their"]],
  ["The book is over ___.", "there", ["their", "they're"]],
  ["The kids rode ___ bikes.", "their", ["there", "they're"]],
  ["I ate ___ cookies.", "two", ["to", "too"]],
  ["We walked ___ school.", "to", ["two", "too"]],
  ["Can I come ___?", "too", ["to", "two"]],
  ["___ my best friend.", "You're", ["Your"]],
  ["Is this ___ coat?", "your", ["you're"]],
  ["The dog wagged ___ tail.", "its", ["it's"]],
  ["___ raining outside.", "It's", ["Its"]],
  ["I can ___ the bell.", "hear", ["here"]],
  ["Come over ___!", "here", ["hear"]],
  ["The wind ___ the leaves away.", "blew", ["blue"]],
  ["The sky is ___.", "blue", ["blew"]],
  ["I ___ the answer.", "know", ["no"]],
  ["Can I have a ___ of pie?", "piece", ["peace"]],
  ["The ___ was shining.", "sun", ["son"]],
  ["I ___ my lunch.", "ate", ["eight"]],
  ["Our team ___ the game!", "won", ["one"]],
  ["I ___ a red hat.", "wear", ["where"]],
];

// [noun, verb, adjective, adverb]
const PARTS = [
  ["kitten", "pounced", "fluffy", "quickly"], ["teacher", "laughed", "kind", "loudly"],
  ["horse", "galloped", "brown", "swiftly"], ["baby", "giggled", "tiny", "happily"],
  ["queen", "smiled", "brave", "proudly"], ["bird", "sang", "yellow", "sweetly"],
  ["chair", "wobbled", "old", "slowly"], ["ocean", "roared", "deep", "angrily"],
  ["monkey", "climbed", "silly", "carefully"], ["friend", "whispered", "shy", "softly"],
  ["dragon", "flew", "scary", "gracefully"], ["pencil", "snapped", "sharp", "suddenly"],
];
const PART_INFO = [
  ["noun", "A noun is a person, place, or thing."],
  ["verb", "A verb is an action word."],
  ["adjective", "An adjective describes a noun."],
  ["adverb", "An adverb tells how something is done. Many end in -ly."],
];

// [harder word, everyday word]
const WORD_POWER = [
  ["enormous", "huge"], ["ancient", "old"], ["furious", "angry"], ["timid", "shy"],
  ["rapid", "fast"], ["weary", "tired"], ["delighted", "happy"], ["frigid", "cold"],
  ["brief", "short"], ["vacant", "empty"], ["peculiar", "strange"], ["courageous", "brave"],
  ["famished", "hungry"], ["tranquil", "calm"], ["drenched", "soaked"], ["filthy", "dirty"],
];

// [root, meaning, example word]
const ROOTS = [
  ["tele", "far", "telescope"], ["graph", "write", "autograph"], ["bio", "life", "biology"],
  ["port", "carry", "transport"], ["micro", "small", "microscope"], ["aud", "hear", "audience"],
  ["vis", "see", "vision"], ["geo", "earth", "geography"], ["phon", "sound", "telephone"],
  ["therm", "heat", "thermometer"], ["aqua", "water", "aquarium"], ["dict", "say", "dictionary"],
  ["rupt", "break", "erupt"], ["struct", "build", "construct"], ["auto", "self", "automatic"],
  ["tri", "three", "triangle"],
];

// [idiom, meaning]
const IDIOMS = [
  ["It's raining cats and dogs.", "It's raining very hard."],
  ["That test was a piece of cake.", "The test was very easy."],
  ["I'm feeling under the weather.", "I feel sick."],
  ["Break a leg!", "Good luck!"],
  ["Hold your horses!", "Wait a minute!"],
  ["He let the cat out of the bag.", "He told a secret."],
  ["She has a heart of gold.", "She is very kind."],
  ["We're in the same boat.", "We have the same problem."],
  ["Time to hit the hay.", "Time to go to bed."],
  ["That bike costs an arm and a leg.", "That bike is very expensive."],
  ["I'm all ears.", "I'm listening closely."],
  ["Keep an eye on your brother.", "Watch your brother carefully."],
  ["Time flies when you're having fun.", "Time goes by fast."],
  ["Don't judge a book by its cover.", "Don't decide based on looks."],
];

const FIGURATIVE = {
  Simile: {
    rule: "A simile compares two things using like or as.",
    lines: ["She is as fast as a cheetah.", "His hands were cold like ice.", "The baby slept like a log.", "The pillow was as soft as a cloud.", "He eats like a bird."],
  },
  Metaphor: {
    rule: "A metaphor says one thing IS another, without like or as.",
    lines: ["The classroom was a zoo.", "My brother is a couch potato.", "Her eyes were shining stars.", "The snow was a white blanket.", "Dad is a bear in the morning."],
  },
  Personification: {
    rule: "Personification gives human actions to things that aren't people.",
    lines: ["The wind whispered through the trees.", "The sun smiled down on us.", "The leaves danced in the breeze.", "My alarm clock yelled at me.", "The old house groaned."],
  },
  Hyperbole: {
    rule: "Hyperbole is a big exaggeration that isn't meant literally.",
    lines: ["I'm so hungry I could eat a horse.", "I have a million things to do.", "This backpack weighs a ton.", "I've told you a thousand times!", "I waited forever for the bus."],
  },
};

export const SKILLS = [
  {
    id: "compound",
    title: "Compound Words",
    icon: "🧩",
    levels: ["sprout", "sapling"],
    make() {
      const [a, b] = pick(COMPOUNDS);
      const word = a + b;
      if (Math.random() < 0.5) {
        const fakes = sample(NOT_COMPOUND, 2);
        return {
          prompt: "Which one is a compound word?",
          say: "Which one is a compound word?",
          choices: choicesWith(word, fakes),
          answer: word,
          explain: `${word} = ${a} + ${b}. Two small words make one big word!`,
        };
      }
      // Split at the wrong spot to make the wrong answers.
      const cut1 = Math.max(1, a.length - 1);
      const cut2 = a.length + 1;
      const wrong = [cut1, cut2]
        .filter((c) => c > 0 && c < word.length && c !== a.length)
        .map((c) => `${word.slice(0, c)} + ${word.slice(c)}`);
      return {
        prompt: `Break it apart: ${word}`,
        say: `Break apart the word ${word}. Which two words make it?`,
        choices: choicesWith(`${a} + ${b}`, wrong),
        answer: `${a} + ${b}`,
        explain: `${a} + ${b} = ${word}`,
      };
    },
  },
  {
    id: "rhyme",
    title: "Rhyme Time",
    icon: "🎵",
    levels: ["seed", "sprout"],
    make() {
      const group = pick(RHYMES);
      const [target, match] = sample(group, 2);
      const others = RHYMES.filter((g) => g !== group);
      const wrong = sample(others, 2).map(pick);
      return {
        prompt: `Which word rhymes with “${target}”?`,
        say: `Which word rhymes with ${target}?`,
        choices: choicesWith(match, wrong),
        answer: match,
        explain: `${target} and ${match} end with the same sound.`,
      };
    },
  },
  {
    id: "vowels",
    title: "Long & Short Vowels",
    icon: "🔤",
    levels: ["sprout"],
    make() {
      const v = pick(Object.keys(VOWELS));
      const { key, long, short } = VOWELS[v];
      const wantLong = Math.random() < 0.5;
      const [right, wrongPool, ex] = wantLong ? [long, short, key] : [short, long, SHORT_KEY[v]];
      const answer = pick(right.filter((w) => w !== ex));
      const kind = wantLong ? "LONG" : "SHORT";
      return {
        prompt: `Which word has the ${kind} ${v} sound, like “${ex}”?`,
        say: `Which word has the ${kind.toLowerCase()} ${v} sound, like in ${ex}?`,
        choices: choicesWith(answer, sample(wrongPool, 2, [ex])),
        answer,
        explain: `${answer} has the ${kind.toLowerCase()} ${v} sound, just like ${ex}.`,
      };
    },
  },
  {
    id: "syllables",
    title: "Clap the Syllables",
    icon: "👏",
    levels: ["seed", "sprout"],
    make() {
      const word = pick(Object.keys(SYLLABLES));
      const n = SYLLABLES[word];
      return {
        prompt: `Clap it out! How many syllables in “${word}”?`,
        say: `Clap it out. How many syllables are in ${word}?`,
        choices: ["1", "2", "3", "4"],
        answer: String(n),
        explain: `${word} has ${n} ${n === 1 ? "syllable" : "syllables"}.`,
      };
    },
  },
  {
    id: "opposites",
    title: "Opposites",
    icon: "↔️",
    levels: ["seed", "sprout"],
    make() {
      const pair = pick(OPPOSITES);
      const [w, answer] = shuffle(pair);
      const wrong = sample(OPPOSITES.filter((p) => p !== pair), 2).map(pick);
      return {
        prompt: `What is the opposite of “${w}”?`,
        say: `What is the opposite of ${w}?`,
        choices: choicesWith(answer, wrong),
        answer,
        explain: `${w} and ${answer} are opposites.`,
      };
    },
  },
  {
    id: "abc",
    title: "ABC Order",
    icon: "🔠",
    levels: ["sprout", "sapling"],
    make() {
      // Pick 3 words with different first letters (sometimes 2 share a first letter for a challenge).
      const byLetter = {};
      for (const w of ABC_WORDS) (byLetter[w[0]] ||= []).push(w);
      const letters = sample(Object.keys(byLetter), 3);
      let words = letters.map((l) => pick(byLetter[l]));
      const challenge = Math.random() < 0.3 && byLetter[letters[0]].length > 1;
      if (challenge) words = [...sample(byLetter[letters[0]], 2), words[1]];
      const answer = [...words].sort()[0];
      return {
        prompt: "Which word comes first in ABC order?",
        say: "Which word comes first in A B C order?",
        choices: shuffle(words),
        answer,
        explain: challenge
          ? "Same first letter? Look at the second letter!"
          : `${answer} starts with ${answer[0].toUpperCase()}, which comes first.`,
      };
    },
  },
  {
    id: "sentences",
    title: "Super Sentences",
    icon: "✏️",
    levels: ["sprout", "sapling"],
    make() {
      const s = pick(SENTENCES);
      const noCap = s[0].toLowerCase() + s.slice(1);
      const noEnd = s.slice(0, -1);
      return {
        prompt: "Which sentence is written correctly?",
        say: "Which sentence is written correctly? Look for a capital letter at the start and a mark at the end.",
        choices: shuffle([s, noCap, noEnd]),
        answer: s,
        explain: "A sentence starts with a capital letter and ends with . ? or !",
      };
    },
  },
  {
    id: "plurals",
    title: "More Than One",
    icon: "🍎",
    levels: ["sapling"],
    make() {
      const es = Math.random() < 0.5;
      const word = pick(es ? PLURAL_ES : PLURAL_S);
      const answer = es ? "-es" : "-s";
      return {
        prompt: `More than one ${word}: add -s or -es?`,
        say: `To say more than one ${word}, do we add S, or E S?`,
        choices: ["-s", "-es"],
        answer,
        explain: es
          ? `${word}es. Words ending in s, x, sh, or ch get -es.`
          : `${word}s. Most words just get -s.`,
      };
    },
  },
  {
    id: "contractions",
    title: "Contractions",
    icon: "✂️",
    levels: ["sapling", "tree"],
    make() {
      const pair = pick(CONTRACTIONS);
      const [long, short] = pair;
      const wrong = sample(CONTRACTIONS.filter((p) => p !== pair), 2).map((p) => p[1]);
      return {
        prompt: `What is the short way to say “${long}”?`,
        say: `What is the short way to say ${long}?`,
        choices: choicesWith(short, wrong),
        answer: short,
        explain: `${long} → ${short}. The apostrophe takes the place of missing letters.`,
      };
    },
  },
  {
    id: "synonyms",
    title: "Same Meaning",
    icon: "🤝",
    levels: ["sapling", "tree"],
    make() {
      const pair = pick(SYNONYMS);
      const [w, answer] = shuffle(pair);
      const wrong = sample(SYNONYMS.filter((p) => p !== pair), 2).map(pick);
      return {
        prompt: `Which word means the same as “${w}”?`,
        say: `Which word means the same as ${w}?`,
        choices: choicesWith(answer, wrong),
        answer,
        explain: `${w} and ${answer} mean almost the same thing.`,
      };
    },
  },
  {
    id: "prefixes",
    title: "Prefixes & Suffixes",
    icon: "🔁",
    levels: ["sapling", "tree"],
    make() {
      const a = pick(AFFIXES);
      const b = pick(a.bases);
      const answer = a.mean(b);
      const wrong = sample(AFFIXES.filter((x) => x !== a), 2).map((x) => x.mean(b));
      return {
        prompt: `What does “${a.word(b)}” mean?`,
        say: `What does ${a.word(b)} mean?`,
        choices: choicesWith(answer, wrong),
        answer,
        explain: `${a.rule}. ${a.word(b)} = ${answer}.`,
      };
    },
  },
  {
    id: "letters",
    title: "Letter Match",
    icon: "🅰️",
    levels: ["seed"],
    make() {
      const [L, ...others] = sample(LETTERS, 3);
      if (Math.random() < 0.5) {
        return {
          prompt: `Find the little letter for  ${L}`,
          say: `Find the lowercase letter that matches capital ${L}.`,
          speakChoices: false,
          choices: choicesWith(L.toLowerCase(), others.map((x) => x.toLowerCase())),
          answer: L.toLowerCase(),
          explain: `Big ${L} and little ${L.toLowerCase()} are the same letter.`,
        };
      }
      return {
        prompt: `Find the big letter for  ${L.toLowerCase()}`,
        say: `Find the capital letter that matches lowercase ${L}.`,
        speakChoices: false,
        choices: choicesWith(L, others),
        answer: L,
        explain: `Little ${L.toLowerCase()} and big ${L} are the same letter.`,
      };
    },
  },
  {
    id: "lettersounds",
    title: "Letter Sounds",
    icon: "🔈",
    levels: ["seed"],
    // Teach 3 letters. Each gets a teaching card, then practice that only
    // compares the letters just taught.
    round() {
      const letters = sample(Object.keys(FIRST_SOUNDS), 3);
      const out = [];
      for (const L of letters) {
        const [p1, p2, p3, p4] = sample(FIRST_SOUNDS[L], 4);
        const others = letters.filter((x) => x !== L);
        out.push({
          teach: true,
          letter: L,
          pics: [p1, p2, p3],
          say: `This is the letter ${L}. ${L} makes the sound at the start of ${wordOf(p1)}, ${wordOf(p2)}, and ${wordOf(p3)}. ${wordOf(p1)}. ${wordOf(p2)}. ${wordOf(p3)}.`,
        });
        out.push({
          prompt: `Which one starts with  ${L}?`,
          say: `Which picture starts with the letter ${L}, like ${wordOf(p1)}?`,
          choices: choicesWith(p4, others.map((x) => pick(FIRST_SOUNDS[x]))),
          answer: p4,
          explain: `${wordOf(p4)} starts with ${L}, just like ${wordOf(p1)}.`,
        });
        out.push({
          prompt: `${p2}\nWhich letter does it start with?`,
          say: `${wordOf(p2)}. Which letter does ${wordOf(p2)} start with?`,
          speakChoices: false,
          choices: shuffle(letters),
          answer: L,
          explain: `${wordOf(p2)} starts with ${L}.`,
        });
      }
      // A final mixed check on all three letters.
      const L = pick(letters);
      const pic = pick(FIRST_SOUNDS[L].filter((x) => !out.some((q) => q.answer === x)));
      out.push({
        prompt: `Which one starts with  ${L}?`,
        say: `Which picture starts with the letter ${L}?`,
        choices: choicesWith(pic, letters.filter((x) => x !== L).map((x) => pick(FIRST_SOUNDS[x]))),
        answer: pic,
        explain: `${wordOf(pic)} starts with ${L}.`,
      });
      return out;
    },
  },
  {
    id: "firstsounds",
    title: "First Sounds",
    icon: "👂",
    levels: ["seed"],
    make() {
      const groups = Object.values(FIRST_SOUNDS);
      const group = pick(groups);
      const [target, match] = sample(group, 2);
      const wrong = sample(groups.filter((g) => g !== group), 2).map(pick);
      const word = wordOf;
      return {
        prompt: `Which one starts like ${target}?`,
        say: `Which one starts with the same sound as ${word(target)}?`,
        choices: choicesWith(match, wrong),
        answer: match,
        explain: `${word(target)} and ${word(match)} start with the same sound.`,
      };
    },
  },
  {
    id: "sightwords",
    title: "Sight Words",
    icon: "👀",
    levels: ["sprout"],
    make() {
      const [answer, ...wrong] = sample(SIGHT_WORDS, 3);
      return {
        prompt: "🔊 Tap the word you hear",
        say: `Find the word: ${answer}.`,
        speakChoices: false,
        choices: choicesWith(answer, wrong),
        answer,
        explain: `That word is “${answer}”.`,
      };
    },
  },
  {
    id: "irregular",
    title: "Tricky Words",
    icon: "🌀",
    levels: ["sapling", "tree"],
    make() {
      if (Math.random() < 0.5) {
        const [one, many, wrong] = pick(IRREGULAR_PLURALS);
        return {
          prompt: `One ${one}, two ___`,
          say: `One ${one}. Two what?`,
          choices: choicesWith(many, wrong),
          answer: many,
          explain: `One ${one}, two ${many}. This word doesn't follow the usual rule!`,
        };
      }
      const [now, past, wrong] = pick(IRREGULAR_PAST);
      return {
        prompt: `Today I ${now}. Yesterday I ___.`,
        say: `Today I ${now}. Yesterday I what?`,
        choices: choicesWith(past, wrong),
        answer: past,
        explain: `Today I ${now}. Yesterday I ${past}.`,
      };
    },
  },
  {
    id: "homophones",
    title: "Sound-Alikes",
    icon: "👯",
    levels: ["tree", "oak"],
    make() {
      const [sentence, answer, wrong] = pick(HOMOPHONES);
      return {
        prompt: `Which word fits?\n${sentence}`,
        say: `Which word fits? ${sentence.replace("___", "blank")}`,
        speakChoices: false,
        choices: choicesWith(answer, wrong),
        answer,
        explain: sentence.replace("___", answer),
      };
    },
  },
  {
    id: "partsofspeech",
    title: "Parts of Speech",
    icon: "🏷️",
    levels: ["tree", "oak"],
    make() {
      const row = pick(PARTS);
      const k = Math.floor(Math.random() * 4);
      const [name, rule] = PART_INFO[k];
      return {
        prompt: `Which word is ${name === "adjective" || name === "adverb" ? "an" : "a"} ${name.toUpperCase()}?`,
        say: `Which word is ${name === "adjective" || name === "adverb" ? "an" : "a"} ${name}?`,
        choices: shuffle(row),
        answer: row[k],
        explain: `${row[k]} is ${name === "adjective" || name === "adverb" ? "an" : "a"} ${name}. ${rule}`,
      };
    },
  },
  {
    id: "wordpower",
    title: "Word Power",
    icon: "💪",
    levels: ["tree", "oak"],
    make() {
      const pair = pick(WORD_POWER);
      const wrong = sample(WORD_POWER.filter((p) => p !== pair), 2).map((p) => p[1]);
      return {
        prompt: `Which word means the same as “${pair[0]}”?`,
        say: `Which word means the same as ${pair[0]}?`,
        choices: choicesWith(pair[1], wrong),
        answer: pair[1],
        explain: `${pair[0]} means ${pair[1]}.`,
      };
    },
  },
  {
    id: "roots",
    title: "Word Roots",
    icon: "🌳",
    levels: ["oak"],
    make() {
      const r = pick(ROOTS);
      const [root, meaning, example] = r;
      const wrong = sample(ROOTS.filter((x) => x !== r), 2).map((x) => x[1]);
      return {
        prompt: `The root “${root}” in “${example}” means…`,
        say: `The root ${root}, as in ${example}, means what?`,
        choices: choicesWith(meaning, wrong),
        answer: meaning,
        explain: `${root} means “${meaning}”.`,
      };
    },
  },
  {
    id: "idioms",
    title: "Idioms",
    icon: "💬",
    levels: ["oak"],
    make() {
      const it = pick(IDIOMS);
      const wrong = sample(IDIOMS.filter((x) => x !== it), 2).map((x) => x[1]);
      return {
        prompt: `What does it mean?\n“${it[0]}”`,
        say: `What does it mean when someone says: ${it[0]}`,
        choices: choicesWith(it[1], wrong),
        answer: it[1],
        explain: `“${it[0]}” means: ${it[1]}`,
      };
    },
  },
  {
    id: "figurative",
    title: "Figurative Language",
    icon: "🎨",
    levels: ["oak"],
    make() {
      const kind = pick(Object.keys(FIGURATIVE));
      const line = pick(FIGURATIVE[kind].lines);
      return {
        prompt: `What kind of language is this?\n“${line}”`,
        say: `What kind of language is this? ${line}`,
        choices: Object.keys(FIGURATIVE),
        answer: kind,
        explain: FIGURATIVE[kind].rule,
      };
    },
  },
];

// Easiest skills first, so each level's games go from easier to harder.
// Within a level, games made just for that level come before ones shared with the next.
SKILLS.sort((a, b) => LEVEL_IDS.indexOf(a.levels[0]) - LEVEL_IDS.indexOf(b.levels[0]) || a.levels.length - b.levels.length);

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export const ROUND_LENGTH = 10;

// A round of distinct questions.
// A round is a list of Questions, plus (for skills with a round() plan) Teach cards:
//   Teach = { teach: true, letter, pics, say }
export function makeRound(skill) {
  if (skill.round) return skill.round();
  const seen = new Set();
  const out = [];
  for (let tries = 0; out.length < ROUND_LENGTH && tries < 200; tries++) {
    const q = skill.make();
    const key = q.prompt + "|" + q.answer;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}
