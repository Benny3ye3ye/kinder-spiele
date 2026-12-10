import { SYMBOL_THEMES } from './symbols.js';
import { LEVELS } from './levels.js';
import {
  generatePuzzle,
  findConflicts,
  describeConflict,
  isSolved,
  findBestHint
} from './generator.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'bilder_sudoku_progress_v1';
const MIXED_THEMES = ['obst', 'tiere', 'wetter', 'weltraum'];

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
  sudokuGrid: document.getElementById('sudoku-grid'),
  symbolPicker: document.getElementById('symbol-picker'),
  remainingCount: document.getElementById('remaining-count'),
  statusPill: document.getElementById('status-pill'),
  btnErase: document.getElementById('btn-erase'),
  btnHint: document.getElementById('btn-hint'),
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
  round: 0,
  themeKey: 'obst',
  grid: [],
  given: [],
  solution: [],
  selectedCell: null, // { r, c }
  hintCell: null,     // { r, c }
  hintValue: 0,
  lastPlaced: null,   // { r, c }
  roundWon: false,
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

function currentTheme() {
  return SYMBOL_THEMES[state.themeKey] || SYMBOL_THEMES.obst;
}

function getSymbolById(id) {
  return currentTheme().items.find((item) => item.id === id) || null;
}

function setStatus(text, tone = '') {
  dom.statusPill.textContent = text;
  dom.statusPill.classList.remove('warn', 'good');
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
  for (let i = 0; i < lvl.rounds; i++) {
    const slot = document.createElement('span');
    slot.className = 'star-slot' + (i < state.round ? ' earned' : '') + (i === justEarnedIndex ? ' just-earned' : '');
    slot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="star-shape" points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4" stroke-linejoin="round"/></svg>`;
    dom.starsBar.appendChild(slot);
  }
}

function selectFirstEmptyCell() {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!state.given[r][c] && state.grid[r][c] === 0) {
        state.selectedCell = { r, c };
        return;
      }
    }
  }
  state.selectedCell = null;
}

function renderBoard() {
  const conflicts = findConflicts(state.grid);
  dom.sudokuGrid.innerHTML = '';

  // 4 Boxen (2×2) für kristallklare visuelle Gruppierung
  for (let br = 0; br < 2; br++) {
    for (let bc = 0; bc < 2; bc++) {
      const box = document.createElement('div');
      box.className = 'sudoku-box' + ((br + bc) % 2 === 1 ? ' box-alt' : '');

      for (let dr = 0; dr < 2; dr++) {
        for (let dc = 0; dc < 2; dc++) {
          const r = br * 2 + dr;
          const c = bc * 2 + dc;
          const val = state.grid[r][c];
          const isGiven = state.given[r][c];

          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'sudoku-cell ' + (isGiven ? 'given' : 'editable');
          cell.dataset.r = String(r);
          cell.dataset.c = String(c);

          const sym = val ? getSymbolById(val) : null;
          cell.setAttribute(
            'aria-label',
            `Zeile ${r + 1}, Spalte ${c + 1}: ${sym ? sym.name : 'leer'}${isGiven ? ' (vorgegeben)' : ''}`
          );

          if (state.selectedCell) {
            const sr = state.selectedCell.r;
            const sc = state.selectedCell.c;
            const sameBox = Math.floor(sr / 2) === br && Math.floor(sc / 2) === bc;
            if (sr === r && sc === c) {
              cell.classList.add('selected');
            } else if (sr === r || sc === c || sameBox) {
              cell.classList.add('related');
            }
          }

          if (state.hintCell && state.hintCell.r === r && state.hintCell.c === c) {
            cell.classList.add('hint-glow');
          }

          if (conflicts.has(`${r}-${c}`)) {
            cell.classList.add('conflict');
          }

          if (state.lastPlaced && state.lastPlaced.r === r && state.lastPlaced.c === c) {
            cell.classList.add('just-placed');
          }

          if (state.roundWon) {
            cell.classList.add('solved-wave');
          }

          if (sym) {
            cell.innerHTML = sym.svg;
          }

          cell.addEventListener('click', () => handleCellClick(r, c));
          box.appendChild(cell);
        }
      }
      dom.sudokuGrid.appendChild(box);
    }
  }

  let openCount = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (state.grid[r][c] === 0) openCount++;
    }
  }
  dom.remainingCount.textContent = String(openCount);
}

function renderPicker() {
  const theme = currentTheme();
  dom.symbolPicker.innerHTML = '';
  theme.items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'symbol-btn' + (state.hintValue === item.id ? ' hint-choice' : '');
    btn.dataset.symbolId = String(item.id);
    btn.setAttribute('aria-label', `${item.name} einsetzen`);
    btn.innerHTML = `${item.svg}<span>${item.name}</span>`;
    btn.addEventListener('click', () => handleSymbolPick(item.id));
    dom.symbolPicker.appendChild(btn);
  });
}

function handleCellClick(r, c) {
  if (state.roundWon) return;
  if (state.given[r][c]) {
    sound.playSelect();
    setStatus('Dieses Bild ist fest vorgegeben – wähle ein leeres Feld!', '');
    return;
  }
  state.selectedCell = { r, c };
  state.hintCell = null;
  state.hintValue = 0;
  state.lastPlaced = null;
  sound.playSelect();
  setStatus('Tippe unten auf das passende Bild für das gelbe Feld!', '');
  renderPicker();
  renderBoard();
}

