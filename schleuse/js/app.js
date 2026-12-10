import { LEVELS, STORAGE_KEY } from './levels.js';
import { createState, applyAction, getNextHint, canDoAction, isRoundComplete } from './engine.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const BOAT_COLORS = {
  red: { fill: '#EF4444', stroke: '#991B1B' },
  blue: { fill: '#0284C7', stroke: '#075985' },
  yellow: { fill: '#F59E0B', stroke: '#B45309' },
  cargo: { fill: '#D97706', stroke: '#78350F' }
};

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
  goalBadgeText: document.getElementById('goal-badge-text'),
  statusPill: document.getElementById('status-pill'),
  ctrlLeftGate: document.getElementById('ctrl-left-gate'),
  ctrlEmpty: document.getElementById('ctrl-empty'),
  ctrlFill: document.getElementById('ctrl-fill'),
  ctrlRightGate: document.getElementById('ctrl-right-gate'),
  ctrlMove: document.getElementById('ctrl-move'),
  badgeLeftGate: document.getElementById('badge-left-gate'),
  badgeRightGate: document.getElementById('badge-right-gate'),
  btnHint: document.getElementById('btn-hint'),
  btnResetRound: document.getElementById('btn-reset-round'),
  modalVictory: document.getElementById('modal-victory'),
  victorySticker: document.getElementById('victory-sticker'),
  victoryTitle: document.getElementById('victory-title'),
  victoryText: document.getElementById('victory-text'),
  btnReplayLevel: document.getElementById('btn-replay-level'),
  btnNextLevel: document.getElementById('btn-next-level'),
  confettiCanvas: document.getElementById('confetti-canvas'),
  // SVG-Elemente
  chamberWaterGroup: document.getElementById('chamber-water-group'),
  chamberLevelLabel: document.getElementById('chamber-level-label'),
  fxBubbles: document.getElementById('fx-bubbles'),
  fxDrainFlow: document.getElementById('fx-drain-flow'),
  fxFillFlow: document.getElementById('fx-fill-flow'),
  svgBoat: document.getElementById('svg-boat'),
  boatFlip: document.getElementById('boat-flip'),
  boatHull: document.getElementById('boat-hull'),
  boatCargo: document.getElementById('boat-cargo'),
  svgGoalFlag: document.getElementById('svg-goal-flag'),
  svgGateLeft: document.getElementById('svg-gate-left'),
  svgGateRight: document.getElementById('svg-gate-right'),
  gateLeftLeaf: document.getElementById('gate-left-leaf'),
  gateRightLeaf: document.getElementById('gate-right-leaf'),
  ampelLeftRed: document.getElementById('ampel-left-red'),
  ampelLeftGreen: document.getElementById('ampel-left-green'),
  ampelRightRed: document.getElementById('ampel-right-red'),
  ampelRightGreen: document.getElementById('ampel-right-green'),
  svgValveLeft: document.getElementById('svg-valve-left'),
  svgValveRight: document.getElementById('svg-valve-right'),
  wheelLeft: document.getElementById('wheel-left'),
  wheelRight: document.getElementById('wheel-right'),
  ctrlButtons: Array.from(document.querySelectorAll('.ctrl-btn')),
  svgInteractives: Array.from(document.querySelectorAll('.svg-interactive'))
};

const confetti = new ConfettiOverlay(dom.confettiCanvas);

const appState = {
  levelIndex: 0,
  round: 0,
  sim: null,
  hintAction: null,
  waterPulse: '', // '' | 'fill' | 'drain'
  roundTransitioning: false,
  unlockedStickers: [],
  muted: false
};

let waterPulseTimer = null;
let roundTimer = null;

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.unlockedStickers)) {
      appState.unlockedStickers = data.unlockedStickers;
    }
    if (typeof data.muted === 'boolean') {
      appState.muted = data.muted;
      sound.setMuted(appState.muted);
    }
    if (typeof data.lastLevel === 'number' && data.lastLevel >= 0 && data.lastLevel < LEVELS.length) {
      appState.levelIndex = data.lastLevel;
    }
  } catch {}
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedStickers: appState.unlockedStickers,
      muted: appState.muted,
      lastLevel: appState.levelIndex
    }));
  } catch {}
}

function currentLevel() {
  return LEVELS[appState.levelIndex];
}

function setStatus(text, tone = '') {
  dom.statusPill.textContent = text;
  dom.statusPill.classList.remove('warn', 'good');
  if (tone) dom.statusPill.classList.add(tone);
}

function updateSoundUi() {
  dom.btnSound.setAttribute('aria-pressed', String(appState.muted));
  dom.soundIconOn.classList.toggle('hidden', appState.muted);
  dom.soundIconOff.classList.toggle('hidden', !appState.muted);
}

function updateStickerBadge() {
  dom.stickerCount.textContent = `${appState.unlockedStickers.length}/${LEVELS.length}`;
}

