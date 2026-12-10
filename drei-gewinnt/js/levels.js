// 6 Stufen für Tic-Tac-Toe! (5 Tier-Bots + 2-Spieler-Modus)

export const STORAGE_KEY = 'drei_gewinnt_progress_v1';

export const LEVELS = [
  {
    id: 1,
    name: 'Baby-Küken Pieps',
    shortName: 'Stufe 1 · Küken Pieps',
    badge: '🐣',
    sticker: '🐣',
    stickerName: 'Küken-Freund',
    opponentName: 'Pieps',
    desc: 'Ganz leicht – Pieps spielt noch ganz verspielt! · 2 Siege',
    mode: 'bot',
    aiLevel: 1,
    winsNeeded: 2,
    drawCountsAsStar: false
  },
  {
    id: 2,
    name: 'Kleiner Hase Hoppel',
    shortName: 'Stufe 2 · Hase Hoppel',
    badge: '🐰',
    sticker: '🐰',
    stickerName: 'Hasen-Hüpfer',
    opponentName: 'Hoppel',
    desc: 'Leicht – Hoppel passt schon manchmal auf! · 2 Siege',
    mode: 'bot',
    aiLevel: 2,
    winsNeeded: 2,
    drawCountsAsStar: false
  },
  {
    id: 3,
    name: 'Schlauer Bär Brummi',
    shortName: 'Stufe 3 · Bär Brummi',
    badge: '🐻',
    sticker: '🐻',
    stickerName: 'Bären-Stark',
    opponentName: 'Brummi',
    desc: 'Mittel – Brummi schnappt Siege & blockt Zweier! · 2 Siege',
    mode: 'bot',
    aiLevel: 3,
    winsNeeded: 2,
    drawCountsAsStar: false
  },
  {
    id: 4,
    name: 'Kluge Katze Mimi',
    shortName: 'Stufe 4 · Katze Mimi',
    badge: '🐱',
    sticker: '🐱',
    stickerName: 'Katzen-Schlau',
    opponentName: 'Mimi',
    desc: 'Knifflig – Mimi spielt schlau, aber eine Falle klappt! · 2 Siege',
    mode: 'bot',
    aiLevel: 4,
    winsNeeded: 2,
    drawCountsAsStar: false
  },
  {
    id: 5,
    name: 'Meister-Fuchs Fips',
    shortName: 'Stufe 5 · Meister-Fuchs',
    badge: '🦊',
    sticker: '🦊',
    stickerName: 'Fuchs-Meister',
    opponentName: 'Fips',
    desc: 'Profi – Unentschieden gegen Meister-Fuchs = 1 Stern! · 2 Sterne',
    mode: 'bot',
    aiLevel: 5,
    winsNeeded: 2,
    drawCountsAsStar: true
  },
  {
    id: 6,
    name: 'Zu zweit!',
    shortName: 'Stufe 6 · Zu zweit!',
    badge: '🤝',
    sticker: '🤝',
    stickerName: 'Team-Sterne',
    opponentName: 'O',
    desc: 'X gegen O gemeinsam an einem Gerät! · 2 Runden',
    mode: '2p',
    aiLevel: 0,
    winsNeeded: 2,
    drawCountsAsStar: true
  }
];
