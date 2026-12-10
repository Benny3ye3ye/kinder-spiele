// Kanonische Tangram-Formen (exakte 45°-kompatible Geometrie auf 4x4-Tangram-Einheitsgitter)
// Klassisches 4x4-Tangram-Quadrat (Fläche = 16):
// - 2x triL (Großes Dreieck): Katheten = 2*√2, Hypotenuse = 4, Fläche = 4
// - 1x triM (Mittleres Dreieck): Katheten = 2, Hypotenuse = 2*√2, Fläche = 2
// - 2x triS (Kleines Dreieck): Katheten = √2, Hypotenuse = 2, Fläche = 1
// - 1x sq   (Quadrat): Seite = √2, Diagonale = 2, Fläche = 2
// - 1x para (Parallelogramm): lange Seite = 2, kurze Seite = √2, Höhe = 1, Fläche = 2

export const S = Math.SQRT2;
export const HS = Math.SQRT2 / 2;

export const SHAPE_DEFS = {
  triL: {
    id: 'triL',
    name: 'Großes Dreieck',
    symmetry: 360,
    canFlip: false,
    // rot=0: Spitze nach oben (0, -4/3), Hypotenuse unten (-2..+2, +2/3)
    vertices: [
      [-2, 2 / 3],
      [2, 2 / 3],
      [0, -4 / 3]
    ]
  },
  triM: {
    id: 'triM',
    name: 'Mittleres Dreieck',
    symmetry: 360,
    canFlip: false,
    // rot=0: Spitze nach oben (0, -2√2/3), Hypotenuse unten (-√2..+√2, +√2/3)
    vertices: [
      [-S, S / 3],
      [S, S / 3],
      [0, (-2 * S) / 3]
    ]
  },
  triS: {
    id: 'triS',
    name: 'Kleines Dreieck',
    symmetry: 360,
    canFlip: false,
    // rot=0: Spitze nach oben (0, -2/3), Hypotenuse unten (-1..+1, +1/3)
    vertices: [
      [-1, 1 / 3],
      [1, 1 / 3],
      [0, -2 / 3]
    ]
  },
  sq: {
    id: 'sq',
    name: 'Quadrat',
    symmetry: 90,
    canFlip: false,
    // rot=0: achsenparallel, Seite = √2
    vertices: [
      [-HS, -HS],
      [HS, -HS],
      [HS, HS],
      [-HS, HS]
    ]
  },
  para: {
    id: 'para',
    name: 'Parallelogramm',
    symmetry: 180,
    canFlip: true,
    // rot=0, flip=1: lehnt nach rechts (/___/), Basis = 2, Höhe = 1
    vertices: [
      [-1.5, 0.5],
      [0.5, 0.5],
      [1.5, -0.5],
      [-0.5, -0.5]
    ]
  }
};

// Warme Holz- & Filz-Farben (authentische Montessori-/Bilderbuch-Palette)
export const PIECE_PALETTE = {
  triL_0: { fill: '#FF6B6B', stroke: '#C93B3B', highlight: '#FFA3A3', name: 'rot' },
  triL_1: { fill: '#FFB703', stroke: '#C48100', highlight: '#FFD970', name: 'gelb' },
  triM_0: { fill: '#38BDF8', stroke: '#0284C7', highlight: '#8CE0FF', name: 'blau' },
  sq_0:   { fill: '#34D399', stroke: '#059669', highlight: '#86EFCE', name: 'grün' },
  para_0: { fill: '#A78BFA', stroke: '#7C3AED', highlight: '#D2C2FF', name: 'lila' },
  triS_0: { fill: '#FB923C', stroke: '#D95D0B', highlight: '#FFC48C', name: 'orange' },
  triS_1: { fill: '#F472B6', stroke: '#CE2A7E', highlight: '#FBAAD6', name: 'rosa' }
};

export function normalizeAngle(deg) {
  return ((Math.round(deg) % 360) + 360) % 360;
}

export function getLocalVertices(type, rot = 0, flip = 1) {
  const def = SHAPE_DEFS[type];
  const rad = (rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const f = def.canFlip && flip < 0 ? -1 : 1;

  const pts = def.vertices.map(([vx, vy]) => {
    const fx = vx * f;
    const fy = vy;
    return [
      fx * cos - fy * sin,
      fx * sin + fy * cos
    ];
  });

  // Bei Spiegelung Winding-Order beibehalten
  if (f < 0) pts.reverse();
  return pts;
}

export function getWorldVertices(type, x, y, rot = 0, flip = 1) {
  return getLocalVertices(type, rot, flip).map(([lx, ly]) => [lx + x, ly + y]);
}

export function pointsToSvgString(pts, scale = 1, offsetX = 0, offsetY = 0) {
  return pts
    .map(([px, py]) => `${(px * scale + offsetX).toFixed(2)},${(py * scale + offsetY).toFixed(2)}`)
    .join(' ');
}

export function doesOrientationMatch(type, rotA, flipA, rotB, flipB) {
  const def = SHAPE_DEFS[type];
  if (def.canFlip) {
    const fA = flipA < 0 ? -1 : 1;
    const fB = flipB < 0 ? -1 : 1;
    if (fA !== fB) return false;
  }
  const diff = normalizeAngle(rotA - rotB);
  return diff % def.symmetry === 0;
}

// Hilfsfunktion für exaktes Bauen von Figuren: setzt eine Ecke (vertexIdx) exakt auf (vx, vy)
export function placeVertex(type, rot, flip, vertexIdx, vx, vy) {
  const def = SHAPE_DEFS[type];
  const rad = (rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const f = def.canFlip && flip < 0 ? -1 : 1;
  const [rawX, rawY] = def.vertices[vertexIdx];
  const lx = rawX * f * cos - rawY * sin;
  const ly = rawX * f * sin + rawY * cos;
  return { type, x: vx - lx, y: vy - ly, rot: normalizeAngle(rot), flip: f };
}

// Berechnet exakte Bounding-Box einer Liste von Teilen
export function getPiecesBounds(pieces) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pieces) {
    for (const [vx, vy] of getWorldVertices(p.type, p.x, p.y, p.rot, p.flip ?? 1)) {
      if (vx < minX) minX = vx;
      if (vy < minY) minY = vy;
      if (vx > maxX) maxX = vx;
      if (vy > maxY) maxY = vy;
    }
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2
  };
}

// Zentriert eine Figur exakt um (0, 0) und weist Farben aus dem klassischen Set zu
export function normalizePuzzlePieces(rawPieces) {
  const bounds = getPiecesBounds(rawPieces);
  const counts = {};
  return rawPieces.map((p, idx) => {
    const c = counts[p.type] || 0;
    counts[p.type] = c + 1;
    const paletteKey = `${p.type}_${c}`;
    const palette = PIECE_PALETTE[paletteKey] || PIECE_PALETTE[`${p.type}_0`];
    return {
      slotId: idx,
      type: p.type,
      x: +(p.x - bounds.cx).toFixed(6),
      y: +(p.y - bounds.cy).toFixed(6),
      rot: normalizeAngle(p.rot),
      flip: SHAPE_DEFS[p.type].canFlip && (p.flip ?? 1) < 0 ? -1 : 1,
      palette
    };
  });
}
