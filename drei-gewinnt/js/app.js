import { LEVELS, STORAGE_KEY } from './levels.js';
import {
  EMPTY,
  P1,
  P2,
  createBoard,
  checkWin,
  isBoardFull,
  chooseBotMove,
  findBestHint
} from './engine.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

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
  tttGrid: document.getElementById('ttt-grid'),
  winLineSvg: document.getElementById('win-line-svg'),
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
  winLine: null, // [a, b, c]
  winWinner: 0,
  lastMoveIndex: -1,
  history: [], // stack of { index, player }
  hintIndex: -1,
  botTimerId: null,
  unlockedStickers: [],
  muted: false
};

function tokenXSvg() {
  return `
    <svg class="token-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="x-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FB7185"/>
          <stop offset="55%" stop-color="#EF4444"/>
          <stop offset="100%" stop-color="#DC2626"/>
        </linearGradient>
      </defs>
      <g stroke-linecap="round">
        <line x1="22" y1="22" x2="78" y2="78" stroke="#991B1B" stroke-width="20" opacity="0.22" transform="translate(0,4)"/>
        <line x1="78" y1="22" x2="22" y2="78" stroke="#991B1B" stroke-width="20" opacity="0.22" transform="translate(0,4)"/>
        <line x1="22" y1="22" x2="78" y2="78" stroke="url(#x-grad)" stroke-width="19"/>
        <line x1="78" y1="22" x2="22" y2="78" stroke="url(#x-grad)" stroke-width="19"/>
        <line x1="24" y1="20" x2="40" y2="36" stroke="#FFFFFF" stroke-width="4.5" opacity="0.5"/>
        <line x1="76" y1="20" x2="60" y2="36" stroke="#FFFFFF" stroke-width="4.5" opacity="0.5"/>
      </g>
      <polygon points="82,11 84.5,16.5 90,18 84.5,19.5 82,25 79.5,19.5 74,18 79.5,16.5" fill="#FEF08A"/>
    </svg>
  `;
}

function tokenOSvg() {
  return `
    <svg class="token-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="o-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="55%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="54" r="31" fill="none" stroke="#1E3A8A" stroke-width="18" opacity="0.2"/>
      <circle cx="50" cy="50" r="31" fill="none" stroke="url(#o-grad)" stroke-width="18"/>
      <circle cx="50" cy="50" r="31" fill="none" stroke="#FACC15" stroke-width="4" stroke-dasharray="28 170" stroke-linecap="round" transform="rotate(-118 50 50)"/>
      <path d="M30,34 A26,26 0 0,1 55,23" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>
    </svg>
  `;
}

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
  dom.p1Name.textContent = lvl.mode === '2p' ? 'Spieler X' : 'Du';
  dom.p2Name.textContent = lvl.mode === '2p' ? 'Spieler O' : `${lvl.opponentName} ${lvl.badge}`;
  dom.pillP1.classList.toggle('active', !state.gameOver && state.turn === P1);
  dom.pillP2.classList.toggle('active', !state.gameOver && state.turn === P2);

  dom.btnUndo.disabled = state.botThinking || state.history.length === 0 || state.starEarnedThisRound;
  dom.btnHint.disabled = state.botThinking || state.gameOver || (lvl.mode === 'bot' && state.turn !== P1);
}

function renderWinLine() {
  dom.winLineSvg.innerHTML = '';
  if (!state.winLine) return;

  const [a, , c] = state.winLine;
  const x1 = (a % 3) * 100 + 50;
  const y1 = Math.floor(a / 3) * 100 + 50;
  const x2 = (c % 3) * 100 + 50;
  const y2 = Math.floor(c / 3) * 100 + 50;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ext = 20;
  const ux = (dx / len) * ext;
  const uy = (dy / len) * ext;

  const color = state.winWinner === P1 ? '#FACC15' : '#38BDF8';
  const outline = state.winWinner === P1 ? '#DC2626' : '#1D4ED8';

  dom.winLineSvg.innerHTML = `
    <line class="win-strike-line" x1="${(x1 - ux).toFixed(1)}" y1="${(y1 - uy).toFixed(1)}" x2="${(x2 + ux).toFixed(1)}" y2="${(y2 + uy).toFixed(1)}" stroke="${outline}" stroke-width="18" opacity="0.4"/>
    <line class="win-strike-line" x1="${(x1 - ux).toFixed(1)}" y1="${(y1 - uy).toFixed(1)}" x2="${(x2 + ux).toFixed(1)}" y2="${(y2 + uy).toFixed(1)}" stroke="${color}" stroke-width="11"/>
  `;
}

