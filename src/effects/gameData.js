// ─────────────────────────────────────────────────────────────────────────────
//  gameData.js  –  Questions, wave config, enemies, bosses, maps, abilities
//                 Enhanced for Matching-Type Tower Defense
// ─────────────────────────────────────────────────────────────────────────────

export const GAME_CONSTANTS = {
  BASE_ENEMY_SPEED : 0.18,
  SPEED_INCREMENT  : 0.02,
  TICK_MS          : 50,
  LIVES_START      : 5,
  SPAWN_INTERVAL_MS: 3500,
  COMBO_THRESHOLDS : [3, 6, 10],
  POINTS_CORRECT_BASE      : 100,
  POINTS_SPEED_BONUS       : 50,
  POINTS_COMBO_MULTIPLIER  : 0.5,
  MISFIRE_PENALTY          : 0,        // no life loss on misfire — just streak break
  DECOYS_PER_WAVE          : 2,        // extra wrong cards shown
  ANSWER_TIMER_MS          : 0,        // 0 = no per-answer timer (wave-based timing)
  TOWER_SLOTS              : 4,        // number of answer tower buttons shown
  BASE_SPEED               : 0.16,     // alias used by tower-click game mode
};

// ─── Category Meta (used by MatchingPanel + HUD) ───────────────────────────
export const CATEGORY_META = {
  definition: {
    label: "Definition",
    icon: "📖",
    color: "#a78bfa",
    bgColor: "rgba(167,139,250,0.08)",
    projectile: "bolt",
    desc: "Match word to meaning",
  },
  synonym: {
    label: "Synonym",
    icon: "🔗",
    color: "#38bdf8",
    bgColor: "rgba(56,189,248,0.08)",
    projectile: "arrow",
    desc: "Match to closest synonym",
  },
  antonym: {
    label: "Antonym",
    icon: "↔️",
    color: "#34d399",
    bgColor: "rgba(52,211,153,0.08)",
    projectile: "lightning",
    desc: "Match to opposite word",
  },
  grammar: {
    label: "Grammar",
    icon: "✏️",
    color: "#fb923c",
    bgColor: "rgba(251,146,60,0.08)",
    projectile: "fireball",
    desc: "Complete the sentence",
  },
  idiom: {
    label: "Idiom",
    icon: "💬",
    color: "#f472b6",
    bgColor: "rgba(244,114,182,0.08)",
    projectile: "fireball",
    desc: "Match phrase to meaning",
  },
  filipino: {
    label: "Filipino",
    icon: "🇵🇭",
    color: "#fbbf24",
    bgColor: "rgba(251,191,36,0.08)",
    projectile: "bolt",
    desc: "Salitang Filipino",
  },
};

// ─── Map Configurations ────────────────────────────────────────────────────
export const MAP_CONFIGS = [
  {
    id: "grasslands",
    name: "Greenfield Plains",
    icon: "🌿",
    desc: "Defend the emerald keep across rolling hills",
    sky: ["#87ceeb", "#b0e0e6", "#e0f7fa"],
    ground: ["#4a7c30", "#3d6b25"],
    path: "#c8a96e",
    hillColors: ["#4a7c30", "#3d6b25", "#2d5218"],
    accent: "#ffd700",
    cloudColor: "rgba(255,255,255,0.85)",
    fogColor: "rgba(100,180,60,0.08)",
  },
  {
    id: "desert",
    name: "Scorched Dunes",
    icon: "🏜️",
    desc: "Hold the fortress against the searing sands",
    sky: ["#ff7b35", "#ff9f5b", "#ffd08a"],
    ground: ["#c8941a", "#b07a10"],
    path: "#e8c97a",
    hillColors: ["#c8941a", "#d4a832", "#e0c060"],
    accent: "#ff6b00",
    cloudColor: "rgba(255,220,150,0.6)",
    fogColor: "rgba(220,150,0,0.06)",
  },
  {
    id: "frozen",
    name: "Frostbitten Keep",
    icon: "❄️",
    desc: "Stand firm in the frozen north — walls of ice",
    sky: ["#a8d8f0", "#c8e8f8", "#dff2fc"],
    ground: ["#7ec8e3", "#a8dadc"],
    path: "#d0e8f0",
    hillColors: ["#5b9ec9", "#7ec8e3", "#a8dadc"],
    accent: "#00cfff",
    cloudColor: "rgba(200,230,255,0.7)",
    fogColor: "rgba(100,180,220,0.1)",
  },
];

