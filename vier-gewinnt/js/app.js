import { LEVELS } from './levels.js';
import {
  ROWS,
  COLS,
  EMPTY,
  P1,
  P2,
  createBoard,
  getDropRow,
  isBoardFull,
  checkWin,
  chooseBotMove,
  findBestHint
} from './engine.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'vier_gewinnt_progress_v1';

const dom = {
  btnLevels: document.getElementById('btn-levels'),
  btnCloseLevels: document.getElementById('btn-close-levels'),
  modalLevels: document.getElementById('modal-levels'),
  levelsGrid: document.getElementById('levels-grid'),
  levelBadge: document.getElementById('level-badge'),
  levelName: document.getElementById('level-name'),
  starsBar: document.getElementById('stars-bar'),
  btnInstall: document.getElementById('btn-install'),
  btnStickers: document.getElementById('btn-stickers'),
  stickerCount: document.getElementById('sticker-count'),
  modalStickers: document.getElementById('modal-stickers'),
  stickersGrid: document.getElementById('stickers-grid'),
  btnCloseStickers: document.getElementById('btn-close-stickers'),
  btnResetProgress: document.getElementById('btn-reset-progress'),
  btnSound: document.getElementById('btn-sound'),
  soundIconOn: document.getElementById('sound-icon-on'),
  soundIconOff: document.getElementById('sound-icon-off'),
  colHeaders: document.getElementById('col-headers'),
  connectGrid: document.getElementById('connect-grid'),
  pillP1: document.getElementById('pill-p1'),
  pillP2: document.getElementById('pill-p2'),
  p1Name: document.getElementById('p1-name'),
  p2Name: document.getElementById('p2-name'),
  statusPill: document.getElementById('status-pill'),
  btnUndo: document.getElementById('btn-undo'),
  btnHint: document.getElementById('btn-hint'),
  btnNewGame: document.getElementById('btn-new-game'),
  modalVictory: document.getElementById('modal-victory'),
  victorySticker: document.getElementById('victory-sticker'),
  victoryTitle: document.getElementById('victory-title'),
  victoryText: document.getElementById('victory-text'),
  btnReplayLevel: document.getElementById('btn-replay-level'),
  btnNextLevel: document.getElementById('btn-next-level'),
  confettiCanvas: document.getElementById('confetti-canvas')
};

const confetti = new ConfettiOverlay(dom.confettiCanvas);

const state = {
  levelIndex: 0,
  winsInLevel: 0,
  board: createBoard(),
  turn: P1,
  botThinking: false,
  gameOver: false,
  starEarnedThisRound: false,
  winCells: [],
  lastMove: null, // { r, c, player }
  history: [],    // stack of { r, c, player }
  hoverCol: -1,
  hintCol: -1,
  botTimerId: null,
  unlockedStickers: [],
  muted: false
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.unlockedStickers)) {
      state.unlockedStickers = data.unlockedStickers;
    }
    if (typeof data.muted === 'boolean') {
      state.muted = data.muted;
      sound.setMuted(state.muted);
    }
    if (typeof data.lastLevel === 'number' && data.lastLevel >= 0 && data.lastLevel < LEVELS.length) {
      state.levelIndex = data.lastLevel;
    }
  } catch {}
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedStickers: state.unlockedStickers,
      muted: state.muted,
      lastLevel: state.levelIndex
    }));
  } catch {}
}

function currentLevel() {
  return LEVELS[state.levelIndex];
}

function setStatus(text, tone = '') {
  dom.statusPill.textContent = text;
  dom.statusPill.classList.remove('good', 'warn');
  if (tone) dom.statusPill.classList.add(tone);
}

function updateSoundUi() {
  dom.btnSound.setAttribute('aria-pressed', String(state.muted));
  dom.soundIconOn.classList.toggle('hidden', state.muted);
  dom.soundIconOff.classList.toggle('hidden', !state.muted);
}

function updateStickerBadge() {
  dom.stickerCount.textContent = `${state.unlockedStickers.length}/${LEVELS.length}`;
}

function renderStars(justEarnedIndex = -1) {
  const lvl = currentLevel();
  dom.starsBar.innerHTML = '';
  for (let i = 0; i < lvl.winsNeeded; i++) {
    const slot = document.createElement('span');
    slot.className = 'star-slot' + (i < state.winsInLevel ? ' earned' : '') + (i === justEarnedIndex ? ' just-earned' : '');
    slot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="star-shape" points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4" stroke-linejoin="round"/></svg>`;
    dom.starsBar.appendChild(slot);
  }
}

