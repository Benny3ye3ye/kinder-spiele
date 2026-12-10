// Pädagogische Stufen, direkt abgeleitet aus GCompris clockgame (Datasets 1–6)
// Angepasst für ein besonders zugängliches Erlebnis ab ~6 Jahren.

export const LEVELS = [
  {
    id: 1,
    slug: 'volle-stunden',
    title: 'Volle Stunden',
    subtitle: 'Nur der rote Stundenzeiger',
    badge: '☀️',
    sticker: { id: 'sun', emoji: '🌞', name: 'Sonnen-Sticker' },
    tasksCount: 5,
    displayMinutesHand: false,
    showHourNumbers: true,
    showMinuteNumbers: false,
    showZones: true,
    minuteStep: 60,
    allowedMinutes: [0],
    tip: 'Dreh den roten Zeiger genau auf die gesuchte Zahl!'
  },
  {
    id: 2,
    slug: 'halbe-stunden',
    title: 'Halbe Stunden',
    subtitle: 'Ganze & halbe Stunden',
    badge: '🌈',
    sticker: { id: 'rainbow', emoji: '🌈', name: 'Regenbogen-Sticker' },
    tasksCount: 5,
    displayMinutesHand: true,
    showHourNumbers: true,
    showMinuteNumbers: true,
    showZones: true,
    minuteStep: 15,
    allowedMinutes: [30, 30, 30, 0, 30], // Fokus auf :30 mit :00 gemischt
    tip: 'Bei „halb“ zeigt der blaue Zeiger nach unten auf die 6!'
  },
  {
    id: 3,
    slug: 'viertelstunden',
    title: 'Viertelstunden',
    subtitle: 'Viertel nach & Viertel vor',
    badge: '🦋',
    sticker: { id: 'butterfly', emoji: '🦋', name: 'Schmetterling-Sticker' },
    tasksCount: 5,
    displayMinutesHand: true,
    showHourNumbers: true,
    showMinuteNumbers: true,
    showZones: true,
    minuteStep: 15,
    allowedMinutes: [15, 45],
    tip: 'Viertel nach = 15 (rechts), Viertel vor = 45 (links)!'
  },
  {
    id: 4,
    slug: 'fuenf-minuten',
    title: '5-Minuten-Sprünge',
    subtitle: 'Alle Fünfer-Schritte',
    badge: '🚀',
    sticker: { id: 'rocket', emoji: '🚀', name: 'Raketen-Sticker' },
    tasksCount: 5,
    displayMinutesHand: true,
    showHourNumbers: true,
    showMinuteNumbers: true,
    showZones: true,
    minuteStep: 5,
    allowedMinutes: [5, 10, 20, 25, 35, 40, 50, 55, 15, 30, 45],
    tip: 'Zähle am blauen Außenring in 5er-Schritten mit!'
  },
  {
    id: 5,
    slug: 'alle-minuten',
    title: 'Auf die Minute',
    subtitle: 'Jede einzelne Minute',
    badge: '🦄',
    sticker: { id: 'unicorn', emoji: '🦄', name: 'Einhorn-Sticker' },
    tasksCount: 5,
    displayMinutesHand: true,
    showHourNumbers: true,
    showMinuteNumbers: true,
    showZones: false,
    minuteStep: 1,
    allowedMinutes: null, // 0..59
    tip: 'Jeder kleine Strich am Rand ist eine Minute!'
  },
  {
    id: 6,
    slug: 'uhr-meister',
    title: 'Uhr-Meister',
    subtitle: 'Zifferblatt ohne Zahlen!',
    badge: '👑',
    sticker: { id: 'crown', emoji: '👑', name: 'Kronen-Sticker' },
    tasksCount: 5,
    displayMinutesHand: true,
    showHourNumbers: false,
    showMinuteNumbers: false,
    showZones: false,
    minuteStep: 5,
    allowedMinutes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
    tip: 'Oben ist 12, rechts ist 3, unten ist 6, links ist 9!'
  }
];

export const EXPLORER_CONFIG = {
  id: 0,
  slug: 'entdecker',
  title: 'Entdecker-Uhr',
  subtitle: 'Frei drehen & Tag und Nacht erleben',
  badge: '🦉',
  displayMinutesHand: true,
  showHourNumbers: true,
  showMinuteNumbers: true,
  showZones: true,
  minuteStep: 5
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Erzeugt eine neue Aufgabe, die sich von der vorherigen unterscheidet.
 */
export function generateTask(level, prevTask = null, taskIndex = 0) {
  for (let tries = 0; tries < 40; tries++) {
    const hour = randInt(1, 12);
    let minute;

    if (level.id === 2) {
      // Mindestens 4 von 5 Aufgaben sind :30, eine ist :00 zum Vergleichen
      minute = taskIndex === 2 ? 0 : 30;
    } else if (level.id === 3) {
      // Abwechslung zwischen :15 und :45
      minute = taskIndex % 2 === 0 ? 15 : 45;
    } else if (level.allowedMinutes) {
      minute = pickRandom(level.allowedMinutes);
    } else {
      // Level 5: vermeide zu oft volle Stunden, damit es spannend bleibt
      minute = randInt(1, 59);
    }

    if (!prevTask || prevTask.hour !== hour || prevTask.minute !== minute) {
      return { hour, minute };
    }
  }
  return { hour: 3, minute: level.displayMinutesHand ? 30 : 0 };
}

/**
 * Wählt eine freundliche Startzeit (bei Tageslicht), die deutlich anders ist als das Ziel.
 */
export function generateStartMinutes(level, target) {
  const targetH12 = target.hour % 12;
  // Wähle eine Stunde mindestens 2 Stunden entfernt, in freundlicher Tageszeit (7–17 Uhr)
  for (let tries = 0; tries < 30; tries++) {
    const startH24 = randInt(8, 16);
    const startH12 = startH24 % 12;
    const dist = Math.min(
      Math.abs(startH12 - targetH12),
      12 - Math.abs(startH12 - targetH12)
    );
    if (dist >= 2) {
      const startM = level.displayMinutesHand ? 0 : 0;
      return startH24 * 60 + startM;
    }
  }
  return 10 * 60;
}
