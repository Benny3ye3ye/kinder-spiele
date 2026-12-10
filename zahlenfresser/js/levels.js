// 6 Rechenstufen & garantierter Aufgabengenerator für Zahlenfresser! (5x4 Feld = 20 Felder)

export const GRID_COLS = 5;
export const GRID_ROWS = 4;
export const TOTAL_CELLS = GRID_COLS * GRID_ROWS; // 20
export const HOME_CELL_INDEX = (GRID_ROWS - 1) * GRID_COLS; // Unten links (col 0, row 3)
export const ROUNDS_PER_LEVEL = 5;

export const LEVELS = [
  {
    id: 1,
    badge: '🌱',
    title: 'Zahlen bis 5',
    subtitle: 'Einfaches Plus & Zahlen bis 5',
    tip: 'Tippe auf alle Felder, die zusammen genau die Zielzahl ergeben!',
    sticker: { emoji: '👾', name: 'Mampfi-Freund' },
    targets: [3, 4, 5, 2, 5],
    minVal: 1,
    maxVal: 5,
    ops: ['add', 'num']
  },
  {
    id: 2,
    badge: '🍓',
    title: 'Plus bis 10',
    subtitle: 'Addition bis 10 (z. B. 6 + 2)',
    tip: 'Rechne im Kopf zusammen und futtere alle passenden Plus-Felder!',
    sticker: { emoji: '🍓', name: 'Garten-Erdbeere' },
    targets: [6, 7, 8, 9, 10, 5],
    minVal: 2,
    maxVal: 10,
    ops: ['add']
  },
  {
    id: 3,
    badge: '🐞',
    title: 'Minus bis 10',
    subtitle: 'Subtraktion bis 10 (z. B. 9 - 3)',
    tip: 'Ziehe ab und finde alle Felder mit genau der Zielzahl!',
    sticker: { emoji: '🐞', name: 'Glücks-Käfer' },
    targets: [2, 3, 4, 5, 1, 6],
    minVal: 0,
    maxVal: 10,
    ops: ['sub']
  },
  {
    id: 4,
    badge: '🌻',
    title: 'Plus & Minus bis 10',
    subtitle: 'Bunt gemischt bis 10',
    tip: 'Achte gut auf das Zeichen: Plus (+) oder Minus (-) bis 10!',
    sticker: { emoji: '🌻', name: 'Sonnenblume' },
    targets: [4, 5, 6, 7, 3, 8],
    minVal: 1,
    maxVal: 10,
    ops: ['add', 'sub']
  },
  {
    id: 5,
    badge: '🦋',
    title: 'Plus bis 20',
    subtitle: 'Addition bis 20 (z. B. 12 + 4)',
    tip: 'Große Plus-Aufgaben bis 20 – Mampfi hat richtig Hunger!',
    sticker: { emoji: '🦋', name: 'Wiesen-Falter' },
    targets: [12, 14, 15, 16, 18, 13, 17],
    minVal: 6,
    maxVal: 20,
    ops: ['add']
  },
  {
    id: 6,
    badge: '👑',
    title: 'Rechen-Meister bis 20',
    subtitle: 'Plus & Minus bis 20 gemischt',
    tip: 'Königs-Stufe! Finde alle passenden Plus- und Minus-Aufgaben bis 20!',
    sticker: { emoji: '👑', name: 'Rechen-Krone' },
    targets: [9, 11, 12, 14, 15, 10, 13],
    minVal: 4,
    maxVal: 20,
    ops: ['add', 'sub']
  }
];

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Erzeugt alle gültigen Ausdrücke für einen Wert `value` nach den Regeln einer Stufe.
 */