function updateTurnPills() {
  const lvl = currentLevel();
  dom.p1Name.textContent = lvl.mode === '2p' ? 'Rot' : 'Du';
  dom.p2Name.textContent = lvl.mode === '2p' ? 'Gelb' : `${lvl.opponentName} ${lvl.badge}`;
  dom.pillP1.classList.toggle('active', !state.gameOver && state.turn === P1);
  dom.pillP2.classList.toggle('active', !state.gameOver && state.turn === P2);

  dom.btnUndo.disabled = state.botThinking || state.history.length === 0 || state.starEarnedThisRound;
  dom.btnHint.disabled = state.botThinking || state.gameOver || (lvl.mode === 'bot' && state.turn !== P1);
}

function isWinCell(r, c) {
  return state.winCells.some((cell) => cell.r === r && cell.c === c);
}

function renderBoard() {
  const turnClass = state.turn === P1 ? 'turn-p1' : 'turn-p2';

  // Spalten-Köpfe (1..7)
  dom.colHeaders.innerHTML = '';
  for (let c = 0; c < COLS; c++) {
    const full = getDropRow(state.board, c) === -1;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `col-header-btn ${turnClass}` +
      (state.hoverCol === c ? ' col-hover' : '') +
      (state.hintCol === c ? ' hint-col' : '');
    btn.disabled = full || state.gameOver || state.botThinking;
    btn.setAttribute('aria-label', `Stein in Spalte ${c + 1} werfen`);
    btn.textContent = state.hintCol === c ? `▼ ${c + 1}` : `${c + 1}`;
    btn.addEventListener('mouseenter', () => setHoverCol(c));
    btn.addEventListener('mouseleave', () => setHoverCol(-1));
    btn.addEventListener('click', () => handleColumnClick(c));
    dom.colHeaders.appendChild(btn);
  }

  // 6×7 Spielfeld
  dom.connectGrid.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'slot-btn' +
        (state.hoverCol === c && !state.gameOver && !state.botThinking ? ' col-hover' : '') +
        (state.hintCol === c ? ' hint-col' : '');
      cell.setAttribute('aria-label', `Reihe ${r + 1}, Spalte ${c + 1}`);
      cell.addEventListener('mouseenter', () => setHoverCol(c));
      cell.addEventListener('mouseleave', () => setHoverCol(-1));
      cell.addEventListener('click', () => handleColumnClick(c));

      const val = state.board[r][c];
      if (val !== EMPTY) {
        const chip = document.createElement('span');
        chip.className = 'chip ' + (val === P1 ? 'p1' : 'p2');
        if (state.lastMove && state.lastMove.r === r && state.lastMove.c === c) {
          chip.classList.add('dropping');
          chip.style.setProperty('--drop-rows', String(r + 1));
          chip.style.setProperty('--drop-dur', `${(0.18 + r * 0.042).toFixed(2)}s`);
        }
        if (isWinCell(r, c)) {
          chip.classList.add('win-chip');
        }
        cell.appendChild(chip);
      }

      dom.connectGrid.appendChild(cell);
    }
  }

  updateTurnPills();
}

function setHoverCol(col) {
  if (state.hoverCol === col) return;
  state.hoverCol = col;
  const headers = dom.colHeaders.children;
  for (let c = 0; c < COLS; c++) {
    if (headers[c]) headers[c].classList.toggle('col-hover', c === col);
  }
  const slots = dom.connectGrid.children;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const el = slots[r * COLS + c];
      if (el) el.classList.toggle('col-hover', c === col && !state.gameOver && !state.botThinking);
    }
  }
}

function clearBotTimer() {
  if (state.botTimerId) {
    clearTimeout(state.botTimerId);
    state.botTimerId = null;
  }
  state.botThinking = false;
}

function applyMove(col, player) {
  const row = getDropRow(state.board, col);
  if (row === -1) return false;

  state.board[row][col] = player;
  state.lastMove = { r: row, c: col, player };
  state.history.push({ r: row, c: col, player });
  state.hintCol = -1;

  sound.playDrop(player === P2);

  const win = checkWin(state.board);
  if (win) {
    state.gameOver = true;
    state.winCells = win.cells;
    renderBoard();
    handleMatchEnd(win.winner);
    return true;
  }

  if (isBoardFull(state.board)) {
    state.gameOver = true;
    state.winCells = [];
    renderBoard();
    handleDraw();
    return true;
  }

  state.turn = player === P1 ? P2 : P1;
  renderBoard();
  return true;
}

function handleColumnClick(col) {
  if (state.gameOver || state.botThinking) return;
  const lvl = currentLevel();
  if (lvl.mode === 'bot' && state.turn !== P1) return;

  const moved = applyMove(col, state.turn);
  if (!moved || state.gameOver) return;

  if (lvl.mode === 'bot' && state.turn === P2) {
    state.botThinking = true;
    updateTurnPills();
    setStatus(`${lvl.opponentName} ${lvl.badge} überlegt …`, '');
    state.botTimerId = setTimeout(() => {
      state.botTimerId = null;
      state.botThinking = false;
      const botCol = chooseBotMove(state.board, lvl.aiLevel);
      if (botCol !== -1) {
        applyMove(botCol, P2);
        if (!state.gameOver) {
          setStatus('Du bist wieder dran! Wähle deine nächste Spalte.', '');
        }
      }
    }, 480);
  } else {
    setStatus(state.turn === P1 ? 'Rot ist dran!' : 'Gelb ist dran!', '');
  }
}