function renderStars(justEarnedIndex = -1) {
  const lvl = currentLevel();
  dom.starsBar.innerHTML = '';
  for (let i = 0; i < lvl.rounds; i++) {
    const slot = document.createElement('span');
    slot.className = 'star-slot' + (i < appState.round ? ' earned' : '') + (i === justEarnedIndex ? ' just-earned' : '');
    slot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="star-shape" points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4" stroke-linejoin="round"/></svg>`;
    dom.starsBar.appendChild(slot);
  }
}

function mapHintToControlKey(hintAction) {
  if (!hintAction) return null;
  if (hintAction === 'openLeftGate' || hintAction === 'closeLeftGate') return 'toggleLeftGate';
  if (hintAction === 'openRightGate' || hintAction === 'closeRightGate') return 'toggleRightGate';
  return hintAction;
}

function renderScene() {
  const sim = appState.sim;
  if (!sim) return;

  // Ziel-Badge & Zielflagge
  const legLabel = sim.legs.length > 1 ? ` (${sim.legIndex + 1}/${sim.legs.length})` : '';
  dom.goalBadgeText.textContent = sim.goal === 'right'
    ? `➡️ Ziel: Rechts${legLabel}`
    : `⬅️ Ziel: Links${legLabel}`;

  dom.svgGoalFlag.setAttribute(
    'transform',
    sim.goal === 'right' ? 'translate(815 162)' : 'translate(148 272)'
  );

  // Kammer-Wasserstand
  const isHigh = sim.chamberLevel === 'high';
  dom.chamberWaterGroup.classList.toggle('level-high', isHigh);
  dom.chamberLevelLabel.textContent = isHigh ? 'Kammer: Hoch ⬆️' : 'Kammer: Niedrig ⬇️';

  // Tore & Ampeln
  dom.gateLeftLeaf.classList.toggle('is-open-left', sim.leftGateOpen);
  dom.gateRightLeaf.classList.toggle('is-open-right', sim.rightGateOpen);

  dom.ampelLeftRed.setAttribute('fill', sim.leftGateOpen ? '#334155' : '#EF4444');
  dom.ampelLeftGreen.setAttribute('fill', sim.leftGateOpen ? '#22C55E' : '#334155');
  dom.ampelRightRed.setAttribute('fill', sim.rightGateOpen ? '#334155' : '#EF4444');
  dom.ampelRightGreen.setAttribute('fill', sim.rightGateOpen ? '#22C55E' : '#334155');

  // Ventil-Strömung & Blasen
  const draining = appState.waterPulse === 'drain';
  const filling = appState.waterPulse === 'fill';
  dom.fxDrainFlow.setAttribute('opacity', draining ? '0.95' : '0');
  dom.fxFillFlow.setAttribute('opacity', filling ? '0.95' : '0');
  dom.fxBubbles.classList.toggle('active', draining || filling);

  dom.wheelLeft.style.setProperty('--wx', '323px');
  dom.wheelLeft.style.setProperty('--wy', '434px');
  dom.wheelRight.style.setProperty('--wx', '637px');
  dom.wheelRight.style.setProperty('--wy', '434px');
  dom.wheelLeft.classList.toggle('spinning', draining);
  dom.wheelRight.classList.toggle('spinning', filling);

  // Boot-Position (X & Y nach Wasserstand)
  let bx = 158;
  let by = 330;
  if (sim.boatPos === 'chamber') {
    bx = 480;
    by = isHigh ? 220 : 330;
  } else if (sim.boatPos === 'right') {
    bx = 795;
    by = 220;
  }
  dom.svgBoat.style.transform = `translate(${bx}px, ${by}px)`;
  dom.boatFlip.style.transform = sim.goal === 'right' ? 'scaleX(1)' : 'scaleX(-1)';

  // Boot-Farbe & Fracht
  const palette = BOAT_COLORS[sim.boatColor] || BOAT_COLORS.red;
  dom.boatHull.setAttribute('fill', palette.fill);
  dom.boatHull.setAttribute('stroke', palette.stroke);
  dom.boatCargo.setAttribute('opacity', sim.boatColor === 'cargo' ? '1' : '0');

  // Steuer-Buttons & Status-Badges
  dom.badgeLeftGate.textContent = sim.leftGateOpen ? 'Offen' : 'Zu';
  dom.badgeRightGate.textContent = sim.rightGateOpen ? 'Offen' : 'Zu';
  dom.ctrlLeftGate.classList.toggle('is-open', sim.leftGateOpen);
  dom.ctrlRightGate.classList.toggle('is-open', sim.rightGateOpen);
  dom.ctrlMove.classList.toggle('is-ready', canDoAction(sim, 'moveBoat'));

  // Hinweis-Highlights (SVG + Buttons)
  const hintKey = mapHintToControlKey(appState.hintAction);
  dom.ctrlButtons.forEach((btn) => {
    btn.classList.toggle('is-hinted', hintKey === btn.dataset.action);
  });
  dom.svgInteractives.forEach((el) => {
    el.classList.toggle('is-hinted', hintKey === el.dataset.action);
  });
}

