// 6 progressive Erstleser-Stufen für Lese-Memory! (3 Runden = 3 Sterne pro Stufe)
import { WORDS, ALL_WORD_IDS } from './pictures.js';

export const LEVELS = [
  {
    id: 1,
    badge: '🐣',
    title: 'Mini-Memory',
    subtitle: '3 Paare · kurze Wörter',
    pairs: 3,
    rounds: 3,
    gridClass: 'grid-3x2',
    tip: 'Decke immer 1 gelbe Bild-Karte und 1 blaue Wort-Karte (Aa) auf!',
    pool: ['EIS', 'BUS', 'ZUG', 'UHR', 'BÄR', 'KUH', 'TOR', 'OMA'],
    sticker: { emoji: '🐣', name: 'Lese-Küken' }
  },
  {
    id: 2,
    badge: '🐾',
    title: 'Tier-Freunde',
    subtitle: '4 Paare · Tiere',
    pairs: 4,
    rounds: 3,
    gridClass: 'grid-4x2',
    tip: 'Welche Tier-Karte gehört zu welchem Wort? Lies genau!',
    pool: ['HUND', 'KATZE', 'MAUS', 'ENTE', 'FISCH', 'IGEL', 'LÖWE', 'FROSCH'],
    sticker: { emoji: '🐾', name: 'Tier-Freund' }
  },
  {
    id: 3,
    badge: '🌻',
    title: 'Natur & Himmel',
    subtitle: '5 Paare · Naturwörter',
    pairs: 5,
    rounds: 3,
    gridClass: 'grid-5x2',
    tip: '5 Paare warten auf dich – schau genau auf die Anfangsbuchstaben!',
    pool: ['SONNE', 'MOND', 'STERN', 'BAUM', 'BLUME', 'WOLKE', 'APFEL', 'HERZ', 'KÄSE', 'BROT'],
    sticker: { emoji: '🌻', name: 'Sonnen-Blume' }
  },
  {
    id: 4,
    badge: '🏡',
    title: 'Rund ums Haus',
    subtitle: '6 Paare · Alltagswörter',
    pairs: 6,
    rounds: 3,
    gridClass: 'grid-4x3',
    tip: '6 bunte Paare! Merk dir gut, wo jedes Bild liegt.',
    pool: ['HAUS', 'BOOT', 'AUTO', 'BALL', 'BUCH', 'BROT', 'KRONE', 'UHR', 'BUS', 'ZUG', 'EIS', 'STERN'],
    sticker: { emoji: '🏡', name: 'Märchen-Haus' }
  },
  {
    id: 5,
    badge: '🐉',
    title: 'Große Wörter',
    subtitle: '6 Paare · längere Wörter',
    pairs: 6,
    rounds: 3,
    gridClass: 'grid-4x3',
    tip: 'Jetzt kommen längere Wörter – lies Silbe für Silbe!',
    pool: ['RAKETE', 'DRACHE', 'FROSCH', 'KATZE', 'SONNE', 'BLUME', 'WOLKE', 'APFEL', 'KRONE', 'FISCH', 'STERN', 'KÄSE'],
    sticker: { emoji: '🐉', name: 'Lese-Drache' }
  },
  {
    id: 6,
    badge: '🏆',
    title: 'Lese-Profi',
    subtitle: '8 Paare · bunt gemischt',
    pairs: 8,
    rounds: 3,
    gridClass: 'grid-4x4',
    tip: 'Meisterrunde mit 8 Paaren! Du bist ein echter Lese-Profi!',
    pool: ALL_WORD_IDS,
    sticker: { emoji: '🏆', name: 'Lese-Pokal' }
  }
];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Wählt `level.pairs` eindeutige Wörter für eine Runde (bevorzugt frische Wörter,
 * die in der vorherigen Runde noch nicht dran waren) und erzeugt ein gemischtes Deck
 * aus Bild-Karten und Wort-Karten.
 */
export function buildRoundDeck(level, recentlyUsed = []) {
  const fresh = level.pool.filter((id) => !recentlyUsed.includes(id));
  const used = level.pool.filter((id) => recentlyUsed.includes(id));
  const pickedIds = [...shuffle(fresh), ...shuffle(used)].slice(0, level.pairs);

  const cards = [];
  pickedIds.forEach((wordId) => {
    const entry = WORDS[wordId];
    if (!entry) return;
    cards.push({
      uid: `${wordId}_pic`,
      wordId,
      type: 'picture',
      word: entry
    });
    cards.push({
      uid: `${wordId}_word`,
      wordId,
      type: 'word',
      word: entry
    });
  });

  return {
    wordIds: pickedIds,
    cards: shuffle(cards)
  };
}
