// Wörter-Kiste! – Wort-Datenbank & 6 progressive Stufen (Vorschule & 1. Klasse)

export const WORDS = {
  HUND:   { id: 'HUND',   upper: 'HUND',   proper: 'Hund',   spoken: 'Hund' },
  KATZE:  { id: 'KATZE',  upper: 'KATZE',  proper: 'Katze',  spoken: 'Katze' },
  MAUS:   { id: 'MAUS',   upper: 'MAUS',   proper: 'Maus',   spoken: 'Maus' },
  ENTE:   { id: 'ENTE',   upper: 'ENTE',   proper: 'Ente',   spoken: 'Ente' },
  FISCH:  { id: 'FISCH',  upper: 'FISCH',  proper: 'Fisch',  spoken: 'Fisch' },
  'BÄR':  { id: 'BÄR',    upper: 'BÄR',    proper: 'Bär',    spoken: 'Bär' },
  'LÖWE': { id: 'LÖWE',   upper: 'LÖWE',   proper: 'Löwe',   spoken: 'Löwe' },
  FROSCH: { id: 'FROSCH', upper: 'FROSCH', proper: 'Frosch', spoken: 'Frosch' },
  SONNE:  { id: 'SONNE',  upper: 'SONNE',  proper: 'Sonne',  spoken: 'Sonne' },
  MOND:   { id: 'MOND',   upper: 'MOND',   proper: 'Mond',   spoken: 'Mond' },
  STERN:  { id: 'STERN',  upper: 'STERN',  proper: 'Stern',  spoken: 'Stern' },
  BAUM:   { id: 'BAUM',   upper: 'BAUM',   proper: 'Baum',   spoken: 'Baum' },
  BLUME:  { id: 'BLUME',  upper: 'BLUME',  proper: 'Blume',  spoken: 'Blume' },
  TULPE:  { id: 'TULPE',  upper: 'TULPE',  proper: 'Tulpe',  spoken: 'Tulpe' },
  WOLKE:  { id: 'WOLKE',  upper: 'WOLKE',  proper: 'Wolke',  spoken: 'Wolke' },
  APFEL:  { id: 'APFEL',  upper: 'APFEL',  proper: 'Apfel',  spoken: 'Apfel' },
  EIS:    { id: 'EIS',    upper: 'EIS',    proper: 'Eis',    spoken: 'Eis' },
  BALL:   { id: 'BALL',   upper: 'BALL',   proper: 'Ball',   spoken: 'Ball' },
  HAUS:   { id: 'HAUS',   upper: 'HAUS',   proper: 'Haus',   spoken: 'Haus' },
  BOOT:   { id: 'BOOT',   upper: 'BOOT',   proper: 'Boot',   spoken: 'Boot' },
  SCHIFF: { id: 'SCHIFF', upper: 'SCHIFF', proper: 'Schiff', spoken: 'Schiff' },
  AUTO:   { id: 'AUTO',   upper: 'AUTO',   proper: 'Auto',   spoken: 'Auto' },
  BUS:    { id: 'BUS',    upper: 'BUS',    proper: 'Bus',    spoken: 'Bus' },
  ZUG:    { id: 'ZUG',    upper: 'ZUG',    proper: 'Zug',    spoken: 'Zug' },
  BUCH:   { id: 'BUCH',   upper: 'BUCH',   proper: 'Buch',   spoken: 'Buch' },
  BROT:   { id: 'BROT',   upper: 'BROT',   proper: 'Brot',   spoken: 'Brot' },
  HERZ:   { id: 'HERZ',   upper: 'HERZ',   proper: 'Herz',   spoken: 'Herz' },
  KRONE:  { id: 'KRONE',  upper: 'KRONE',  proper: 'Krone',  spoken: 'Krone' },
  RAKETE: { id: 'RAKETE', upper: 'RAKETE', proper: 'Rakete', spoken: 'Rakete' },
  DRACHE: { id: 'DRACHE', upper: 'DRACHE', proper: 'Drache', spoken: 'Drache' },
  'KÄSE': { id: 'KÄSE',   upper: 'KÄSE',   proper: 'Käse',   spoken: 'Käse' },
  UHR:    { id: 'UHR',    upper: 'UHR',    proper: 'Uhr',    spoken: 'Uhr' },
  VOGEL:  { id: 'VOGEL',  upper: 'VOGEL',  proper: 'Vogel',  spoken: 'Vogel' },
  PFERD:  { id: 'PFERD',  upper: 'PFERD',  proper: 'Pferd',  spoken: 'Pferd' },
  GARTEN: { id: 'GARTEN', upper: 'GARTEN', proper: 'Garten', spoken: 'Garten' },
  KOFFER: { id: 'KOFFER', upper: 'KOFFER', proper: 'Koffer', spoken: 'Koffer' }
};