function buildExpressionsForValue(level, value) {
  const addExprs = [];
  const subExprs = [];
  const numExprs = [];

  if (level.ops.includes('num') && value >= 1 && value <= level.maxVal) {
    numExprs.push({ text: String(value), value, op: 'num' });
  }

  if (level.ops.includes('add')) {
    const minOperand = level.id === 1 ? 0 : 1;
    for (let a = minOperand; a <= value; a++) {
      const b = value - a;
      if (b < minOperand) continue;
      // Für Stufe 1 höchstens 0 als einen Summanden zulassen, aber nicht 0 + 0
      if (a === 0 && b === 0) continue;
      // Für Stufe 5 & 6 spannendere Aufgaben bevorzugen (nicht nur + 0)
      if (level.id >= 5 && (a === 0 || b === 0)) continue;
      if (a + b <= level.maxVal) {
        addExprs.push({ text: `${a} + ${b}`, value, op: 'add' });
      }
    }
    // Falls zu wenige echte Paare ohne 0 (z. B. kleine Ziele), bei Bedarf ergänzen
    if (addExprs.length < 4 && value > 0 && value <= level.maxVal) {
      addExprs.push({ text: `${value} + 0`, value, op: 'add' });
      addExprs.push({ text: `0 + ${value}`, value, op: 'add' });
    }
  }

  if (level.ops.includes('sub')) {
    const maxA = level.maxVal;
    for (let a = value + 1; a <= maxA; a++) {
      const b = a - value;
      if (b >= 1 && a >= b && a <= maxA) {
        subExprs.push({ text: `${a} - ${b}`, value, op: 'sub' });
      }
    }
    // Falls weniger als 5 Paare (z. B. 6 in Minus bis 10), `value - 0` als Reserve
    if (subExprs.length < 5 && value >= 0 && value <= maxA) {
      subExprs.push({ text: `${value} - 0`, value, op: 'sub' });
    }
  }

  return { addExprs, subExprs, numExprs };
}

/**
 * Wählt `count` abwechslungsreiche Ausdrücke für den Zielwert aus.
 */
function pickMatches(level, target, count) {
  const { addExprs, subExprs, numExprs } = buildExpressionsForValue(level, target);
  const chosen = [];
  const usedText = new Set();

  const takeFrom = (pool, maxTake) => {
    const shuffled = shuffle(pool);
    let taken = 0;
    for (const item of shuffled) {
      if (taken >= maxTake || chosen.length >= count) break;
      if (!usedText.has(item.text)) {
        usedText.add(item.text);
        chosen.push({ ...item });
        taken++;
      }
    }
  };

  if (level.id === 1) {
    // Stufe 1: 1 reine Zahl (falls passend) + echte Additionen ohne 0 zuerst
    const nonZeroAdd = addExprs.filter((e) => !e.text.includes(' 0') && !e.text.startsWith('0 '));
    const zeroAdd = addExprs.filter((e) => e.text.includes(' 0') || e.text.startsWith('0 '));
    takeFrom(numExprs, 1);
    takeFrom(nonZeroAdd, count);
    takeFrom(zeroAdd, count);
  } else if (level.ops.includes('add') && level.ops.includes('sub')) {
    // Gemischte Stufen (4 & 6): mindestens je 2 Plus und 2 Minus
    const half = Math.floor(count / 2);
    takeFrom(addExprs, half);
    takeFrom(subExprs, count - chosen.length);
    takeFrom([...addExprs, ...subExprs], count - chosen.length);
  } else if (level.ops.includes('add')) {
    const nice = addExprs.filter((e) => !e.text.includes('+ 0') && !e.text.startsWith('0 +'));
    takeFrom(nice, count);
    takeFrom(addExprs, count - chosen.length);
  } else {
    const nice = subExprs.filter((e) => !e.text.endsWith('- 0'));
    takeFrom(nice, count);
    takeFrom(subExprs, count - chosen.length);
  }

  // Sicherheits-Fallback falls ein kleines Ziel (z. B. 2 in Stufe 1) weniger eindeutige Varianten hat
  const allPool = shuffle([...addExprs, ...subExprs, ...numExprs]);
  let guard = 0;
  while (chosen.length < count && allPool.length > 0 && guard < 40) {
    chosen.push({ ...allPool[guard % allPool.length] });
    guard++;
  }

  return chosen;
}

/**
 * Erzeugt `count` realistische Ablenker-Aufgaben (nahe am Zielwert, niemals gleich Zielwert).
 */
