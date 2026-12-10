import { LEVELS, STORAGE_KEY } from './levels.js';
import { createHexBoard, revealHex, findBestHint } from './engine.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const HEX_RADIUS = 38;
const SQRT3 = Math.sqrt(3);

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
  hexSvg: document.getElementById('hex-svg'),
  triesCount: document.getElementById('tries-count'),
  berryPill: document.getElementById('berry-pill'),
  berryCount: document.getElementById('berry-count'),
  statusPill: document.getElementById('status-pill'),
  btnHint: document.getElementById('btn-hint'),
  btnNew: document.getElementById('btn-new'),
  thermoSwatches: Array.from(document.querySelectorAll('.thermo-swatch')),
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
  roundsWon: 0,
  board: null,
  hintId: -1,
  lastRevealedId: -1,
  activeTier: -1,
  roundTimerId: null,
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

function clearRoundTimer() {
  if (state.roundTimerId) {
    clearTimeout(state.roundTimerId);
    state.roundTimerId = null;
  }
}

function setStatus(text, tone = '') {
  dom.statusPill.textContent = text;
  dom.statusPill.classList.remove('hot', 'warm', 'cool', 'cold', 'good');
  if (tone) dom.statusPill.classList.add(tone);
}

function setActiveThermoTier(tier) {
  state.activeTier = tier;
  dom.thermoSwatches.forEach((el) => {
    el.classList.toggle('active-tier', Number(el.dataset.tier) === tier);
  });
}

function updateSoundUi() {
  dom.btnSound.setAttribute('aria-pressed', String(state.muted));
  dom.soundIconOn.classList.toggle('hidden', state.muted);
  dom.soundIconOff.classList.toggle('hidden', !state.muted);
}

function updateStickerBadge() {
  dom.stickerCount.textContent = `${state.unlockedStickers.length}/${LEVELS.length}`;
}

function updateCounters() {
  const b = state.board;
  dom.triesCount.textContent = String(b.tries);
  if (b.strawberryCount > 1) {
    dom.berryPill.classList.remove('hidden');
    dom.berryCount.textContent = `${b.foundCount}/${b.strawberryCount}`;
  } else {
    dom.berryPill.classList.add('hidden');
  }
  dom.btnHint.disabled = b.won;
}