export const LEVELS = [
  {
    id: 1,
    badge: '✏️',
    title: 'Anfangsbuchstabe',
    subtitle: 'Welcher Buchstabe fehlt am Anfang?',
    tip: 'Schau dir das Bild an! Welcher Buchstabe passt ganz vorne?',
    mode: 'gap',
    sticker: { emoji: '✏️', name: 'Stift-Sticker' },
    tasks: [
      { wordId: 'HUND',  missingIndex: 0, distractors: ['M', 'B', 'S'] },
      { wordId: 'BAUM',  missingIndex: 0, distractors: ['L', 'T', 'K'] },
      { wordId: 'SONNE', missingIndex: 0, distractors: ['W', 'R', 'F'] },
      { wordId: 'MAUS',  missingIndex: 0, distractors: ['H', 'P', 'N'] },
      { wordId: 'APFEL', missingIndex: 0, distractors: ['E', 'O', 'U'] }
    ]
  },
  {
    id: 2,
    badge: '🔍',
    title: 'Lücken-Detektiv',
    subtitle: 'Finde den fehlenden Buchstaben im Wort!',
    tip: 'Detektiv-Aufgabe: Welcher Buchstabe füllt die Lücke?',
    mode: 'gap',
    sticker: { emoji: '🔍', name: 'Lupen-Sticker' },
    tasks: [
      { wordId: 'KATZE', missingIndex: 2, distractors: ['L', 'N', 'R'] },
      { wordId: 'BLUME', missingIndex: 2, distractors: ['A', 'O', 'I'] },
      { wordId: 'FISCH', missingIndex: 2, distractors: ['M', 'T', 'K'] },
      { wordId: 'STERN', missingIndex: 3, distractors: ['L', 'M', 'P'] },
      { wordId: 'WOLKE', missingIndex: 1, distractors: ['A', 'U', 'E'] }
    ]
  },
  {
    id: 3,
    badge: '🧩',
    title: 'Kurze Wörter',
    subtitle: '3 bis 4 Buchstaben selbst zusammensetzen',
    tip: 'Tippe die Holz-Buchstaben in der richtigen Reihenfolge an!',
    mode: 'build',
    sticker: { emoji: '🧩', name: 'Puzzle-Sticker' },
    tasks: [
      { wordId: 'EIS' },
      { wordId: 'BUS' },
      { wordId: 'UHR' },
      { wordId: 'BALL' },
      { wordId: 'HAUS' }
    ]
  },
  {
    id: 4,
    badge: '🦊',
    title: 'Mittlere Wörter',
    subtitle: '4 bis 5 Buchstaben komplett bauen',
    tip: 'Prima! Baue jetzt etwas längere Wörter aus den Holzkacheln!',
    mode: 'build',
    sticker: { emoji: '🦊', name: 'Fuchs-Sticker' },
    tasks: [
      { wordId: 'LÖWE' },
      { wordId: 'KRONE' },
      { wordId: 'VOGEL' },
      { wordId: 'PFERD' },
      { wordId: 'TULPE' }
    ]
  },
  {
    id: 5,
    badge: '🚀',
    title: 'Lange Wörter',
    subtitle: '6 Buchstaben für echte Lese-Profis!',
    tip: 'Wow, 6 Buchstaben! Sprich das Wort langsam mit, dann klappt es!',
    mode: 'build',
    sticker: { emoji: '🚀', name: 'Raketen-Sticker' },
    tasks: [
      { wordId: 'RAKETE' },
      { wordId: 'FROSCH' },
      { wordId: 'DRACHE' },
      { wordId: 'GARTEN' },
      { wordId: 'KOFFER' }
    ]
  },
  {
    id: 6,
    badge: '👑',
    title: 'Wörter-Meister',
    subtitle: 'Wörter bauen mit Extra-Buchstaben!',
    tip: 'Achtung, Wörter-Meister! In der Kiste sind auch Schummel-Buchstaben!',
    mode: 'build',
    sticker: { emoji: '👑', name: 'Kronen-Sticker' },
    tasks: [
      { wordId: 'ENTE',   distractors: ['M', 'L'] },
      { wordId: 'AUTO',   distractors: ['S', 'N'] },
      { wordId: 'KÄSE',   distractors: ['B', 'R'] },
      { wordId: 'MOND',   distractors: ['T', 'L', 'S'] },
      { wordId: 'SCHIFF', distractors: ['R', 'A'] }
    ]
  }
];