function pickDistractors(level, target, count) {
  const candidatesNear = [];
  const candidatesFar = [];

  for (let v = level.minVal; v <= level.maxVal; v++) {
    if (v === target) continue;
    const { addExprs, subExprs, numExprs } = buildExpressionsForValue(level, v);
    const pool = [];

    if (level.id === 1) {
      const nonZeroAdd = addExprs.filter((e) => !e.text.includes(' 0') && !e.text.startsWith('0 '));
      pool.push(...nonZeroAdd, ...numExprs);
      if (pool.length < 2) pool.push(...addExprs);
    } else {
      const niceAdd = addExprs.filter((e) => !e.text.includes('+ 0') && !e.text.startsWith('0 +'));
      const niceSub = subExprs.filter((e) => !e.text.endsWith('- 0'));
      pool.push(...niceAdd, ...niceSub);
      if (pool.length === 0) pool.push(...addExprs, ...subExprs);
    }

    const dist = Math.abs(v - target);
    for (const expr of pool) {
      if (dist <= 3) candidatesNear.push(expr);
      else candidatesFar.push(expr);
    }
  }

  const chosen = [];
  const usedText = new Set();

  const fillFrom = (pool, limit, preferOp = null) => {
    const shuffled = shuffle(preferOp ? pool.filter((e) => e.op === preferOp) : pool);
    for (const item of shuffled) {
      if (chosen.length >= limit) break;
      if (!usedText.has(item.text)) {
        usedText.add(item.text);
        chosen.push({ ...item });
      }
    }
  };

  if (level.ops.includes('add') && level.ops.includes('sub')) {
    const half = Math.floor(count / 2);
    fillFrom(candidatesNear, half, 'add');
    fillFrom(candidatesNear, count, 'sub');
    fillFrom(candidatesNear, count);
    fillFrom(candidatesFar, count);
  } else {
    // 75 % nahe Ablenker, 25 % etwas weiter weg für Abwechslung
    const nearTarget = Math.ceil(count * 0.78);
    fillFrom(candidatesNear, nearTarget);
    fillFrom(candidatesFar, count);
    fillFrom(candidatesNear, count);
  }

  // Fallback falls kleine Stufe mehr Felder braucht als eindeutige Ablenker
  const allFallback = shuffle([...candidatesNear, ...candidatesFar]);
  let idx = 0;
  while (chosen.length < count && allFallback.length > 0 && idx < 60) {
    chosen.push({ ...allFallback[idx % allFallback.length] });
    idx++;
  }

  return chosen;
}

/**
 * Erzeugt die Ziel-Reihenfolge für 5 Runden einer Stufe.
 */
export function buildRoundTargets(level) {
  const pool = shuffle(level.targets);
  const result = [];
  for (let i = 0; i < ROUNDS_PER_LEVEL; i++) {
    result.push(pool[i % pool.length]);
  }
  return result;
}

/**
 * Generiert eine komplette 5x4 Spielrunde:
 * - 1 Start-Kleeblatt-Feld für Mampfi (HOME_CELL_INDEX)
 * - 19 Aufgaben-Felder mit garantiert 5–7 passenden Treffern
 */
export function generateRound(level, targetOverride = null) {
  const target =
    targetOverride !== null
      ? targetOverride
      : level.targets[Math.floor(Math.random() * level.targets.length)];

  // Garantiert 5 bis 7 passende Felder pro Brett
  const matchCount = 5 + Math.floor(Math.random() * 3); // 5, 6 oder 7
  const exprSlots = TOTAL_CELLS - 1; // 19 Aufgabenfelder + 1 Startfeld
  const distractorCount = exprSlots - matchCount;

  const matches = pickMatches(level, target, matchCount).map((m) => ({
    ...m,
    isMatch: true
  }));

  const distractors = pickDistractors(level, target, distractorCount).map((d) => ({
    ...d,
    isMatch: false
  }));

  const deck = shuffle([...matches, ...distractors]);

  const cells = [];
  let deckPtr = 0;
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const col = i % GRID_COLS;
    const row = Math.floor(i / GRID_COLS);
    if (i === HOME_CELL_INDEX) {
      cells.push({
        index: i,
        col,
        row,
        isHome: true,
        text: '',
        value: null,
        op: 'home',
        isMatch: false,
        eaten: true,
        triedWrong: false,
        flowerVariant: 0
      });
    } else {
      const card = deck[deckPtr++];
      cells.push({
        index: i,
        col,
        row,
        isHome: false,
        text: card.text,
        value: card.value,
        op: card.op,
        isMatch: card.isMatch,
        eaten: false,
        triedWrong: false,
        flowerVariant: (i + Math.floor(Math.random() * 3)) % 3
      });
    }
  }

  return {
    levelId: level.id,
    target,
    totalMatches: matchCount,
    cells
  };
}
