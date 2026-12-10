// 4×4 Sudoku Generator, Eindeutigkeits-Prüfer, Konflikt-Erkennung und kindgerechte Tipp-Logik

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isValidPlacement(grid, r, c, val) {
  for (let i = 0; i < 4; i++) {
    if (i !== c && grid[r][i] === val) return false;
    if (i !== r && grid[i][c] === val) return false;
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 2) * 2;
  for (let dr = 0; dr < 2; dr++) {
    for (let dc = 0; dc < 2; dc++) {
      const rr = br + dr;
      const cc = bc + dc;
      if ((rr !== r || cc !== c) && grid[rr][cc] === val) return false;
    }
  }
  return true;
}

export function countSolutions(grid, limit = 2) {
  const copy = grid.map((row) => [...row]);
  let count = 0;

  function solve() {
    if (count >= limit) return;
    let bestR = -1;
    let bestC = -1;
    let bestOpts = null;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (copy[r][c] === 0) {
          const opts = [];
          for (let v = 1; v <= 4; v++) {
            if (isValidPlacement(copy, r, c, v)) opts.push(v);
          }
          if (opts.length === 0) return;
          if (!bestOpts || opts.length < bestOpts.length) {
            bestR = r;
            bestC = c;
            bestOpts = opts;
            if (opts.length === 1) break;
          }
        }
      }
      if (bestOpts && bestOpts.length === 1) break;
    }

    if (bestR === -1) {
      count++;
      return;
    }

    for (const v of bestOpts) {
      copy[bestR][bestC] = v;
      solve();
      copy[bestR][bestC] = 0;
      if (count >= limit) return;
    }
  }

  solve();
  return count;
}

function generateSolvedGrid() {
  const grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  function fill(pos) {
    if (pos === 16) return true;
    const r = Math.floor(pos / 4);
    const c = pos % 4;
    for (const v of shuffle([1, 2, 3, 4])) {
      if (isValidPlacement(grid, r, c, v)) {
        grid[r][c] = v;
        if (fill(pos + 1)) return true;
        grid[r][c] = 0;
      }
    }
    return false;
  }
  fill(0);
  return grid;
}

// Erzeugt ein garantiert eindeutig lösbares 4×4-Sudoku mit möglichst genau `targetBlanks` leeren Feldern
export function generatePuzzle(targetBlanks = 6) {
  const clamped = Math.max(2, Math.min(11, targetBlanks));
  let best = null;

  for (let attempt = 0; attempt < 24; attempt++) {
    const solution = generateSolvedGrid();
    const puzzle = solution.map((row) => [...row]);
    const cells = shuffle(Array.from({ length: 16 }, (_, i) => i));
    let removed = 0;

    for (const idx of cells) {
      if (removed >= clamped) break;
      const r = Math.floor(idx / 4);
      const c = idx % 4;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        removed++;
      } else {
        puzzle[r][c] = backup;
      }
    }

    if (removed === clamped) {
      return { puzzle, solution };
    }
    if (!best || removed > best.removed) {
      best = { puzzle, solution, removed };
    }
  }

  return { puzzle: best.puzzle, solution: best.solution };
}

// Findet alle Konflikte für das aktuelle Spielfeld
export function findConflicts(grid) {
  const conflicts = new Set();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = grid[r][c];
      if (!val) continue;
      if (!isValidPlacement(grid, r, c, val)) {
        conflicts.add(`${r}-${c}`);
      }
    }
  }
  return conflicts;
}

// Prüft, warum ein Konflikt an (r, c) mit `val` besteht (für freundliche Kinder-Rückmeldung)
export function describeConflict(grid, r, c, val) {
  for (let i = 0; i < 4; i++) {
    if (i !== c && grid[r][i] === val) return 'row';
  }
  for (let i = 0; i < 4; i++) {
    if (i !== r && grid[i][c] === val) return 'col';
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 2) * 2;
  for (let dr = 0; dr < 2; dr++) {
    for (let dc = 0; dc < 2; dc++) {
      const rr = br + dr;
      const cc = bc + dc;
      if ((rr !== r || cc !== c) && grid[rr][cc] === val) return 'box';
    }
  }
  return null;
}

export function isSolved(grid, solution) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return false;
      if (!isValidPlacement(grid, r, c, grid[r][c])) return false;
      if (solution && grid[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

// Wählt das leichteste noch offene Feld (oder ein falsches Feld) als Tipp
export function findBestHint(grid, given, solution) {
  // 1. Falls ein falsches Symbol gesetzt wurde, freundlich darauf hinweisen
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!given[r][c] && grid[r][c] !== 0 && grid[r][c] !== solution[r][c]) {
        return { r, c, value: solution[r][c], reason: 'fix' };
      }
    }
  }

  // 2. Leichtestes leeres Feld suchen (z. B. Zeile/Spalte/Box hat schon 3 verschiedene Symbole)
  let best = null;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] !== 0) continue;
      const rowFilled = grid[r].filter((v) => v > 0).length;
      const colFilled = [0, 1, 2, 3].filter((rr) => grid[rr][c] > 0).length;
      const br = Math.floor(r / 2) * 2;
      const bc = Math.floor(c / 2) * 2;
      let boxFilled = 0;
      for (let dr = 0; dr < 2; dr++) {
        for (let dc = 0; dc < 2; dc++) {
          if (grid[br + dr][bc + dc] > 0) boxFilled++;
        }
      }
      const score = Math.max(rowFilled, colFilled, boxFilled);
      const reason =
        rowFilled === 3 ? 'row' :
        colFilled === 3 ? 'col' :
        boxFilled === 3 ? 'box' : 'cell';

      if (!best || score > best.score) {
        best = { r, c, value: solution[r][c], reason, score };
      }
    }
  }
  return best;
}
