// 6 Stufen für Vier gewinnt! (5 Tier-Bots + 2-Spieler-Modus)

export const LEVELS = [
  {
    id: 1,
    name: 'Baby-Pinguin',
    shortName: 'Stufe 1 · Baby-Pinguin',
    badge: '🐧',
    sticker: '🐧',
    stickerName: 'Pinguin-Sieger',
    opponentName: 'Pingo',
    desc: 'Ganz leicht – Pingo spielt noch zum Spaß!',
    mode: 'bot',
    aiLevel: 1,
    winsNeeded: 2
  },
  {
    id: 2,
    name: 'Kleiner Fuchs',
    shortName: 'Stufe 2 · Kleiner Fuchs',
    badge: '🦊',
    sticker: '🦊',
    stickerName: 'Fuchs-Fänger',
    opponentName: 'Fips',
    desc: 'Leicht – Fips passt schon ein bisschen auf.',
    mode: 'bot',
    aiLevel: 2,
    winsNeeded: 2
  },
  {
    id: 3,
    name: 'Schlauer Waschbär',
    shortName: 'Stufe 3 · Waschbär',
    badge: '🦝',
    sticker: '🦝',
    stickerName: 'Taktik-Ass',
    opponentName: 'Rocky',
    desc: 'Mittel – Rocky blockt deine Dreier-Reihen!',
    mode: 'bot',
    aiLevel: 3,
    winsNeeded: 2
  },
  {
    id: 4,
    name: 'Kluge Eule',
    shortName: 'Stufe 4 · Kluge Eule',
    badge: '🦉',
    sticker: '🦉',
    stickerName: 'Eulen-Meister',
    opponentName: 'Tiki',
    desc: 'Knifflig – Tiki denkt schon 2 Züge voraus!',
    mode: 'bot',
    aiLevel: 4,
    winsNeeded: 2
  },
  {
    id: 5,
    name: 'Großer Drache',
    shortName: 'Stufe 5 · Großer Drache',
    badge: '🐉',
    sticker: '🐉',
    stickerName: 'Drachen-Champion',
    opponentName: 'Drako',
    desc: 'Profi – Drako ist ein richtig starker Gegner!',
    mode: 'bot',
    aiLevel: 5,
    winsNeeded: 2
  },
  {
    id: 6,
    name: 'Zu zweit!',
    shortName: 'Stufe 6 · Zu zweit!',
    badge: '🤝',
    sticker: '🤝',
    stickerName: 'Team-Spieler',
    opponentName: 'Gelb',
    desc: 'Rot gegen Gelb – gemeinsam an einem Gerät!',
    mode: '2p',
    aiLevel: 0,
    winsNeeded: 2
  }
];