// ─── Special Abilities ─────────────────────────────────────────────────────
export const ABILITIES = [
  {
    id: "freeze",
    name: "Ice Freeze",
    icon: "❄️",
    desc: "Freeze all enemies for 3 seconds",
    cooldownMs: 25000,
    unlockWave: 1,
    color: "#60a5fa",
    glowColor: "#3b82f6",
    effect: "freeze",
    duration: 3000,
  },
  {
    id: "storm",
    name: "Arrow Storm",
    icon: "🏹",
    desc: "Deal 1 damage to all enemies",
    cooldownMs: 40000,
    unlockWave: 3,
    color: "#f97316",
    glowColor: "#ea580c",
    effect: "storm",
    duration: 0,
  },
  {
    id: "shield",
    name: "Shield Wall",
    icon: "🛡️",
    desc: "Block the next castle hit",
    cooldownMs: 55000,
    unlockWave: 5,
    color: "#a78bfa",
    glowColor: "#7c3aed",
    effect: "shield",
    duration: 10000,
  },
];

// ─── Enemy catalogue ───────────────────────────────────────────────────────
export const ENEMY_TYPES = [
  {
    id: "goblin",
    emoji: "👺",
    label: "Goblin",
    hp: 1, maxHp: 1,
    speed: 1.0,
    color: "#4ade80",
    size: 1.0,
    isBoss: false,
    deathStyle: "burst",
    walkStyle: "hop",
    points: 50,
  },
  {
    id: "skeleton",
    emoji: "💀",
    label: "Skeleton",
    hp: 1, maxHp: 1,
    speed: 1.3,
    color: "#e2e8f0",
    size: 1.0,
    isBoss: false,
    deathStyle: "collapse",
    walkStyle: "shuffle",
    points: 70,
  },
  {
    id: "troll",
    emoji: "👹",
    label: "Troll",
    hp: 2, maxHp: 2,
    speed: 0.7,
    color: "#f97316",
    size: 1.2,
    isBoss: false,
    deathStyle: "fade",
    walkStyle: "stomp",
    points: 120,
  },
  {
    id: "dragon",
    emoji: "🐉",
    label: "Dragon",
    hp: 3, maxHp: 3,
    speed: 0.5,
    color: "#ef4444",
    size: 1.3,
    isBoss: false,
    deathStyle: "explode",
    walkStyle: "crawl",
    points: 200,
  },
  {
    id: "witch",
    emoji: "🧙",
    label: "Witch",
    hp: 2, maxHp: 2,
    speed: 1.1,
    color: "#a855f7",
    size: 1.0,
    isBoss: false,
    deathStyle: "fade",
    walkStyle: "glide",
    points: 150,
  },
  {
    id: "orc",
    emoji: "👾",
    label: "Orc Warrior",
    hp: 2, maxHp: 2,
    speed: 0.9,
    color: "#65a30d",
    size: 1.1,
    isBoss: false,
    deathStyle: "burst",
    walkStyle: "stomp",
    points: 130,
  },
  {
    id: "banshee",
    emoji: "👻",
    label: "Banshee",
    hp: 1, maxHp: 1,
    speed: 1.5,
    color: "#c4b5fd",
    size: 0.9,
    isBoss: false,
    deathStyle: "fade",
    walkStyle: "float",
    points: 90,
  },
  {
    id: "werewolf",
    emoji: "🐺",
    label: "Werewolf",
    hp: 3, maxHp: 3,
    speed: 1.2,
    color: "#78716c",
    size: 1.15,
    isBoss: false,
    deathStyle: "burst",
    walkStyle: "stomp",
    points: 180,
  },
  {
    id: "vampire",
    emoji: "🧛",
    label: "Vampire",
    hp: 2, maxHp: 2,
    speed: 0.8,
    color: "#dc2626",
    size: 1.05,
    isBoss: false,
    deathStyle: "fade",
    walkStyle: "glide",
    points: 160,
  },
];

