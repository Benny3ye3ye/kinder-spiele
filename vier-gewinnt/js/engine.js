// Spiellogik, Gewinnerkennung, abgestufte Kinder-KI (Alpha-Beta Minimax) & Tipp-Engine für Vier gewinnt!

export const ROWS = 6;
export const COLS = 7;
export const EMPTY = 0;
export const P1 = 1; // Rot (Kind / Spieler 1)
export const P2 = 2; // Gelb (Bot / Spieler 2)

const CENTER_ORDER = [3, 2, 4, 1, 5, 0, 6];

export function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
}

export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

export function getDropRow(board, col) {
  if (col < 0 || col >= COLS) return -1;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === EMPTY) return r;
  }
  return -1;
}

export function getValidCols(board) {
  const cols = [];
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === EMPTY) cols.push(c);
  }
  return cols;
}

export function isBoardFull(board) {
  return getValidCols(board).length === 0;
}

// Gibt { winner, cells: [{r, c}, ...] } zurück oder null
export function checkWin(board) {
  const dirs = [
    [0, 1],  // waagerecht
    [1, 0],  // senkrecht
    [1, 1],  // diagonal runter-rechts
    [1, -1]  // diagonal runter-links
  ];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (p === EMPTY) continue;
      for (const [dr, dc] of dirs) {
        const line = [{ r, c }];
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === p) {
          line.push({ r: nr, c: nc });
          nr += dr;
          nc += dc;
        }
        if (line.length >= 4) {
          return { winner: p, cells: line };
        }
      }
    }
  }
  return null;
}

function findImmediateWin(board, player) {
  for (const col of CENTER_ORDER) {
    const r = getDropRow(board, col);
    if (r === -1) continue;
    board[r][col] = player;
    const win = checkWin(board);
    board[r][col] = EMPTY;
    if (win && win.winner === player) return col;
  }
  return -1;
}

function scoreWindow(cells, aiPlayer) {
  const opp = aiPlayer === P1 ? P2 : P1;
  let aiCount = 0;
  let oppCount = 0;
  let emptyCount = 0;
  for (const v of cells) {
    if (v === aiPlayer) aiCount++;
    else if (v === opp) oppCount++;
    else emptyCount++;
  }
  if (aiCount === 4) return 10000;
  if (oppCount === 4) return -10000;
  if (aiCount === 3 && emptyCount === 1) return 14;
  if (aiCount === 2 && emptyCount === 2) return 4;
  if (oppCount === 3 && emptyCount === 1) return -18;
  if (oppCount === 2 && emptyCount === 2) return -3;
  return 0;
}

function evaluateBoard(board, aiPlayer) {
  let score = 0;

  // Mitte bevorzugen
  for (let r = 0; r < ROWS; r++) {
    if (board[r][3] === aiPlayer) score += 5;
    else if (board[r][3] !== EMPTY) score -= 4;
  }

  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], aiPlayer);
    }
  }
  // Vertikal
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      score += scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], aiPlayer);
    }
  }
  // Diagonal \
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]], aiPlayer);
    }
  }
  // Diagonal /
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([board[r][c], board[r - 1][c + 1], board[r - 2][c + 2], board[r - 3][c + 3]], aiPlayer);
    }
  }

  return score;
}

function minimax(board, depth, alpha, beta, maximizing, aiPlayer) {
  const opp = aiPlayer === P1 ? P2 : P1;
  const win = checkWin(board);
  if (win) {
    if (win.winner === aiPlayer) return { col: -1, score: 100000 + depth };
    return { col: -1, score: -100000 - depth };
  }
  const validCols = CENTER_ORDER.filter((c) => board[0][c] === EMPTY);
  if (validCols.length === 0) return { col: -1, score: 0 };
  if (depth === 0) return { col: -1, score: evaluateBoard(board, aiPlayer) };

  if (maximizing) {
    let bestScore = -Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const r = getDropRow(board, col);
      board[r][col] = aiPlayer;
      const res = minimax(board, depth - 1, alpha, beta, false, aiPlayer);
      board[r][col] = EMPTY;
      if (res.score > bestScore) {
        bestScore = res.score;
        bestCol = col;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  } else {
    let bestScore = Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const r = getDropRow(board, col);
      board[r][col] = opp;
      const res = minimax(board, depth - 1, alpha, beta, true, aiPlayer);
      board[r][col] = EMPTY;
      if (res.score < bestScore) {
        bestScore = res.score;
        bestCol = col;
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  }
}

export function chooseBotMove(board, aiLevel = 1) {
  const valid = getValidCols(board);
  if (valid.length === 0) return -1;

  const copy = cloneBoard(board);
  const myWin = findImmediateWin(copy, P2);
  const blockWin = findImmediateWin(copy, P1);

  // Stufe 1: Baby-Pinguin – fast rein zufällig, lässt das Kind gewinnen
  if (aiLevel === 1) {
    if (myWin !== -1 && Math.random() < 0.35) return myWin;
    if (blockWin !== -1 && Math.random() < 0.2) return blockWin;
    return valid[Math.floor(Math.random() * valid.length)];
  }

  // Stufe 2: Kleiner Fuchs – nimmt eigene Siege oft, blockt manchmal
  if (aiLevel === 2) {
    if (myWin !== -1 && Math.random() < 0.75) return myWin;
    if (blockWin !== -1 && Math.random() < 0.5) return blockWin;
    if (Math.random() < 0.45) {
      return minimax(copy, 1, -Infinity, Infinity, true, P2).col;
    }
    return valid[Math.floor(Math.random() * valid.length)];
  }

  // Stufe 3: Schlauer Waschbär – nimmt immer direkte Siege & blockt immer direkte 3er
  if (aiLevel === 3) {
    if (myWin !== -1) return myWin;
    if (blockWin !== -1) return blockWin;
    if (Math.random() < 0.3) {
      return valid[Math.floor(Math.random() * valid.length)];
    }
    return minimax(copy, 2, -Infinity, Infinity, true, P2).col;
  }

  // Stufe 4: Kluge Eule – Minimax Tiefe 3 mit leichter Abwechslung
  if (aiLevel === 4) {
    if (myWin !== -1) return myWin;
    if (blockWin !== -1) return blockWin;
    if (Math.random() < 0.14) {
      return minimax(copy, 1, -Infinity, Infinity, true, P2).col;
    }
    return minimax(copy, 3, -Infinity, Infinity, true, P2).col;
  }

  // Stufe 5: Großer Drache – starkes Alpha-Beta Minimax Tiefe 4
  if (myWin !== -1) return myWin;
  if (blockWin !== -1) return blockWin;
  return minimax(copy, 4, -Infinity, Infinity, true, P2).col;
}

// Kindgerechter Tipp für den aktuell spielenden Menschen
export function findBestHint(board, player) {
  const valid = getValidCols(board);
  if (valid.length === 0) return null;

  const opp = player === P1 ? P2 : P1;
  const copy = cloneBoard(board);

  const winCol = findImmediateWin(copy, player);
  if (winCol !== -1) {
    return { col: winCol, reason: 'win' };
  }

  const blockCol = findImmediateWin(copy, opp);
  if (blockCol !== -1) {
    return { col: blockCol, reason: 'block' };
  }

  const best = minimax(copy, 3, -Infinity, Infinity, true, player);
  return { col: best.col !== -1 ? best.col : valid[0], reason: 'smart' };
}