function handleSymbolPick(symbolId) {
  if (state.roundWon) return;
  if (!state.selectedCell) {
    selectFirstEmptyCell();
    if (!state.selectedCell) return;
  }
  const { r, c } = state.selectedCell;
  if (state.given[r][c]) return;

  state.grid[r][c] = symbolId;
  state.hintCell = null;
  state.hintValue = 0;
  state.lastPlaced = { r, c };
  renderPicker();

  const sym = getSymbolById(symbolId);
  const conflictType = describeConflict(state.grid, r, c, symbolId);

  if (conflictType) {
    sound.playOops();
    const where =
      conflictType === 'row' ? 'in dieser Zeile' :
      conflictType === 'col' ? 'in dieser Spalte' :
      'in diesem 2×2-Kästchen';
    setStatus(`Ups! ${sym.article.charAt(0).toUpperCase() + sym.article.slice(1)} gibt es ${where} schon!`, 'warn');
    renderBoard();
    return;
  }

  sound.playPlace();

  if (isSolved(state.grid, state.solution)) {
    handleRoundWon();
    return;
  }

  setStatus(`Super! ${sym.name} passt perfekt!`, 'good');
  selectFirstEmptyCell();
  renderBoard();
}

function handleErase() {
  if (state.roundWon || !state.selectedCell) return;
  const { r, c } = state.selectedCell;
  if (state.given[r][c] || state.grid[r][c] === 0) return;
  state.grid[r][c] = 0;
  state.hintCell = null;
  state.hintValue = 0;
  state.lastPlaced = null;
  sound.playErase();
  setStatus('Feld geleert – probiere ein anderes Bild!', '');
  renderPicker();
  renderBoard();
}

function handleHint() {
  if (state.roundWon) return;
  const hint = findBestHint(state.grid, state.given, state.solution);
  if (!hint) return;

  state.selectedCell = { r: hint.r, c: hint.c };
  state.hintCell = { r: hint.r, c: hint.c };
  state.hintValue = hint.value;
  state.lastPlaced = null;
  sound.playHint();

  const sym = getSymbolById(hint.value);
  let msg = `Tipp: In das lila Feld passt ${sym.article}!`;
  if (hint.reason === 'fix') {
    msg = `Tipp: Tausche das lila Feld gegen ${sym.article} aus!`;
  } else if (hint.reason === 'row') {
    msg = `Tipp: In dieser Zeile fehlt nur noch ${sym.article}!`;
  } else if (hint.reason === 'col') {
    msg = `Tipp: In dieser Spalte fehlt nur noch ${sym.article}!`;
  } else if (hint.reason === 'box') {
    msg = `Tipp: In diesem 2×2-Kästchen fehlt nur noch ${sym.article}!`;
  }
  setStatus(msg, '');
  renderPicker();
  renderBoard();
}

function handleRoundWon() {
  state.roundWon = true;
  state.selectedCell = null;
  state.hintCell = null;
  state.hintValue = 0;
  renderPicker();

  const lvl = currentLevel();
  const earnedIdx = state.round;
  state.round += 1;
  renderBoard();
  renderStars(earnedIdx);
  confetti.burst(70);

  if (state.round >= lvl.rounds) {
    sound.playLevelComplete();
    setStatus(`Klasse! ${lvl.shortName} komplett gelöst!`, 'good');
    if (!state.unlockedStickers.includes(lvl.id)) {
      state.unlockedStickers.push(lvl.id);
      saveProgress();
      updateStickerBadge();
    }
    setTimeout(() => showVictoryModal(), 950);
  } else {
    sound.playRoundWin();
    setStatus(`Juhu! Stern ${state.round} von ${lvl.rounds} – nächstes Rätsel!`, 'good');
    setTimeout(() => startRound(), 1350);
  }
}

function startRound() {
  const lvl = currentLevel();
  state.themeKey = lvl.theme === 'mixed'
    ? MIXED_THEMES[state.round % MIXED_THEMES.length]
    : lvl.theme;

  const { puzzle, solution } = generatePuzzle(lvl.blanks);
  state.grid = puzzle.map((row) => [...row]);
  state.given = puzzle.map((row) => row.map((v) => v !== 0));
  state.solution = solution;
  state.roundWon = false;
  state.hintCell = null;
  state.hintValue = 0;
  state.lastPlaced = null;

  selectFirstEmptyCell();
  renderPicker();
  renderBoard();
  setStatus('Jedes Bild darf in jeder Zeile, Spalte & jedem 2×2-Kästchen nur 1× vorkommen!', '');
}

function startLevel(index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.round = 0;
  saveProgress();

  const lvl = currentLevel();
  dom.levelBadge.textContent = lvl.badge;
  dom.levelName.textContent = lvl.shortName;
  renderStars();
  closeAllModals();
  startRound();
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

// Tastatur-Bedienung für Desktop
document.addEventListener('keydown', (e) => {
  if (!dom.modalLevels.classList.contains('hidden') ||
      !dom.modalStickers.classList.contains('hidden') ||
      !dom.modalVictory.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }
  if (e.key >= '1' && e.key <= '4') {
    handleSymbolPick(Number(e.key));
  } else if (e.key === 'Backspace' || e.key === 'Delete') {
    handleErase();
  } else if (e.key.startsWith('Arrow') && state.selectedCell) {
    e.preventDefault();
    let { r, c } = state.selectedCell;
    const dr = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    const dc = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    for (let step = 1; step <= 4; step++) {
      const nr = (r + dr * step + 4) % 4;
      const nc = (c + dc * step + 4) % 4;
      if (!state.given[nr][nc]) {
        state.selectedCell = { r: nr, c: nc };
        renderBoard();
        break;
      }
    }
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

dom.btnErase.addEventListener('click', handleErase);
dom.btnHint.addEventListener('click', handleHint);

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
startRound();
dom.levelBadge.textContent = currentLevel().badge;
dom.levelName.textContent = currentLevel().shortName;
renderStars();