function renderStars(justEarnedIndex = -1) {
  const lvl = currentLevel();
  dom.starsBar.innerHTML = '';
  for (let i = 0; i < lvl.roundsNeeded; i++) {
    const slot = document.createElement('span');
    slot.className = 'star-slot' + (i < state.roundsWon ? ' earned' : '') + (i === justEarnedIndex ? ' just-earned' : '');
    slot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="star-shape" points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4" stroke-linejoin="round"/></svg>`;
    dom.starsBar.appendChild(slot);
  }
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function hexCornerPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function createStrawberryGroup(cx, cy, scale = 1) {
  const g = svgEl('g', {
    transform: `translate(${cx.toFixed(2)}, ${(cy + 2).toFixed(2)}) scale(${scale})`,
    'pointer-events': 'none'
  });

  // Saftiger Erdbeer-Körper
  g.appendChild(svgEl('path', {
    d: 'M0,-14 C13,-14 20,-4 17,9 C14,19 6,25 0,26 C-6,25 -14,19 -17,9 C-20,-4 -13,-14 0,-14 Z',
    fill: 'url(#berry-grad)',
    stroke: '#9F1239',
    'stroke-width': 2.2
  }));

  // Glanzlicht
  g.appendChild(svgEl('ellipse', {
    cx: -7,
    cy: -2,
    rx: 3.6,
    ry: 6.5,
    transform: 'rotate(-16 -7 -2)',
    fill: '#FFFFFF',
    opacity: 0.45
  }));

  // Goldene Kerne
  const seeds = [
    [-7, 6], [0, 3], [7, 6],
    [-4, 14], [4, 14], [0, 20],
    [8, -2]
  ];
  for (const [sx, sy] of seeds) {
    g.appendChild(svgEl('ellipse', {
      cx: sx,
      cy: sy,
      rx: 1.5,
      ry: 2.3,
      fill: '#FEF08A'
    }));
  }

  // Grüne Erdbeer-Blätter (Kelch)
  g.appendChild(svgEl('path', {
    d: 'M0,-12 C-5,-20 -14,-18 -14,-12 C-9,-10 -5,-11 0,-10 C5,-11 9,-10 14,-12 C14,-18 5,-20 0,-12 Z',
    fill: '#22C55E',
    stroke: '#15803D',
    'stroke-width': 1.8,
    'stroke-linejoin': 'round'
  }));
  g.appendChild(svgEl('path', {
    d: 'M-5,-12 L0,-22 L5,-12 Z',
    fill: '#4ADE80',
    stroke: '#15803D',
    'stroke-width': 1.6,
    'stroke-linejoin': 'round'
  }));

  // Kleiner Stern-Funken
  g.appendChild(svgEl('polygon', {
    points: '15,-18 16.7,-14.3 20.5,-13 16.7,-11.7 15,-8 13.3,-11.7 9.5,-13 13.3,-14.3',
    fill: '#FEF08A'
  }));

  return g;
}

function renderBoard() {
  const b = state.board;
  const r = HEX_RADIUS;
  const hexW = SQRT3 * r;
  const rowStep = 1.5 * r;
  const padX = hexW * 0.65;
  const padY = r * 1.15;

  const totalW = padX * 2 + (b.cols - 1) * hexW + (b.rows > 1 ? hexW * 0.5 : 0);
  const totalH = padY * 2 + (b.rows - 1) * rowStep;

  dom.hexSvg.setAttribute('viewBox', `0 0 ${totalW.toFixed(1)} ${totalH.toFixed(1)}`);
  dom.hexSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  dom.hexSvg.innerHTML = '';

  // SVG-Verläufe für goldene Honigwaben & saftige Erdbeere
  const defs = svgEl('defs');
  defs.innerHTML = `
    <linearGradient id="honey-grad" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="52%" stop-color="#FBBF24"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
    <radialGradient id="berry-grad" cx="35%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#FB7185"/>
      <stop offset="45%" stop-color="#EF4444"/>
      <stop offset="100%" stop-color="#BE123C"/>
    </radialGradient>
    <linearGradient id="found-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFF1F2"/>
      <stop offset="100%" stop-color="#FBCFE8"/>
    </linearGradient>
  `;
  dom.hexSvg.appendChild(defs);

  const innerR = r - 3.2;

  for (const cell of b.cells) {
    const cx = padX + cell.col * hexW + ((cell.row & 1) ? hexW * 0.5 : 0);
    const cy = padY + cell.row * rowStep;

    const g = svgEl('g', {
      class: 'hex-tile' +
        (cell.revealed ? ' revealed' : '') +
        (cell.found ? ' found-berry' : '') +
        (state.lastRevealedId === cell.id && !cell.found ? ' just-revealed' : '') +
        (state.hintId === cell.id && !cell.revealed ? ' hint-pulse' : ''),
      role: 'button',
      tabindex: cell.revealed ? '-1' : '0',
      'aria-label': cell.found
        ? `Wabe Reihe ${cell.row + 1}, Spalte ${cell.col + 1}: Erdbeere gefunden`
        : cell.revealed
          ? `Wabe Reihe ${cell.row + 1}, Spalte ${cell.col + 1}: ${cell.heat.label}`
          : `Wabe Reihe ${cell.row + 1}, Spalte ${cell.col + 1}: verdeckt`
    });

    // Weicher Bodenschatten
    g.appendChild(svgEl('polygon', {
      points: hexCornerPoints(cx, cy + 3, innerR),
      fill: 'rgba(120, 53, 15, 0.16)',
      'pointer-events': 'none'
    }));

    // Haupt-Sechseck
    let fill = 'url(#honey-grad)';
    let stroke = '#B45309';
    if (cell.found) {
      fill = 'url(#found-bg)';
      stroke = '#EC4899';
    } else if (cell.revealed && cell.heat) {
      fill = cell.heat.color;
      stroke = cell.heat.stroke;
    }

    g.appendChild(svgEl('polygon', {
      class: 'hex-poly',
      points: hexCornerPoints(cx, cy, innerR),
      fill,
      stroke,
      'stroke-width': cell.found ? 3.8 : 3,
      'stroke-linejoin': 'round'
    }));

    // Glanz-Rand innen
    g.appendChild(svgEl('polygon', {
      points: hexCornerPoints(cx, cy, innerR - 5.5),
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.42)',
      'stroke-width': 2,
      'stroke-linejoin': 'round',
      'pointer-events': 'none'
    }));

    if (cell.found) {
      g.appendChild(createStrawberryGroup(cx, cy, 0.92));
    } else if (cell.revealed && cell.distance === 1) {
      // Kleiner heißer Funke auf glühend roten Waben
      g.appendChild(svgEl('circle', {
        cx: cx,
        cy: cy,
        r: 6,
        fill: '#FEF08A',
        opacity: 0.9,
        'pointer-events': 'none'
      }));
    } else if (!cell.revealed && state.hintId === cell.id) {
      // Funkel-Stern bei Tipp-Wabe
      const star = svgEl('polygon', {
        points: `${cx},${cy - 13} ${cx + 3.8},${cy - 4.2} ${cx + 13},${cy - 3} ${cx + 6},${cy + 3.4} ${cx + 8},${cy + 12.5} ${cx},${cy + 7.5} ${cx - 8},${cy + 12.5} ${cx - 6},${cy + 3.4} ${cx - 13},${cy - 3} ${cx - 3.8},${cy - 4.2}`,
        fill: '#FFFFFF',
        stroke: '#EC4899',
        'stroke-width': 2,
        'pointer-events': 'none'
      });
      g.appendChild(star);
    }

    if (!cell.revealed && !b.won) {
      g.addEventListener('click', (e) => handleHexTap(cell.row, cell.col, e));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleHexTap(cell.row, cell.col, e);
        }
      });
    }

    dom.hexSvg.appendChild(g);
  }

  updateCounters();
}