// ─── Boss enemies ──────────────────────────────────────────────────────────
export const BOSS_TYPES = [
  {
    id: "goblin_king",
    emoji: "👑",
    label: "Goblin King",
    hp: 5, maxHp: 5,
    speed: 0.65,
    color: "#fbbf24",
    size: 1.8,
    isBoss: true,
    deathStyle: "explode",
    walkStyle: "stomp",
    points: 600,
    bossWave: 5,
    ability: "Summons extra goblins",
  },
  {
    id: "lich_lord",
    emoji: "☠️",
    label: "Lich Lord",
    hp: 7, maxHp: 7,
    speed: 0.5,
    color: "#818cf8",
    size: 1.9,
    isBoss: true,
    deathStyle: "implode",
    walkStyle: "float",
    points: 900,
    bossWave: 8,
    ability: "Regenerates HP over time",
  },
  {
    id: "dark_dragon",
    emoji: "🔥",
    label: "Dark Dragon",
    hp: 10, maxHp: 10,
    speed: 0.4,
    color: "#ef4444",
    size: 2.2,
    isBoss: true,
    deathStyle: "explode",
    walkStyle: "crawl",
    points: 1500,
    bossWave: 10,
    ability: "Immune to first hit",
  },
];

// ─── Wave configuration ────────────────────────────────────────────────────
export function getWaveConfig(waveNumber) {
  const isBossWave = [5, 8, 10].includes(waveNumber) || (waveNumber > 10 && waveNumber % 5 === 0);
  const cats = ["definition","synonym","antonym","grammar","idiom","filipino"];
  return {
    enemyCount     : isBossWave ? 4 + Math.floor(waveNumber * 0.8) : 3 + Math.floor(waveNumber * 1.5),
    spawnIntervalMs: Math.max(1400, 3500 - waveNumber * 200),
    speedMultiplier: 1 + waveNumber * 0.1,
    difficulty     : waveNumber <= 2 ? 0 : waveNumber <= 5 ? 1 : 2,
    hasBonusRound  : waveNumber % 3 === 0,
    isBossWave,
    bossHp         : isBossWave ? 4 + waveNumber : 0,
    category       : cats[(waveNumber - 1) % cats.length],
  };
}

