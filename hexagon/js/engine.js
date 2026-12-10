// Reine Hex-Logik für Erdbeer-Schatz! (Pointy-Top, Odd-R Offset-Koordinaten)

export const HEAT_LEVELS = {
  0: {
    tier: 0,
    key: 'strawberry',
    color: '#EC4899',
    stroke: '#BE185D',
    label: 'Erdbeere!',
    message: 'Juhu! Du hast eine Erdbeere gefunden! 🍓'
  },
  1: {
    tier: 1,
    key: 'hot',
    color: '#EF4444',
    stroke: '#B91C1C',
    label: 'Ganz heiß!',
    message: 'Ganz heiß! Direkt daneben!'
  },
  2: {
    tier: 2,
    key: 'warm',
    color: '#F97316',
    stroke: '#C2410C',
    label: 'Warm',
    message: 'Warm! Schon sehr nah!'
  },
  3: {
    tier: 3,
    key: 'lukewarm',
    color: '#FACC15',
    stroke: '#CA8A04',
    label: 'Lauwarm',
    message: 'Lauwarm – gute Richtung!'
  },
  4: {
    tier: 4,
    key: 'cool',
    color: '#14B8A6',
    stroke: '#0F766E',
    label: 'Kühl',
    message: 'Kühl – such etwas weiter weg!'
  },
  5: {
    tier: 5,
    key: 'cold',
    color: '#3B82F6',
    stroke: '#1D4ED8',
    label: 'Eiskalt',
    message: 'Eiskalt! Ganz weit weg!'
  }
};

/**
 * Konvertiert Odd-R Offset-Koordinaten (row, col) in Würfelkoordinaten (x, y, z)
 * mit der Invariante x + y + z === 0.
 */
export function offsetToCube(row, col) {
  const x = col - ((row - (row & 1)) / 2);
  const z = row;
  const y = -x - z;
  return { x, y, z };
}

function toCube(coord) {
  if (
    coord &&
    typeof coord.x === 'number' &&
    typeof coord.y === 'number' &&
    typeof coord.z === 'number'
  ) {
    return coord;
  }
  const row = coord.row !== undefined ? coord.row : coord.r;
  const col = coord.col !== undefined ? coord.col : coord.c;
  return offsetToCube(row, col);
}

/**
 * Exakte Hex-Gitter-Distanz zwischen zwei Feldern (akzeptiert {row, col}, {r, c} oder {x, y, z}).
 */
export function hexDistance(a, b) {
  const ca = toCube(a);
  const cb = toCube(b);
  return Math.max(
    Math.abs(ca.x - cb.x),
    Math.abs(ca.y - cb.y),
    Math.abs(ca.z - cb.z)
  );
}

/**
 * Gibt Farbe & Kinder-Text zur Hex-Distanz zurück.
 */
export function getHeatLevel(distance) {
  if (distance <= 0) return { ...HEAT_LEVELS[0] };
  if (distance === 1) return { ...HEAT_LEVELS[1] };
  if (distance === 2) return { ...HEAT_LEVELS[2] };
  if (distance === 3) return { ...HEAT_LEVELS[3] };
  if (distance === 4) return { ...HEAT_LEVELS[4] };
  return { ...HEAT_LEVELS[5] };
}

/**
 * Berechnet den kürzesten Hex-Abstand eines Felds zur nächsten noch unentdeckten Erdbeere.
 */
export function getNearestStrawberryDistance(board, row, col) {
  const unfound = board.cells.filter((cell) => cell.isStrawberry && !cell.found);
  if (unfound.length === 0) return 0;
  let best = Infinity;
  const origin = { row, col };
  for (const berry of unfound) {
    const d = hexDistance(origin, berry);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Erzeugt ein neues Hex-Wabenfeld mit zufällig versteckten Erdbeeren.
 */
export function createHexBoard(cols, rows, strawberryCount = 1, rng = Math.random) {
  const total = cols * rows;
  const count = Math.max(1, Math.min(total, strawberryCount));
  const cells = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push({
        id: row * cols + col,
        row,
        col,
        revealed: false,
        isStrawberry: false,
        found: false,
        distance: null,
        heat: null
      });
    }
  }

  // Zufällige Indizes ohne Zurücklegen wählen
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const strawberryIds = indices.slice(0, count);
  for (const id of strawberryIds) {
    cells[id].isStrawberry = true;
  }

  return {
    cols,
    rows,
    strawberryCount: count,
    cells,
    tries: 0,
    foundCount: 0,
    won: false
  };
}

/**
 * Aktualisiert die Temperatur-Farben bereits aufgedeckter Leer-Waben
 * (nützlich, nachdem in 2-Erdbeer-Stufen die erste Erdbeere gefunden wurde).
 */
function refreshRevealedHeat(board) {
  for (const cell of board.cells) {
    if (cell.revealed && !cell.isStrawberry) {
      const dist = getNearestStrawberryDistance(board, cell.row, cell.col);
      cell.distance = dist;
      cell.heat = getHeatLevel(dist);
    }
  }
}

/**
 * Deckt die Wabe an (row, col) auf und liefert Distanz, Temperatur und Gewinnstatus zurück.
 */