function handleHexTap(row, col, event) {
  if (!state.board || state.board.won) return;
  const res = revealHex(state.board, row, col);
  if (res.invalid || res.alreadyRevealed) return;

  state.hintId = -1;
  state.lastRevealedId = res.cell.id;

  if (res.foundStrawberry) {
    setActiveThermoTier(-1);
    renderBoard();

    const originX = event && event.clientX ? event.clientX : window.innerWidth / 2;
    const originY = event && event.clientY ? event.clientY : window.innerHeight * 0.42;

    if (res.won) {
      handleRoundWon(originX, originY);
    } else {
      sound.playBerryFound();
      confetti.burst(45, originX, originY);
      const remaining = state.board.strawberryCount - state.board.foundCount;
      setStatus(
        `Juhu! Erdbeere gefunden! 🍓 Noch ${remaining} versteckt – die Farben zeigen dir den neuen Weg!`,
        'good'
      );
    }
    return;
  }

  const tier = res.heat.tier;
  setActiveThermoTier(tier);
  sound.playHeat(res.distance);

  const toneMap = { 1: 'hot', 2: 'warm', 3: 'warm', 4: 'cool', 5: 'cold' };
  setStatus(res.heat.message, toneMap[tier] || '');
  renderBoard();
}

function handleRoundWon(originX, originY) {
  const lvl = currentLevel();
  const earnedIdx = state.roundsWon;
  state.roundsWon += 1;
  renderStars(earnedIdx);
  confetti.burst(85, originX, originY);

  if (state.roundsWon >= lvl.roundsNeeded) {
    sound.playLevelComplete();
    setStatus(`Hurra! Alle Erdbeeren gefunden in ${state.board.tries} Versuchen! 🍓✨`, 'good');
    unlockLevelSticker(lvl.id);
    clearRoundTimer();
    state.roundTimerId = setTimeout(() => {
      state.roundTimerId = null;
      showVictoryModal();
    }, 1050);
  } else {
    sound.playRoundWin();
    setStatus(
      `Juhu! Erdbeere gefunden in ${state.board.tries} Versuchen! 🍓 Gleich geht's weiter …`,
      'good'
    );
    clearRoundTimer();
    state.roundTimerId = setTimeout(() => {
      state.roundTimerId = null;
      startNewRound();
    }, 1500);
  }
}

function handleHint() {
  if (!state.board || state.board.won) return;
  const hint = findBestHint(state.board);
  if (!hint) return;

  state.hintId = hint.id;
  sound.playHint();
  if (hint.reason === 'neighbor_of_hot') {
    setStatus('💡 Tipp: Schau mal direkt neben der roten Wabe – die blinkende Wabe ist ganz heiß!', 'hot');
  } else {
    setStatus('💡 Tipp: Probier mal die blinkende Wabe – dort wird es wärmer!', 'warm');
  }
  renderBoard();
}

function unlockLevelSticker(id) {
  if (!state.unlockedStickers.includes(id)) {
    state.unlockedStickers.push(id);
    saveProgress();
    updateStickerBadge();
  }
}

function startNewRound() {
  clearRoundTimer();
  const lvl = currentLevel();
  state.board = createHexBoard(lvl.cols, lvl.rows, lvl.strawberries);
  state.hintId = -1;
  state.lastRevealedId = -1;
  setActiveThermoTier(-1);
  setStatus(
    lvl.strawberries > 1
      ? `Finde ${lvl.strawberries} versteckte Erdbeeren! 🍓🍓 Tippe auf eine goldene Wabe.`
      : 'Tippe auf eine goldene Wabe und finde die versteckte Erdbeere! 🍓',
    ''
  );
  renderBoard();
}

function startLevel(index) {
  clearRoundTimer();
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.roundsWon = 0;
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

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllModals();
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

dom.btnHint.addEventListener('click', handleHint);
dom.btnNew.addEventListener('click', () => {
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
