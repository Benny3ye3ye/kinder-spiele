// 6 liebevolle Stufen für Buchstaben-Regen! (1. Klasse / 6 Jahre)

export const STORAGE_KEY = 'buchstabenregen_progress_v1';

const ABC = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
];

export const LEVELS = [
  {
    id: 1,
    name: 'Vokale-Start',
    shortName: 'Stufe 1 · Vokale-Start',
    badge: '🎈',
    sticker: '🎈',
    stickerName: 'Vokal-Flieger',
    desc: 'A, E, I, O, U – langsam, 1 Ballon gleichzeitig!',
    kind: 'letter',
    pool: ['A', 'E', 'I', 'O', 'U'],
    umlautBoost: false,
    maxActive: 1,
    perStar: 8,
    stars: 2,
    speed: 9.2
  },
  {
    id: 2,
    name: 'Erste Buchstaben',
    shortName: 'Stufe 2 · Erste Buchstaben',
    badge: '☁️',
    sticker: '☁️',
    stickerName: 'Wolken-Fänger',
    desc: 'A, E, I, O, U, M, L, S, R, T, N – klassische 1.-Klasse-Buchstaben.',
    kind: 'letter',
    pool: ['A', 'E', 'I', 'O', 'U', 'M', 'L', 'S', 'R', 'T', 'N'],
    umlautBoost: false,
    maxActive: 1,
    perStar: 10,
    stars: 2,
    speed: 10.2
  },
  {
    id: 3,
    name: 'Das ganze ABC',
    shortName: 'Stufe 3 · Das ganze ABC',
    badge: '🌈',
    sticker: '🌈',
    stickerName: 'ABC-Entdecker',
    desc: 'Alle Buchstaben von A bis Z – bis zu 2 Ballons gleichzeitig!',
    kind: 'letter',
    pool: ABC,
    umlautBoost: false,
    maxActive: 2,
    perStar: 10,
    stars: 2,
    speed: 10.4
  },
  {
    id: 4,
    name: 'Ä, Ö, Ü & Freunde',
    shortName: 'Stufe 4 · Ä, Ö, Ü & Freunde',
    badge: '🦄',
    sticker: '🦄',
    stickerName: 'Umlaut-Held',
    desc: 'Umlaute Ä, Ö, Ü gemischt mit dem ganzen ABC!',
    kind: 'letter',
    pool: ['Ä', 'Ö', 'Ü', ...ABC],
    umlautBoost: true,
    maxActive: 2,
    perStar: 10,
    stars: 2,
    speed: 10.4
  },
  {
    id: 5,
    name: 'Silben-Wolken',
    shortName: 'Stufe 5 · Silben-Wolken',
    badge: '⛅',
    sticker: '⛅',
    stickerName: 'Silben-Pilot',
    desc: 'Erste Silben wie MA, LA, SO, MI, LU, TO – Buchstabe für Buchstabe!',
    kind: 'syllable',
    pool: ['MA', 'LA', 'SO', 'MI', 'LU', 'TO', 'RA', 'NE', 'SI', 'MO', 'PA', 'BE'],
    umlautBoost: false,
    maxActive: 1,
    perStar: 8,
    stars: 2,
    speed: 7.8
  },
  {
    id: 6,
    name: 'Wörter-Regen',
    shortName: 'Stufe 6 · Wörter-Regen',
    badge: '👑',
    sticker: '👑',
    stickerName: 'Wörter-König',
    desc: 'Kurze 1.-Klasse-Wörter wie OMA, HUT, BUS, EIS, BALL & MAUS!',
    kind: 'word',
    pool: ['OMA', 'OPA', 'HUT', 'BUS', 'EIS', 'WAL', 'SEE', 'TOR', 'BALL', 'HUND', 'MAUS', 'BAUM', 'MOND', 'HASE'],
    umlautBoost: false,
    maxActive: 1,
    perStar: 8,
    stars: 2,
    speed: 6.4
  }
];