function renderBoard() {
  dom.tttGrid.innerHTML = '';

  for (let i = 0; i < 9; i++) {
    const val = state.board[i];
    const isWin = state.winLine ? state.winLine.includes(i) : false;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ttt-cell' +
      (state.lastMoveIndex === i ? ' just-placed' : '') +
      (state.hintIndex === i && val === EMPTY ? ' hint-cell' : '') +
      (isWin ? ' win-cell' : '');

    btn.disabled = val !== EMPTY || state.gameOver || state.botThinking;

    const labelVal = val === P1 ? 'X' : val === P2 ? 'O' : 'frei';
    btn.setAttribute('aria-label', `Feld ${i + 1}: ${labelVal}`);

    if (val === EMPTY) {
      const num = document.createElement('span');
      num.className = 'cell-num';
      num.textContent = String(i + 1);
      btn.appendChild(num);
    } else if (val === P1) {
      btn.innerHTML = tokenXSvg();
    } else {
      btn.innerHTML = tokenOSvg();
    }

    btn.addEventListener('click', () => handleCellClick(i));
    dom.tttGrid.appendChild(btn);
  }

  renderWinLine();
  updateTurnPills();
}

function clearBotTimer() {
  if (state.botTimerId) {
    clearTimeout(state.botTimerId);
    state.botTimerId = null;
  }
  state.botThinking = false;
}

function awardStar(successMessage, completeMessage) {
  const lvl = currentLevel();
  const earnedIdx = state.winsInLevel;
  state.winsInLevel += 1;
  state.starEarnedThisRound = true;
  updateTurnPills();
  renderStars(earnedIdx);
  confetti.burst(85);

  if (state.winsInLevel >= lvl.winsNeeded) {
    sound.playLevelComplete();
    setStatus(completeMessage, 'good');
    unlockLevelSticker(lvl.id);
    setTimeout(() => showVictoryModal(), 1050);
  } else {
    sound.playRoundWin();
    setStatus(successMessage, 'good');
  }
}

function applyMove(index, player) {
  if (index < 0 || index > 8 || state.board[index] !== EMPTY) return false;

  state.board[index] = player;
  state.lastMoveIndex = index;
  state.history.push({ index, player });
  state.hintIndex = -1;

  sound.playPlace(player === P2);

  const win = checkWin(state.board);
  if (win) {
    state.gameOver = true;
    state.winLine = win.line;
    state.winWinner = win.winner;
    renderBoard();
    handleMatchEnd(win.winner);
    return true;
  }

  if (isBoardFull(state.board)) {
    state.gameOver = true;
    state.winLine = null;
    state.winWinner = 0;
    renderBoard();
    handleDraw();
    return true;
  }

  state.turn = player === P1 ? P2 : P1;
  renderBoard();
  return true;
}

function handleCellClick(index) {
  if (state.gameOver || state.botThinking) return;
  const lvl = currentLevel();
  if (lvl.mode === 'bot' && state.turn !== P1) return;

  const moved = applyMove(index, state.turn);
  if (!moved || state.gameOver) return;

  if (lvl.mode === 'bot' && state.turn === P2) {
    state.botThinking = true;
    updateTurnPills();
    setStatus(`${lvl.opponentName} ${lvl.badge} überlegt …`, '');
    state.botTimerId = setTimeout(() => {
      state.botTimerId = null;
      state.botThinking = false;
      const botIndex = chooseBotMove(state.board, lvl.aiLevel);
      if (botIndex !== -1) {
        applyMove(botIndex, P2);
        if (!state.gameOver) {
          setStatus('Du bist wieder dran! Wähle dein nächstes Feld.', '');
        }
      }
    }, 450);
  } else {
    setStatus(state.turn === P1 ? 'Spieler X ist dran!' : 'Spieler O ist dran!', '');
  }
}