function handleMatchEnd(winner) {
  const lvl = currentLevel();

  if (lvl.mode === '2p') {
    const winnerLabel = winner === P1 ? 'Rot' : 'Gelb';
    const earnedIdx = state.winsInLevel;
    state.winsInLevel += 1;
    state.starEarnedThisRound = true;
    updateTurnPills();
    renderStars(earnedIdx);
    confetti.burst(80);
    if (state.winsInLevel >= lvl.winsNeeded) {
      sound.playLevelComplete();
      setStatus(`Juhu! ${winnerLabel} gewinnt – Team-Sticker freigeschaltet!`, 'good');
      unlockLevelSticker(lvl.id);
      setTimeout(() => showVictoryModal(), 1050);
    } else {
      sound.playRoundWin();
      setStatus(`Juhu! ${winnerLabel} hat 4 in einer Reihe! Noch eine Runde?`, 'good');
    }
    return;
  }

  if (winner === P1) {
    const earnedIdx = state.winsInLevel;
    state.winsInLevel += 1;
    state.starEarnedThisRound = true;
    updateTurnPills();
    renderStars(earnedIdx);
    confetti.burst(85);
    if (state.winsInLevel >= lvl.winsNeeded) {
      sound.playLevelComplete();
      setStatus(`Bravo! Du hast ${lvl.opponentName} ${lvl.badge} besiegt!`, 'good');
      unlockLevelSticker(lvl.id);
      setTimeout(() => showVictoryModal(), 1050);
    } else {
      sound.playRoundWin();
      setStatus(`Super! Stern ${state.winsInLevel} von ${lvl.winsNeeded} – tippe auf „Neue Runde“!`, 'good');
    }
  } else {
    sound.playSoftLoss();
    setStatus(`${lvl.opponentName} ${lvl.badge} hatte diesmal 4 in einer Reihe – probier es gleich nochmal!`, 'warn');
  }
}

function handleDraw() {
  sound.playSelect();
  setStatus('Unentschieden – super knapp! Startet einfach eine neue Runde!', '');
}

function unlockLevelSticker(id) {
  if (!state.unlockedStickers.includes(id)) {
    state.unlockedStickers.push(id);
    saveProgress();
    updateStickerBadge();
  }
}

function handleUndo() {
  if (state.botThinking || state.history.length === 0 || state.starEarnedThisRound) return;
  const lvl = currentLevel();
  const steps = (lvl.mode === 'bot' && state.history.length >= 2 && state.history[state.history.length - 1].player === P2)
    ? 2
    : 1;

  for (let i = 0; i < steps; i++) {
    const mv = state.history.pop();
    if (mv) {
      state.board[mv.r][mv.c] = EMPTY;
      state.turn = mv.player;
    }
  }

  state.gameOver = false;
  state.winCells = [];
  state.lastMove = null;
  state.hintCol = -1;
  sound.playSelect();
  setStatus(lvl.mode === '2p'
    ? `Zug zurückgenommen – ${state.turn === P1 ? 'Rot' : 'Gelb'} ist dran!`
    : 'Zug zurückgenommen – du bist wieder dran!', '');
  renderBoard();
}

function handleHint() {
  if (state.botThinking || state.gameOver) return;
  const lvl = currentLevel();
  if (lvl.mode === 'bot' && state.turn !== P1) return;

  const hint = findBestHint(state.board, state.turn);
  if (!hint) return;
  state.hintCol = hint.col;
  sound.playHint();

  const colNum = hint.col + 1;
  if (hint.reason === 'win') {
    setStatus(`Tipp: Wirf in Spalte ${colNum} – dann hast du 4 in einer Reihe!`, 'good');
  } else if (hint.reason === 'block') {
    setStatus(`Achtung! Blockiere in Spalte ${colNum}, sonst gewinnt ${lvl.mode === '2p' ? 'der andere' : lvl.opponentName}!`, 'warn');
  } else {
    setStatus(`Tipp: Spalte ${colNum} ist ein richtig starker Zug!`, '');
  }
  renderBoard();
}

function startNewRound() {
  clearBotTimer();
  state.board = createBoard();
  state.turn = P1;
  state.gameOver = false;
  state.starEarnedThisRound = false;
  state.winCells = [];
  state.lastMove = null;
  state.history = [];
  state.hintCol = -1;

  const lvl = currentLevel();
  setStatus(
    lvl.mode === '2p'
      ? 'Neue Runde! Rot beginnt – tippe auf eine Spalte.'
      : `Du bist dran gegen ${lvl.opponentName} ${lvl.badge}! Tippe auf eine Spalte.`,
    ''
  );
  renderBoard();
}