export function revealHex(board, row, col) {
  if (row < 0 || row >= board.rows || col < 0 || col >= board.cols) {
    return {
      invalid: true,
      alreadyRevealed: false,
      cell: null,
      foundStrawberry: false,
      won: board.won,
      distance: null,
      heat: null,
      refreshed: false
    };
  }

  const cell = board.cells[row * board.cols + col];
  if (cell.revealed || board.won) {
    return {
      invalid: false,
      alreadyRevealed: true,
      cell,
      foundStrawberry: false,
      won: board.won,
      distance: cell.distance,
      heat: cell.heat,
      refreshed: false
    };
  }

  board.tries += 1;
  cell.revealed = true;

  if (cell.isStrawberry) {
    cell.found = true;
    cell.distance = 0;
    cell.heat = getHeatLevel(0);
    board.foundCount += 1;
    board.won = board.foundCount >= board.strawberryCount;

    let refreshed = false;
    if (!board.won) {
      refreshRevealedHeat(board);
      refreshed = true;
    }

    return {
      invalid: false,
      alreadyRevealed: false,
      cell,
      foundStrawberry: true,
      won: board.won,
      distance: 0,
      heat: cell.heat,
      refreshed
    };
  }

  const dist = getNearestStrawberryDistance(board, row, col);
  cell.distance = dist;
  cell.heat = getHeatLevel(dist);

  return {
    invalid: false,
    alreadyRevealed: false,
    cell,
    foundStrawberry: false,
    won: false,
    distance: dist,
    heat: cell.heat,
    refreshed: false
  };
}

/**
 * Findet eine hilfreiche, unaufgedeckte Tipp-Wabe:
 * - Falls bereits eine glühend rote Wabe (Distanz 1) aufgedeckt ist:
 *   wählt einen ihrer unaufgedeckten 6 Nachbarn (bevorzugt die Erdbeere selbst).
 * - Sonst wählt sie eine unaufgedeckte Wabe, die näher an einer noch versteckten
 *   Erdbeere liegt als die bisher wärmste aufgedeckte Wabe.
 */
export function findBestHint(board) {
  if (board.won) return null;

  const unrevealed = board.cells.filter((cell) => !cell.revealed);
  if (unrevealed.length === 0) return null;

  const revealedHot = board.cells.filter(
    (cell) => cell.revealed && !cell.isStrawberry && cell.distance === 1
  );

  // 1. Wenn bereits eine rote (Distanz-1) Wabe sichtbar ist, einen der 6 Nachbarn wählen
  if (revealedHot.length > 0) {
    const hotNeighbors = unrevealed.filter((candidate) =>
      revealedHot.some((hot) => hexDistance(candidate, hot) === 1)
    );
    if (hotNeighbors.length > 0) {
      // Die echte Erdbeere unter den Nachbarn bevorzugen, damit der Tipp sicher hilft
      const berryNeighbor = hotNeighbors.find((c) => c.isStrawberry && !c.found);
      const chosen = berryNeighbor || hotNeighbors[0];
      return {
        id: chosen.id,
        row: chosen.row,
        col: chosen.col,
        distance: getNearestStrawberryDistance(board, chosen.row, chosen.col),
        reason: 'neighbor_of_hot'
      };
    }
  }

  const revealedClues = board.cells.filter(
    (cell) => cell.revealed && !cell.isStrawberry && typeof cell.distance === 'number'
  );

  // 2. Noch keine Wabe aufgedeckt: eine warme Wabe (Distanz 2, oder 1 bei kleinem Feld) vorschlagen
  if (revealedClues.length === 0) {
    const scored = unrevealed
      .map((cell) => ({
        cell,
        dist: getNearestStrawberryDistance(board, cell.row, cell.col)
      }))
      .filter((item) => item.dist > 0);

    const target =
      scored.find((item) => item.dist === 2) ||
      scored.find((item) => item.dist === 1) ||
      scored.sort((a, b) => a.dist - b.dist)[0];

    if (target) {
      return {
        id: target.cell.id,
        row: target.cell.row,
        col: target.cell.col,
        distance: target.dist,
        reason: 'start'
      };
    }
  }

  // 3. Eine Wabe wählen, die strikt näher ist als der bisher beste Hinweis
  const bestRevealedDist = Math.min(...revealedClues.map((c) => c.distance));
  const scoredAll = unrevealed.map((cell) => ({
    cell,
    dist: getNearestStrawberryDistance(board, cell.row, cell.col)
  }));

  const strictlyCloserNonBerry = scoredAll
    .filter((item) => item.dist > 0 && item.dist < bestRevealedDist)
    .sort((a, b) => {
      // Bevorzuge genau 1 Schritt näher (z. B. von 3 -> 2 oder 2 -> 1), damit das Suchen spannend bleibt
      const desired = Math.max(1, bestRevealedDist - 1);
      const da = Math.abs(a.dist - desired);
      const db = Math.abs(b.dist - desired);
      if (da !== db) return da - db;
      return a.dist - b.dist;
    });

  if (strictlyCloserNonBerry.length > 0) {
    const pick = strictlyCloserNonBerry[0];
    return {
      id: pick.cell.id,
      row: pick.cell.row,
      col: pick.cell.col,
      distance: pick.dist,
      reason: 'closer'
    };
  }

  // Fallback: unaufgedeckte Erdbeere oder nächste unaufgedeckte Wabe
  scoredAll.sort((a, b) => a.dist - b.dist);
  const fallback = scoredAll[0];
  return {
    id: fallback.cell.id,
    row: fallback.cell.row,
    col: fallback.cell.col,
    distance: fallback.dist,
    reason: 'closer'
  };
}