export const TILE_THEMES = ['tile-coral', 'tile-amber', 'tile-sky', 'tile-mint', 'tile-berry', 'tile-peach'];

export function formatLetter(charUpper, caseMode, isFirst) {
  if (caseMode === 'upper') return charUpper.toUpperCase();
  return isFirst ? charUpper.toUpperCase() : charUpper.toLowerCase();
}

export function formatWord(wordEntry, caseMode) {
  return caseMode === 'upper' ? wordEntry.upper : wordEntry.proper;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createRoundState(level, task) {
  const word = WORDS[task.wordId];
  const letters = [...word.upper];

  if (level.mode === 'gap') {
    const missingIdx = task.missingIndex;
    const correctChar = letters[missingIdx];
    const slots = letters.map((ch, idx) => ({
      index: idx,
      expected: ch,
      char: idx === missingIdx ? null : ch,
      fixed: idx !== missingIdx,
      tileId: null
    }));

    const rawChoices = [correctChar, ...task.distractors.slice(0, 3)];
    const shuffled = shuffleArray(rawChoices);
    const tiles = shuffled.map((ch, idx) => ({
      id: idx,
      char: ch,
      isFirst: missingIdx === 0,
      isDistractor: ch !== correctChar,
      used: false,
      theme: TILE_THEMES[idx % TILE_THEMES.length]
    }));

    return { word, level, task, slots, tiles };
  }

  // Full word builder mode (Stufen 3-6)
  const slots = letters.map((ch, idx) => ({
    index: idx,
    expected: ch,
    char: null,
    fixed: false,
    tileId: null
  }));

  const rawTiles = letters.map((ch, idx) => ({
    char: ch,
    isFirst: idx === 0,
    isDistractor: false
  }));

  if (Array.isArray(task.distractors)) {
    task.distractors.forEach((d) => {
      rawTiles.push({
        char: d.toUpperCase(),
        isFirst: false,
        isDistractor: true
      });
    });
  }

  // Mischen, sodass das Wort (bei reinen Buchstaben) nicht zufällig schon gelöst dasteht
  let shuffled = shuffleArray(rawTiles);
  if (rawTiles.length === letters.length) {
    let tries = 0;
    while (tries < 8 && shuffled.map((t) => t.char).join('') === word.upper) {
      shuffled = shuffleArray(rawTiles);
      tries++;
    }
    if (shuffled.map((t) => t.char).join('') === word.upper && shuffled.length > 1) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
  }

  const tiles = shuffled.map((t, idx) => ({
    id: idx,
    char: t.char,
    isFirst: t.isFirst,
    isDistractor: t.isDistractor,
    used: false,
    theme: TILE_THEMES[idx % TILE_THEMES.length]
  }));

  return { word, level, task, slots, tiles };
}