// ─── Pick enemy for wave ───────────────────────────────────────────────────
export function pickEnemy(waveNumber, forceBoss = false) {
  const isBossWave = [5, 8, 10].includes(waveNumber);
  if (forceBoss && isBossWave) {
    if (waveNumber >= 10) return BOSS_TYPES[2];
    if (waveNumber >= 8)  return BOSS_TYPES[1];
    return BOSS_TYPES[0];
  }
  const pool = waveNumber <= 2  ? [ENEMY_TYPES[0], ENEMY_TYPES[1]]
    : waveNumber <= 4  ? ENEMY_TYPES.slice(0, 4)
    : waveNumber <= 7  ? ENEMY_TYPES.slice(0, 7)
    : ENEMY_TYPES;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── Tower catalogue ───────────────────────────────────────────────────────
export const TOWER_LEVELS = [
  {
    level: 1, emoji: "🗼",
    label: "Wooden Tower",
    color: "#92400e",
    unlockStreak: 0,
    projectile: "arrow",
    projectileColor: "#d97706",
    damage: 1,
    attackDesc: "Fires arrows",
    icon: "🏹",
  },
  {
    level: 2, emoji: "🏯",
    label: "Stone Ballista",
    color: "#6b7280",
    unlockStreak: 3,
    projectile: "bolt",
    projectileColor: "#9ca3af",
    damage: 1,
    attackDesc: "Launches bolts",
    icon: "⚡",
  },
  {
    level: 3, emoji: "⚡",
    label: "Storm Tower",
    color: "#fbbf24",
    unlockStreak: 6,
    projectile: "lightning",
    projectileColor: "#fbbf24",
    damage: 2,
    attackDesc: "Chains lightning",
    icon: "🌩️",
  },
  {
    level: 4, emoji: "🔥",
    label: "Inferno Spire",
    color: "#ef4444",
    unlockStreak: 10,
    projectile: "fireball",
    projectileColor: "#f97316",
    damage: 2,
    attackDesc: "Hurls fireballs",
    icon: "🔥",
  },
];

export function getTowerLevel(streak) {
  let level = TOWER_LEVELS[0];
  for (const t of TOWER_LEVELS) {
    if (streak >= t.unlockStreak) level = t;
  }
  return level;
}

// ─── Matching Question Pairs ───────────────────────────────────────────────
// Each pair: { id, category, difficulty, prompt, answer, distractors[] }
// prompt  = shown ON the enemy sprite
// answer  = the correct card text in the panel
// distractors = wrong answers used for decoy cards

export const MATCHING_QUESTIONS = [
  // ── DEFINITIONS ──
  { id:"def1",  category:"definition", difficulty:0,
    prompt:"BENEVOLENT",     answer:"Kind and generous",
    distractors:["Swift and nimble","Dark and cruel","Loud and proud"] },
  { id:"def2",  category:"definition", difficulty:0,
    prompt:"ELOQUENT",       answer:"Fluent, persuasive",
    distractors:["Silent and shy","Clumsy and slow","Fierce and bold"] },
  { id:"def3",  category:"definition", difficulty:1,
    prompt:"EPHEMERAL",      answer:"Lasting a short time",
    distractors:["Extremely large","Deeply sorrowful","Bright and clear"] },
  { id:"def4",  category:"definition", difficulty:1,
    prompt:"RESILIENT",      answer:"Recovers quickly",
    distractors:["Easily broken","Never changing","Overly cautious"] },
  { id:"def5",  category:"definition", difficulty:2,
    prompt:"SYCOPHANT",      answer:"Flatters for favor",
    distractors:["Skilled musician","Ancient warrior","Bold explorer"] },
  { id:"def6",  category:"definition", difficulty:2,
    prompt:"PERFIDIOUS",     answer:"Deceitful, untrustworthy",
    distractors:["Extremely generous","Deeply loyal","Softly spoken"] },
  { id:"def7",  category:"definition", difficulty:1,
    prompt:"OSTENTATIOUS",   answer:"Showy, designed to impress",
    distractors:["Quiet and humble","Careful and thorough","Warm and caring"] },
  { id:"def8",  category:"definition", difficulty:1,
    prompt:"TENACIOUS",      answer:"Persistent and determined",
    distractors:["Easily distracted","Quick to anger","Meek and mild"] },
  { id:"def9",  category:"definition", difficulty:2,
    prompt:"LOQUACIOUS",     answer:"Talkative, chatty",
    distractors:["Silent observer","Swift runner","Cunning trickster"] },
  { id:"def10", category:"definition", difficulty:0,
    prompt:"CANDID",         answer:"Frank and honest",
    distractors:["Secretive and sly","Slow and plodding","Loud and proud"] },

  // ── SYNONYMS ──
  { id:"syn1",  category:"synonym", difficulty:0,
    prompt:"≈ HAPPY",        answer:"Joyful",
    distractors:["Gloomy","Anxious","Restless"] },
  { id:"syn2",  category:"synonym", difficulty:0,
    prompt:"≈ BIG",          answer:"Enormous",
    distractors:["Tiny","Flat","Quiet"] },
  { id:"syn3",  category:"synonym", difficulty:1,
    prompt:"≈ BRAVE",        answer:"Valiant",
    distractors:["Cowardly","Lazy","Clumsy"] },
  { id:"syn4",  category:"synonym", difficulty:1,
    prompt:"≈ MALICIOUS",    answer:"Spiteful",
    distractors:["Generous","Cheerful","Innocent"] },
  { id:"syn5",  category:"synonym", difficulty:2,
    prompt:"≈ PERSPICACIOUS", answer:"Shrewd",
    distractors:["Oblivious","Sluggish","Verbose"] },
  { id:"syn6",  category:"synonym", difficulty:0,
    prompt:"≈ QUICK",        answer:"Swift",
    distractors:["Heavy","Dull","Murky"] },
  { id:"syn7",  category:"synonym", difficulty:1,
    prompt:"≈ GLOOMY",       answer:"Melancholy",
    distractors:["Radiant","Boisterous","Carefree"] },
  { id:"syn8",  category:"synonym", difficulty:2,
    prompt:"≈ VERBOSE",      answer:"Long-winded",
    distractors:["Concise","Timid","Reckless"] },

  // ── ANTONYMS ──
  { id:"ant1",  category:"antonym", difficulty:0,
    prompt:"≠ FAST",         answer:"Slow",
    distractors:["Rapid","Swift","Nimble"] },
  { id:"ant2",  category:"antonym", difficulty:0,
    prompt:"≠ BRAVE",        answer:"Cowardly",
    distractors:["Bold","Daring","Fearless"] },
  { id:"ant3",  category:"antonym", difficulty:1,
    prompt:"≠ BENEVOLENT",   answer:"Malevolent",
    distractors:["Generous","Caring","Tender"] },
  { id:"ant4",  category:"antonym", difficulty:2,
    prompt:"≠ LOQUACIOUS",   answer:"Taciturn",
    distractors:["Verbose","Chatty","Garrulous"] },
  { id:"ant5",  category:"antonym", difficulty:1,
    prompt:"≠ DILIGENT",     answer:"Lazy",
    distractors:["Hardworking","Careful","Thorough"] },
  { id:"ant6",  category:"antonym", difficulty:1,
    prompt:"≠ TRANSPARENT",  answer:"Opaque",
    distractors:["Clear","Sheer","Visible"] },
  { id:"ant7",  category:"antonym", difficulty:2,
    prompt:"≠ EPHEMERAL",    answer:"Eternal",
    distractors:["Brief","Fleeting","Temporary"] },

  // ── GRAMMAR ──
  { id:"grm1",  category:"grammar", difficulty:0,
    prompt:"CORRECT FORM: run",  answer:"She ran five miles",
    distractors:["She runs five mile","She runned fast","She is run today"] },
  { id:"grm2",  category:"grammar", difficulty:1,
    prompt:"SUBJUNCTIVE:",       answer:"I wish I were here",
    distractors:["I wish I was here","I wish I am here","I wish I be here"] },
  { id:"grm3",  category:"grammar", difficulty:0,
    prompt:"THEIR/THERE/THEY'RE:", answer:"They're going",
    distractors:["Their going","There going","Theyre going"] },
  { id:"grm4",  category:"grammar", difficulty:1,
    prompt:"WHO/WHOM to call?",  answer:"Whom shall I call?",
    distractors:["Who shall I call?","Whose I call?","Whomever I call?"] },
  { id:"grm5",  category:"grammar", difficulty:2,
    prompt:"DOUBLE NEGATIVE:",   answer:"She knows nothing",
    distractors:["She knows nothing","She doesn't know nothing","She don't know nothing"] },
  { id:"grm6",  category:"grammar", difficulty:1,
    prompt:"PASSIVE VOICE:",     answer:"The cake was eaten",
    distractors:["I ate the cake","The cake ate itself","Eating was the cake"] },

  // ── IDIOMS ──
  { id:"idm1",  category:"idiom", difficulty:1,
    prompt:"Hit the nail on the head", answer:"Exactly right",
    distractors:["Make a mistake","Work very hard","Tell a lie"] },
  { id:"idm2",  category:"idiom", difficulty:2,
    prompt:"Burning the midnight oil",  answer:"Working late",
    distractors:["Wasting energy","Cooking at night","Sleeping too much"] },
  { id:"idm3",  category:"idiom", difficulty:2,
    prompt:"Bite the bullet",    answer:"Endure pain bravely",
    distractors:["Eat something tough","Run very fast","Shoot a gun"] },
  { id:"idm4",  category:"idiom", difficulty:1,
    prompt:"Break a leg",        answer:"Good luck",
    distractors:["Get injured","Stop working","Run away"] },
  { id:"idm5",  category:"idiom", difficulty:1,
    prompt:"Spill the beans",    answer:"Reveal a secret",
    distractors:["Make a mess","Cook a meal","Drop something"] },
  { id:"idm6",  category:"idiom", difficulty:2,
    prompt:"Barking up wrong tree", answer:"Mistaken approach",
    distractors:["Climbing high","Making noise","Scaring animals"] },

  // ── FILIPINO ──
  { id:"fil1",  category:"filipino", difficulty:0,
    prompt:"MAHAL",              answer:"Precious / Expensive",
    distractors:["Malayo (Far)","Mabilis (Fast)","Maganda (Beautiful)"] },
  { id:"fil2",  category:"filipino", difficulty:0,
    prompt:"TAHIMIK",            answer:"Quiet, peaceful",
    distractors:["Masaya (Happy)","Malakas (Strong)","Makulit (Persistent)"] },
  { id:"fil3",  category:"filipino", difficulty:1,
    prompt:"BAYANI",             answer:"Hero, savior",
    distractors:["Kaibigan (Friend)","Pagkain (Food)","Lugar (Place)"] },
  { id:"fil4",  category:"filipino", difficulty:0,
    prompt:"KASINGKAHULUGAN: MAGANDA", answer:"Marikit (Beautiful)",
    distractors:["Pangit (Ugly)","Maingay (Noisy)","Matanda (Old)"] },
  { id:"fil5",  category:"filipino", difficulty:1,
    prompt:"KASALUNGAT: MABILIS",  answer:"Mabagal (Slow)",
    distractors:["Maliksi (Agile)","Masigla (Lively)","Matibay (Sturdy)"] },
  { id:"fil6",  category:"filipino", difficulty:1,
    prompt:"TIWALA",             answer:"Trust, confidence",
    distractors:["Takot (Fear)","Pag-asa (Hope)","Pagmamahal (Love)"] },
  { id:"fil7",  category:"filipino", difficulty:2,
    prompt:"MANLILIGAW",         answer:"Suitor, admirer",
    distractors:["Kaibigan (Friend)","Kaaway (Enemy)","Guro (Teacher)"] },
];

// ─── Build a set of answer cards for a wave ────────────────────────────────
// Returns cards[] for the MatchingPanel.
// activeQuestions = questions assigned to live enemies this wave
// totalDecoys     = extra wrong-answer cards to add
export function buildAnswerCards(activeQuestions, allQuestions, totalDecoys = 2) {
  const cards = activeQuestions.map(q => ({
    id      : q.id,
    answer  : q.answer,
    category: q.category,
    isDecoy : false,
  }));

  // pick decoys from other questions (avoid duplicates)
  const usedAnswers = new Set(cards.map(c => c.answer));
  const pool = allQuestions.filter(q => !usedAnswers.has(q.answer));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  for (let i = 0; i < Math.min(totalDecoys, shuffled.length); i++) {
    cards.push({
      id      : `decoy_${shuffled[i].id}`,
      answer  : shuffled[i].answer,
      category: shuffled[i].category,
      isDecoy : true,
    });
  }

  return [...cards].sort(() => Math.random() - 0.5);
}

// ─── Pick matching questions for a wave ───────────────────────────────────
export function pickWaveQuestions(waveNumber, count) {
  const cfg      = getWaveConfig(waveNumber);
  const filtered = MATCHING_QUESTIONS.filter(q =>
    q.difficulty <= cfg.difficulty && q.category === cfg.category
  );
  // fallback to any difficulty in that category
  const pool = filtered.length >= count
    ? filtered
    : MATCHING_QUESTIONS.filter(q => q.category === cfg.category);
  // fallback to entire bank
  const bank = pool.length >= count ? pool : MATCHING_QUESTIONS;
  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// ─── Legacy default questions (used by TeacherMenu) ──────────────────────
export const defaultQuestions = [
  { id:"d1",  type:"definition", difficulty:0, language:"English",
    question:"What is the meaning of 'Benevolent'?",
    choices:["Kind and generous","Angry and violent","Shy and timid","Loud and boisterous"], answer:0 },
  { id:"d2",  type:"definition", difficulty:0, language:"English",
    question:"What does 'Eloquent' mean?",
    choices:["Fluent and persuasive","Clumsy and confused","Silent and reserved","Harsh and abrasive"], answer:0 },
  { id:"d3",  type:"definition", difficulty:1, language:"English",
    question:"What does 'Ephemeral' mean?",
    choices:["Lasting a very short time","Extremely large","Very bright","Deeply sorrowful"], answer:0 },
  { id:"s1",  type:"synonym",    difficulty:0, language:"English",
    question:"Choose a SYNONYM for 'Happy'.",
    choices:["Joyful","Sad","Angry","Tired"], answer:0 },
  { id:"a1",  type:"antonym",    difficulty:0, language:"English",
    question:"Choose an ANTONYM for 'Fast'.",
    choices:["Slow","Quick","Rapid","Swift"], answer:0 },
  { id:"g1",  type:"grammar",    difficulty:0, language:"English",
    question:"Choose the grammatically CORRECT sentence.",
    choices:["She doesn't know nothing.","She doesn't know anything.","She don't know nothing.","She don't know anything."], answer:1 },
  { id:"i1",  type:"idiom",      difficulty:1, language:"English",
    question:"What does 'Hit the nail on the head' mean?",
    choices:["To describe exactly what is right","To hammer something","To miss an opportunity","To cause a headache"], answer:0 },
  { id:"f1",  type:"definition", difficulty:0, language:"Filipino",
    question:"Ano ang kahulugan ng 'Mahal'?",
    choices:["Mahal na presyo / Minamahal","Malayo","Maganda","Mabilis"], answer:0 },
];
// ─── buildSlots: generate 4 tower-click answer words ─────────────────────
// Returns array of 4 words: [correctAnswer, ...3 decoys] shuffled randomly.
// Used by tower-click mechanic in GameScreen.
export function buildSlots(correctAnswer, slotCount = 4) {
  const decoyPool = [...new Set(
    MATCHING_QUESTIONS
      .filter(q => q.answer !== correctAnswer)
      .map(q => q.answer)
  )].sort(() => Math.random() - 0.5);
  return [correctAnswer, ...decoyPool.slice(0, slotCount - 1)]
    .sort(() => Math.random() - 0.5);
}