function handleMatchEnd(winner) {
  const lvl = currentLevel();

  if (lvl.mode === '2p') {
    const winnerLabel = winner === P1 ? 'Spieler X' : 'Spieler O';
    awardStar(
      `Juhu! ${winnerLabel} hat 3 in einer Reihe! Noch eine Runde für den Team-Sticker!`,
      `Juhu! ${winnerLabel} gewinnt – Team-Sticker freigeschaltet!`
    );
    return;
  }

  if (winner === P1) {
    awardStar(
      `Super! Stern ${state.winsInLevel + 1} von ${lvl.winsNeeded} – tippe auf „Neue Runde“!`,
      `Bravo! Du hast ${lvl.opponentName} ${lvl.badge} besiegt!`
    );
  } else {
    sound.playSoftLoss();
    setStatus(
      `${lvl.opponentName} ${lvl.badge} hatte diesmal 3 in einer Reihe – probier es mit „Zurück“ oder einer neuen Runde!`,
      'warn'
    );
  }
}

function handleDraw() {
  const lvl = currentLevel();

  if (lvl.mode === '2p') {
    awardStar(
      `Unentschieden – super knapp! Noch eine Runde für den Team-Sticker!`,
      `Tolles Teamspiel! Ihr habt den Team-Sticker freigeschaltet!`
    );
    return;
  }

  if (lvl.drawCountsAsStar) {
    awardStar(
      `Stark! Unentschieden gegen ${lvl.opponentName} ${lvl.badge} = 1 Stern! Tippe auf „Neue Runde“!`,
      `Meisterhaft! Du hast ${lvl.opponentName} ${lvl.badge} die Stirn geboten!`
    );
    return;
  }

  sound.playSelect();
  setStatus('Unentschieden – super knapp! Starte einfach eine neue Runde!', '');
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
      state.board[mv.index] = EMPTY;
      state.turn = mv.player;
    }
  }

  state.gameOver = false;
  state.winLine = null;
  state.winWinner = 0;
  state.lastMoveIndex = -1;
  state.hintIndex = -1;
  sound.playSelect();
  setStatus(
    lvl.mode === '2p'
      ? `Zug zurückgenommen – ${state.turn === P1 ? 'Spieler X' : 'Spieler O'} ist dran!`
      : 'Zug zurückgenommen – du bist wieder dran!',
    ''
  );
  renderBoard();
}

function handleHint() {
  if (state.botThinking || state.gameOver) return;
  const lvl = currentLevel();
  if (lvl.mode === 'bot' && state.turn !== P1) return;

  const hint = findBestHint(state.board, state.turn);
  if (!hint) return;
  state.hintIndex = hint.index;
  sound.playHint();

  const fieldNum = hint.index + 1;
  if (hint.reason === 'win') {
    setStatus(`💡 Tipp: Tippe auf Feld ${fieldNum} – dann hast du 3 in einer Reihe!`, 'good');
  } else if (hint.reason === 'block') {
    setStatus(
      `💡 Achtung! Blockiere Feld ${fieldNum}, sonst gewinnt ${lvl.mode === '2p' ? 'der andere' : lvl.opponentName}!`,
      'warn'
    );
  } else {
    setStatus(`💡 Tipp: Feld ${fieldNum} ist ein richtig starker Zug!`, '');
  }
  renderBoard();
}

function startNewRound() {
  clearBotTimer();
  state.board = createBoard();
  state.turn = P1;
  state.gameOver = false;
  state.starEarnedThisRound = false;
  state.winLine = null;
  state.winWinner = 0;
  state.lastMoveIndex = -1;
  state.history = [];
  state.hintIndex = -1;

  const lvl = currentLevel();
  if (lvl.mode === '2p') {
    setStatus('Neue Runde! Spieler X beginnt – tippe auf ein Feld.', '');
  } else if (lvl.drawCountsAsStar) {
    setStatus(`Unentschieden gegen Meister-Fuchs ${lvl.badge} = 1 Stern! Du beginnst mit X.`, '');
  } else {
    setStatus(`Du spielst gegen ${lvl.opponentName} ${lvl.badge}! Tippe auf ein Feld für dein X.`, '');
  }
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

// Tastatur 1–9 für Desktop
document.addEventListener('keydown', (e) => {
  if (!dom.modalLevels.classList.contains('hidden') ||
      !dom.modalStickers.classList.contains('hidden') ||
      !dom.modalVictory.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }
  if (e.key >= '1' && e.key <= '9') {
    handleCellClick(Number(e.key) - 1);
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