function handleAction(action) {
  if (appState.roundTransitioning || !appState.sim) return;
  if (isRoundComplete(appState.sim)) return;

  const result = applyAction(appState.sim, action);
  appState.sim = result.state;
  appState.hintAction = null;

  if (!result.ok) {
    sound.playOops();
  } else {
    switch (result.effect) {
      case 'gateOpen':
        sound.playGate(true);
        break;
      case 'gateClose':
        sound.playGate(false);
        break;
      case 'waterUp':
        sound.playWater(true);
        triggerWaterPulse('fill');
        break;
      case 'waterDown':
        sound.playWater(false);
        triggerWaterPulse('drain');
        break;
      case 'boatMove':
      case 'legDone':
      case 'win':
        sound.playBoatHorn();
        break;
      default:
        sound.playSelect();
    }
  }

  setStatus(result.message, result.tone);
  renderScene();

  if (result.legComplete && !result.roundComplete) {
    confetti.burst(36);
  }

  if (result.roundComplete) {
    handleRoundWon();
  }
}

function triggerWaterPulse(kind) {
  appState.waterPulse = kind;
  clearTimeout(waterPulseTimer);
  waterPulseTimer = setTimeout(() => {
    appState.waterPulse = '';
    renderScene();
  }, 1050);
}

function handleHint() {
  if (appState.roundTransitioning || !appState.sim) return;
  const hint = getNextHint(appState.sim);
  if (!hint) return;
  appState.hintAction = hint.action;
  sound.playHint();
  setStatus(hint.text, '');
  renderScene();
}

function handleRoundWon() {
  appState.roundTransitioning = true;
  const lvl = currentLevel();
  const earnedIdx = appState.round;
  appState.round += 1;
  renderStars(earnedIdx);
  confetti.burst(70);

  if (appState.round >= lvl.rounds) {
    sound.playLevelComplete();
    setStatus(`Klasse! ${lvl.shortName} komplett geschafft!`, 'good');
    if (!appState.unlockedStickers.includes(lvl.id)) {
      appState.unlockedStickers.push(lvl.id);
      saveProgress();
      updateStickerBadge();
    }
    clearTimeout(roundTimer);
    roundTimer = setTimeout(() => {
      appState.roundTransitioning = false;
      showVictoryModal();
    }, 1050);
  } else {
    sound.playRoundWin();
    clearTimeout(roundTimer);
    roundTimer = setTimeout(() => {
      appState.roundTransitioning = false;
      startRound();
    }, 1500);
  }
}

function startRound() {
  clearTimeout(waterPulseTimer);
  clearTimeout(roundTimer);
  appState.waterPulse = '';
  appState.hintAction = null;
  appState.roundTransitioning = false;

  appState.sim = createState(currentLevel(), appState.round, { randomFn: Math.random });
  setStatus(appState.sim.lastMessage, '');
  renderScene();
}

function startLevel(index) {
  appState.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  appState.round = 0;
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
    const done = appState.unlockedStickers.includes(lvl.id);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'level-tile' + (idx === appState.levelIndex ? ' active' : '') + (done ? ' done' : '');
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
    const unlocked = appState.unlockedStickers.includes(lvl.id);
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
  dom.btnNextLevel.textContent = appState.levelIndex < LEVELS.length - 1 ? 'Nächste Stufe ➜' : 'Stufen-Auswahl 🗺️';
  dom.modalVictory.classList.remove('hidden');
  confetti.burst(95);
}

function closeAllModals() {
  dom.modalLevels.classList.add('hidden');
  dom.modalStickers.classList.add('hidden');
  dom.modalVictory.classList.add('hidden');
}

// Klick- & Tastatur-Events
dom.svgInteractives.forEach((el) => {
  const act = el.dataset.action;
  el.addEventListener('click', () => handleAction(act));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAction(act);
    }
  });
});

dom.ctrlButtons.forEach((btn) => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

dom.btnHint.addEventListener('click', handleHint);
dom.btnResetRound.addEventListener('click', () => {
  sound.playSelect();
  startRound();
});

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
  appState.unlockedStickers = [];
  saveProgress();
  updateStickerBadge();
  renderStickersModal();
  renderLevelsModal();
});

dom.btnSound.addEventListener('click', () => {
  appState.muted = !appState.muted;
  sound.setMuted(appState.muted);
  updateSoundUi();
  saveProgress();
  if (!appState.muted) sound.playSelect();
});

dom.btnReplayLevel.addEventListener('click', () => startLevel(appState.levelIndex));
dom.btnNextLevel.addEventListener('click', () => {
  if (appState.levelIndex < LEVELS.length - 1) {
    startLevel(appState.levelIndex + 1);
  } else {
    closeAllModals();
    renderLevelsModal();
    dom.modalLevels.classList.remove('hidden');
  }
});

document.addEventListener('keydown', (e) => {
  if (!dom.modalLevels.classList.contains('hidden') ||
      !dom.modalStickers.classList.contains('hidden') ||
      !dom.modalVictory.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }
  const map = {
    '1': 'toggleLeftGate',
    '2': 'emptyChamber',
    '3': 'fillChamber',
    '4': 'toggleRightGate',
    '5': 'moveBoat',
    ' ': 'moveBoat'
  };
  if (map[e.key]) {
    e.preventDefault();
    handleAction(map[e.key]);
  } else if (e.key.toLowerCase() === 'h') {
    handleHint();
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
startRound();
