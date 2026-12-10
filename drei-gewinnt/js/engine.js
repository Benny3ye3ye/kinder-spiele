// Reine Tic-Tac-Toe-Engine & KI (Stufen 1–5 inkl. perfektem Minimax)

export const EMPTY = 0;
export const P1 = 1; // X (Kind / Rot-Koralle)
export const P2 = 2; // O (Bot oder Spieler 2 / Gelb-Blau)

export const WIN_LINES = [
  [0, 1, 2], // Reihe 1
  [3, 4, 5], // Reihe 2
  [6, 7, 8], // Reihe 3
  [0, 3, 6], // Spalte 1
  [1, 4, 7], // Spalte 2
  [2, 5, 8], // Spalte 3
  [0, 4, 8], // Diagonale ↘
  [2, 4, 6]  // Diagonale ↙
];

export function createBoard() {
  return Array(9).fill(EMPTY);
}

export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === EMPTY) moves.push(i);
  }
  return moves;
}

export function checkWin(board) {
  for (let i = 0; i < WIN_LINES.length; i++) {
    const [a, b, c] = WIN_LINES[i];
    if (board[a] !== EMPTY && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: [a, b, c],
        lineIndex: i
      };
    }
  }
  return null;
}

export function isBoardFull(board) {
  for (let i = 0; i < 9; i++) {
    if (board[i] === EMPTY) return false;
  }
  return true;
}

function findImmediateWin(board, player) {
  for (const [a, b, c] of WIN_LINES) {
    const vals = [board[a], board[b], board[c]];
    const playerCount = vals.filter((v) => v === player).length;
    const emptyCount = vals.filter((v) => v === EMPTY).length;
    if (playerCount === 2 && emptyCount === 1) {
      if (board[a] === EMPTY) return a;
      if (board[b] === EMPTY) return b;
      return c;
    }
  }
  return -1;
}

function minimaxScore(board, currentPlayer, maximizingPlayer, depth, alpha, beta) {
  const win = checkWin(board);
  if (win) {
    return win.winner === maximizingPlayer ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  const nextPlayer = currentPlayer === P1 ? P2 : P1;
  if (currentPlayer === maximizingPlayer) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== EMPTY) continue;
      board[i] = currentPlayer;
      const score = minimaxScore(board, nextPlayer, maximizingPlayer, depth + 1, alpha, beta);
      board[i] = EMPTY;
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== EMPTY) continue;
      board[i] = currentPlayer;
      const score = minimaxScore(board, nextPlayer, maximizingPlayer, depth + 1, alpha, beta);
      board[i] = EMPTY;
      if (score < best) best = score;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function scoreMovesMinimax(board, player) {
  const copy = board.slice();
  const opponent = player === P1 ? P2 : P1;
  const moves = getAvailableMoves(copy);
  const scored = [];

  for (const idx of moves) {
    copy[idx] = player;
    const score = minimaxScore(copy, opponent, player, 0, -Infinity, Infinity);
    copy[idx] = EMPTY;
    scored.push({ index: idx, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

function pickRandom(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Wählt den Bot-Zug (P2) passend zur KI-Stufe (1–5).
 */
export function chooseBotMove(board, aiLevel = 3, rng = Math.random) {
  if (checkWin(board) || isBoardFull(board)) return -1;
  const moves = getAvailableMoves(board);
  if (moves.length === 0) return -1;

  // Stufe 1: Baby-Küken Pieps – spielt zufällig und lässt Kinder gern gewinnen
  if (aiLevel <= 1) {
    const winMove = findImmediateWin(board, P2);
    const nonWinning = moves.filter((m) => m !== winMove);
    if (nonWinning.length > 0 && rng() < 0.75) {
      return pickRandom(nonWinning, rng);
    }
    return pickRandom(moves, rng);
  }

  // Stufe 2: Kleiner Hase Hoppel – nimmt manchmal Siege, blockt gelegentlich
  if (aiLevel === 2) {
    const winMove = findImmediateWin(board, P2);
    if (winMove !== -1 && rng() < 0.65) return winMove;

    const blockMove = findImmediateWin(board, P1);
    if (blockMove !== -1 && rng() < 0.42) return blockMove;

    return pickRandom(moves, rng);
  }

  // Stufe 3: Schlauer Bär Brummi – nimmt immer direkte Siege & blockt direkte 2er
  if (aiLevel === 3) {
    const winMove = findImmediateWin(board, P2);
    if (winMove !== -1) return winMove;

    const blockMove = findImmediateWin(board, P1);
    if (blockMove !== -1) return blockMove;

    if (board[4] === EMPTY && rng() < 0.55) return 4;
    return pickRandom(moves, rng);
  }

  // Stufe 4: Kluge Katze Mimi – starkes Minimax mit kleiner Fehlerchance auf nicht-erzwungenen Zügen
  if (aiLevel === 4) {
    const winMove = findImmediateWin(board, P2);
    if (winMove !== -1) return winMove;

    const blockMove = findImmediateWin(board, P1);
    if (blockMove !== -1) return blockMove;

    const scored = scoreMovesMinimax(board, P2);
    const bestScore = scored[0].score;
    const optimal = scored.filter((m) => m.score === bestScore);
    const nonOptimal = scored.filter((m) => m.score < bestScore);

    if (nonOptimal.length > 0 && rng() < 0.28) {
      return pickRandom(nonOptimal, rng).index;
    }
    return pickRandom(optimal, rng).index;
  }

  // Stufe 5: Meister-Fuchs Fips – 100 % perfektes Minimax!
  const scored = scoreMovesMinimax(board, P2);
  const bestScore = scored[0].score;
  const optimal = scored.filter((m) => m.score === bestScore);
  // Bei gleicher Optimal-Bewertung Mitte/Ecken leicht bevorzugen, aber abwechslungsreich bleiben
  return pickRandom(optimal, rng).index;
}

/**
 * Taktischer Tipp für das Kind (Sieg -> Block -> optimaler Minimax-Zug).
 */
export function findBestHint(board, player = P1) {
  if (checkWin(board) || isBoardFull(board)) return null;
  const moves = getAvailableMoves(board);
  if (moves.length === 0) return null;

  const opponent = player === P1 ? P2 : P1;

  const winMove = findImmediateWin(board, player);
  if (winMove !== -1) {
    return { index: winMove, reason: 'win' };
  }

  const blockMove = findImmediateWin(board, opponent);
  if (blockMove !== -1) {
    return { index: blockMove, reason: 'block' };
  }

  const scored = scoreMovesMinimax(board, player);
  const bestScore = scored[0].score;
  const optimal = scored.filter((m) => m.score === bestScore).map((m) => m.index);

  // Deterministische Priorität unter optimalen Zügen: Mitte, dann Ecken, dann Kanten
  const priority = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  const chosen = priority.find((idx) => optimal.includes(idx)) ?? optimal[0];

  return { index: chosen, reason: 'smart' };
}