function startLevel(index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.winsInLevel = 0;
  saveProgress();

  const lvl = currentLevel();
  dom.levelBadge.textContent = lvl.badge;
  dom.levelName.textContent = lvl.shortName;
  renderStars();
  closeAllModals();
  startNewRound();
}

function renderLevelsModal() {
  dom.levelsGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const done = state.unlockedStickers.includes(lvl.id);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'level-tile' + (idx === state.levelIndex ? ' active' : '') + (done ? ' done' : '');
    tile.innerHTML = `
      <div class="level-tile-head">
        <span class="level-tile-emoji">${lvl.badge}</span>
        <span>Stufe ${lvl.id} · ${lvl.name}</span>
      </div>
      <div class="level-tile-desc">${lvl.desc}</div>
    `;
    tile.addEventListener('click', () => {
      sound.playSelect();
      startLevel(idx);
    });
    dom.levelsGrid.appendChild(tile);
  });
}

function renderStickersModal() {
  dom.stickersGrid.innerHTML = '';
  LEVELS.forEach((lvl) => {
    const unlocked = state.unlockedStickers.includes(lvl.id);
    const card = document.createElement('div');
    card.className = 'sticker-slot' + (unlocked ? ' unlocked' : '');
    card.innerHTML = `
      <div class="sticker-emoji">${lvl.sticker}</div>
      <div class="sticker-label">${unlocked ? lvl.stickerName : `Stufe ${lvl.id}`}</div>
    `;
    dom.stickersGrid.appendChild(card);
  });
}

function showVictoryModal() {
  const lvl = currentLevel();
  dom.victorySticker.textContent = lvl.sticker;
  dom.victoryTitle.textContent = `Stufe ${lvl.id} geschafft!`;
  dom.victoryText.textContent = `Du hast den Sticker „${lvl.stickerName}“ gewonnen!`;
  dom.btnNextLevel.textContent = state.levelIndex < LEVELS.length - 1 ? 'Nächste Stufe ➜' : 'Stufen-Auswahl 🗺️';
  dom.modalVictory.classList.remove('hidden');
  confetti.burst(95);
}

function closeAllModals() {
  dom.modalLevels.classList.add('hidden');
  dom.modalStickers.classList.add('hidden');
  dom.modalVictory.classList.add('hidden');
}

// Tastatur 1–7 für Desktop
document.addEventListener('keydown', (e) => {
  if (!dom.modalLevels.classList.contains('hidden') ||
      !dom.modalStickers.classList.contains('hidden') ||
      !dom.modalVictory.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }
  if (e.key >= '1' && e.key <= '7') {
    handleColumnClick(Number(e.key) - 1);
  } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
    handleUndo();
  }
});

// Events
dom.btnLevels.addEventListener('click', () => {
  sound.playSelect();
  renderLevelsModal();
  dom.modalLevels.classList.remove('hidden');
});
dom.btnCloseLevels.addEventListener('click', () => dom.modalLevels.classList.add('hidden'));

dom.btnStickers.addEventListener('click', () => {
  sound.playSelect();
  renderStickersModal();
  dom.modalStickers.classList.remove('hidden');
});
dom.btnCloseStickers.addEventListener('click', () => dom.modalStickers.classList.add('hidden'));

dom.btnResetProgress.addEventListener('click', () => {
  state.unlockedStickers = [];
  saveProgress();
  updateStickerBadge();
  renderStickersModal();
  renderLevelsModal();
});

dom.btnSound.addEventListener('click', () => {
  state.muted = !state.muted;
  sound.setMuted(state.muted);
  updateSoundUi();
  saveProgress();
  if (!state.muted) sound.playSelect();
});

dom.btnUndo.addEventListener('click', handleUndo);
dom.btnHint.addEventListener('click', handleHint);
dom.btnNewGame.addEventListener('click', () => {
  sound.playSelect();
  startNewRound();
});

dom.btnReplayLevel.addEventListener('click', () => startLevel(state.levelIndex));
dom.btnNextLevel.addEventListener('click', () => {
  if (state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1);
  } else {
    closeAllModals();
    renderLevelsModal();
    dom.modalLevels.classList.remove('hidden');
  }
});

// PWA Install & Service Worker
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  dom.btnInstall.classList.remove('hidden');
});

dom.btnInstall.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  dom.btnInstall.classList.add('hidden');
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Init
loadProgress();
updateSoundUi();
updateStickerBadge();
renderLevelsModal();
dom.levelBadge.textContent = currentLevel().badge;
dom.levelName.textContent = currentLevel().shortName;
renderStars();
startNewRound();
