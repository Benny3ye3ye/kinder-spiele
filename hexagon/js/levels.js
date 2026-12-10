// 6 progressive Stufen für Erdbeer-Schatz! (Hexagon)

export const STORAGE_KEY = 'hexagon_progress_v1';

export const LEVELS = [
  {
    id: 1,
    name: 'Kleine Wiese',
    shortName: 'Stufe 1 · Kleine Wiese',
    badge: '🌼',
    sticker: '🍓',
    stickerName: 'Erdbeer-Finder',
    cols: 5,
    rows: 4,
    strawberries: 1,
    roundsNeeded: 3,
    desc: '5×4 Waben · 1 Erdbeere versteckt · 3 Runden'
  },
  {
    id: 2,
    name: 'Sonnen-Wabe',
    shortName: 'Stufe 2 · Sonnen-Wabe',
    badge: '☀️',
    sticker: '🐝',
    stickerName: 'Fleißige Biene',
    cols: 6,
    rows: 4,
    strawberries: 1,
    roundsNeeded: 3,
    desc: '6×4 Waben · 1 Erdbeere versteckt · 3 Runden'
  },
  {
    id: 3,
    name: 'Bienen-Garten',
    shortName: 'Stufe 3 · Bienen-Garten',
    badge: '🐝',
    sticker: '🌻',
    stickerName: 'Garten-Spürnase',
    cols: 7,
    rows: 5,
    strawberries: 1,
    roundsNeeded: 3,
    desc: '7×5 Waben · 1 Erdbeere versteckt · 3 Runden'
  },
  {
    id: 4,
    name: 'Zwei Erdbeeren!',
    shortName: 'Stufe 4 · Zwei Erdbeeren!',
    badge: '🍓',
    sticker: '🧺',
    stickerName: 'Beeren-Sammler',
    cols: 6,
    rows: 5,
    strawberries: 2,
    roundsNeeded: 3,
    desc: '6×5 Waben · 2 Erdbeeren finden! · 3 Runden'
  },
  {
    id: 5,
    name: 'Großes Feld',
    shortName: 'Stufe 5 · Großes Feld',
    badge: '🍯',
    sticker: '🍯',
    stickerName: 'Honig-Detektiv',
    cols: 8,
    rows: 5,
    strawberries: 1,
    roundsNeeded: 3,
    desc: '8×5 Waben · 1 Erdbeere im großen Feld · 3 Runden'
  },
  {
    id: 6,
    name: 'Erdbeer-Schatzsuche',
    shortName: 'Stufe 6 · Schatzsuche',
    badge: '👑',
    sticker: '👑',
    stickerName: 'Schatz-König',
    cols: 8,
    rows: 6,
    strawberries: 2,
    roundsNeeded: 3,
    desc: '8×6 Waben · 2 Erdbeeren im Riesen-Feld · 3 Runden'
  }
];
