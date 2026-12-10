// Pinguin-Pfad! – 6 Stufen × 4 geprüfte Arktis-Labyrinthe (24 Rätsel)
// Inspiriert von GCompris "programmingMaze"
//
// Karten-Legende:
//   '.' = Glitzerndes Arktis-Wasser (nicht begehbar)
//   'I' = Verschneite Eisscholle (begehbar)
//   'S' = Start-Eisscholle (Pingo startet hier in startDir)
//   'F' = Ziel-Eisscholle mit leckerem Goldfisch
//   '*' = Goldener Bonus-Stern auf Eisscholle (muss eingesammelt werden)
//   'G' = Iglu-Hindernis auf Eisscholle
//   'M' = Schneemann-Hindernis auf Eisscholle
//   'B' = Eisberg-Hindernis auf Eisscholle
//
// Richtungen: 0 = Ost (rechts), 1 = Süd (unten), 2 = West (links), 3 = Nord (oben)

export const DIR_E = 0;
export const DIR_S = 1;
export const DIR_W = 2;
export const DIR_N = 3;

export const LEVELS = [
  {
    id: 1,
    title: 'Erste Schritte',
    subtitle: 'Geradeaus zum Fisch',
    badge: '🐧',
    allowDouble: false,
    sticker: { emoji: '🐧', name: 'Pingo-Sticker' },
    tip: 'Tippe auf „Vor“, dann auf ▶ Los! So watschelt Pingo zum Fisch!',
    puzzles: [
      {
        startDir: DIR_E,
        maxSteps: 6,
        grid: [
          '.....',
          '.SIF.',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 6,
        grid: [
          '.....',
          '.SIIF',
          '.....'
        ]
      },
      {
        startDir: DIR_S,
        maxSteps: 6,
        grid: [
          '..S..',
          '..I..',
          '..I..',
          '..F..'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 7,
        grid: [
          '.....',
          'SIIIF',
          '.....'
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'Um die Ecke',
    subtitle: 'Erste Kurven drehen',
    badge: '🐟',
    allowDouble: false,
    sticker: { emoji: '🐟', name: 'Goldfisch-Sticker' },
    tip: 'Achtung, eine Kurve! Drehe Pingo erst nach links oder rechts.',
    puzzles: [
      {
        startDir: DIR_E,
        maxSteps: 8,
        grid: [
          '...F.',
          '...I.',
          '.SII.',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 8,
        grid: [
          '.....',
          '.SII.',
          '...I.',
          '...F.'
        ]
      },
      {
        startDir: DIR_S,
        maxSteps: 8,
        grid: [
          '.S...',
          '.I...',
          '.IIIF',
          '.....'
        ]
      },
      {
        startDir: DIR_W,
        maxSteps: 8,
        grid: [
          '.F...',
          '.I...',
          '.IIS.',
          '.....'
        ]
      }
    ]
  },
  {
    id: 3,
    title: 'Zick-Zack-Eis',
    subtitle: 'Zwei Kurven meistern',
    badge: '⛄',
    allowDouble: false,
    sticker: { emoji: '⛄', name: 'Schneemann-Sticker' },
    tip: 'Folge dem Zick-Zack-Eispfad Schritt für Schritt bis zum Fisch!',
    puzzles: [
      {
        // Inspiriert von GCompris Level 2
        startDir: DIR_E,
        maxSteps: 10,
        grid: [
          '..IF.',
          '..I..',
          '.SI..',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 11,
        grid: [
          'SII..',
          '..I..',
          '..IIF',
          '.....'
        ]
      },
      {
        startDir: DIR_N,
        maxSteps: 12,
        grid: [
          'IIII.',
          'I..I.',
          'S..F.',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 12,
        grid: [
          '.FII.',
          '...I.',
          'SIII.',
          '.....'
        ]
      }
    ]
  },
  {
    id: 4,
    title: 'Iglu-Slalom',
    subtitle: 'Um Iglus & Eisberge herum',
    badge: '🦭',
    allowDouble: false,
    sticker: { emoji: '🦭', name: 'Robben-Sticker' },
    tip: 'Iglus und Schneemänner versperren den Weg – watschel drum herum!',
    puzzles: [
      {
        startDir: DIR_E,
        maxSteps: 12,
        grid: [
          '..III',
          '.SIGI',
          '....F',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 14,
        grid: [
          '.....',
          'SI.II',
          '.IGIF',
          '.III.',
          '.....'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 14,
        grid: [
          '.IIII',
          'SI.BI',
          '.I..F',
          '.IIIM',
          '.....'
        ]
      },
      {
        startDir: DIR_S,
        maxSteps: 15,
        grid: [
          'SI...',
          'IMII.',
          'I.GI.',
          'III.F',
          '..III'
        ]
      }
    ]
  },
  {
    id: 5,
    title: 'Eis-Labyrinth',
    subtitle: 'Mit 2×-Turbo durchs Eis',
    badge: '❄️',
    allowDouble: true,
    sticker: { emoji: '❄️', name: 'Eiskristall-Sticker' },
    tip: 'Neu: Der lila 2×-Block macht zwei Schritte geradeaus auf einmal!',
    puzzles: [
      {
        startDir: DIR_E,
        maxSteps: 12,
        grid: [
          '......',
          'SIIII.',
          '....I.',
          '....I.',
          '....F.'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 15,
        grid: [
          'SIIIII',
          '..B..I',
          '..FIII',
          '.....M',
          '......'
        ]
      },
      {
        startDir: DIR_N,
        maxSteps: 18,
        grid: [
          'IIII..',
          'I.GI..',
          'I..III',
          'S..B.I',
          '.....F'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 16,
        grid: [
          '.IIIII',
          '.I.G.I',
          'SI.I.I',
          '...I.F',
          '...M..'
        ]
      }
    ]
  },
  {
    id: 6,
    title: 'Meister-Pfad',
    subtitle: 'Stern & Fisch einsammeln',
    badge: '👑',
    allowDouble: true,
    sticker: { emoji: '👑', name: 'Eiskönig-Krone' },
    tip: 'Sammle erst alle goldenen Sterne ⭐ ein und hol dir dann den Fisch!',
    puzzles: [
      {
        startDir: DIR_E,
        maxSteps: 12,
        grid: [
          '......',
          'SII*..',
          '...I..',
          '...IIF',
          '......'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 15,
        grid: [
          '..I*I.',
          '.SI.I.',
          '..IGI.',
          '....IF',
          '......'
        ]
      },
      {
        startDir: DIR_N,
        maxSteps: 16,
        grid: [
          'I*III.',
          'I.B.I.',
          'S...*.',
          '....I.',
          '....IF'
        ]
      },
      {
        startDir: DIR_E,
        maxSteps: 18,
        grid: [
          'SII*I.',
          '..G.I.',
          '.II*I.',
          '.I.B..',
          '.IIIF.'
        ]
      }
    ]
  }
];

export function parsePuzzle(puzzle) {
  const rows = puzzle.grid.length;
  const cols = puzzle.grid[0].length;
  let start = null;
  let fish = null;
  const stars = [];
  const tiles = [];

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const ch = puzzle.grid[r][c];
      let type = 'water';
      let starIndex = -1;
      if (ch === 'I') type = 'ice';
      else if (ch === 'S') {
        type = 'start';
        start = { x: c, y: r, dir: puzzle.startDir };
      } else if (ch === 'F') {
        type = 'fish';
        fish = { x: c, y: r };
      } else if (ch === '*') {
        type = 'star';
        starIndex = stars.length;
        stars.push({ x: c, y: r });
      } else if (ch === 'G') type = 'igloo';
      else if (ch === 'M') type = 'snowman';
      else if (ch === 'B') type = 'iceberg';
      row.push({ x: c, y: r, ch, type, starIndex });
    }
    tiles.push(row);
  }

  return {
    rows,
    cols,
    start,
    fish,
    stars,
    tiles,
    maxSteps: puzzle.maxSteps
  };
}

export function isWalkable(parsed, x, y) {
  if (x < 0 || y < 0 || x >= parsed.cols || y >= parsed.rows) return false;
  const t = parsed.tiles[y][x].type;
  return t === 'ice' || t === 'start' || t === 'fish' || t === 'star';
}
