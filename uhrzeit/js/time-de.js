// Deutsche Uhrzeit-Formatierung (kindgerecht für Grundschule / Vorschule)

const HOUR_WORDS = [
  'zwölf',
  'eins',
  'zwei',
  'drei',
  'vier',
  'fünf',
  'sechs',
  'sieben',
  'acht',
  'neun',
  'zehn',
  'elf',
  'zwölf'
];

const MINUTE_WORDS = {
  1: 'eins',
  2: 'zwei',
  3: 'drei',
  4: 'vier',
  5: 'fünf',
  6: 'sechs',
  7: 'sieben',
  8: 'acht',
  9: 'neun',
  10: 'zehn',
  11: 'elf',
  12: 'zwölf',
  13: 'dreizehn',
  14: 'vierzehn',
  15: 'fünfzehn',
  16: 'sechzehn',
  17: 'siebzehn',
  18: 'achtzehn',
  19: 'neunzehn',
  20: 'zwanzig',
  21: 'einundzwanzig',
  22: 'zweiundzwanzig',
  23: 'dreiundzwanzig',
  24: 'vierundzwanzig',
  25: 'fünfundzwanzig',
  26: 'sechsundzwanzig',
  27: 'siebenundzwanzig',
  28: 'achtundzwanzig',
  29: 'neunundzwanzig'
};

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function hour12(h) {
  const mod = ((h % 12) + 12) % 12;
  return mod === 0 ? 12 : mod;
}

export function nextHour12(h) {
  const cur = hour12(h);
  return cur === 12 ? 1 : cur + 1;
}

export function formatDigital(hours, minutes, use24h = false) {
  const h = use24h ? (((hours % 24) + 24) % 24) : hour12(hours);
  return {
    hh: pad2(h),
    mm: pad2(((minutes % 60) + 60) % 60)
  };
}

/**
 * Kindgerechte gesprochene Uhrzeit auf Deutsch:
 * - :00 -> "drei Uhr" / "ein Uhr"
 * - :15 -> "Viertel nach drei"
 * - :30 -> "halb vier"
 * - :45 -> "Viertel vor vier"
 * - :01..:29 -> "fünf nach drei", "zwanzig nach drei"
 * - :31..:59 -> "zehn vor vier", "fünf vor vier"
 */
export function formatSpokenGerman(hours, minutes) {
  const h = hour12(hours);
  const nh = nextHour12(hours);
  const m = ((minutes % 60) + 60) % 60;

  if (m === 0) {
    return h === 1 ? 'ein Uhr' : `${HOUR_WORDS[h]} Uhr`;
  }
  if (m === 15) {
    return `Viertel nach ${HOUR_WORDS[h]}`;
  }
  if (m === 30) {
    return `halb ${HOUR_WORDS[nh]}`;
  }
  if (m === 45) {
    return `Viertel vor ${HOUR_WORDS[nh]}`;
  }
  if (m < 30) {
    const mWord = m === 1 ? 'eine Minute' : (MINUTE_WORDS[m] || String(m));
    return `${mWord} nach ${HOUR_WORDS[h]}`;
  }
  const rem = 60 - m;
  const rWord = rem === 1 ? 'eine Minute' : (MINUTE_WORDS[rem] || String(rem));
  return `${rWord} vor ${HOUR_WORDS[nh]}`;
}

export function getDayPhase(hours24) {
  const h = ((hours24 % 24) + 24) % 24;
  if (h >= 5 && h < 9) return { label: 'am Morgen', emoji: '🌅', greeting: 'Guten Morgen!' };
  if (h >= 9 && h < 12) return { label: 'am Vormittag', emoji: '☀️', greeting: 'Schöner Vormittag!' };
  if (h >= 12 && h < 14) return { label: 'am Mittag', emoji: '🌞', greeting: 'Essenszeit!' };
  if (h >= 14 && h < 18) return { label: 'am Nachmittag', emoji: '🌤️', greeting: 'Spielzeit!' };
  if (h >= 18 && h < 21) return { label: 'am Abend', emoji: '🌇', greeting: 'Guten Abend!' };
  return { label: 'in der Nacht', emoji: '🌙', greeting: 'Gute Nacht!' };
}
