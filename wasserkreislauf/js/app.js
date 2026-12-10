import { LEVELS, STORAGE_KEY } from './levels.js';
import { createState, triggerAction, getNextHint, isMissionComplete } from './simulation.js';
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
  missionBadge: document.getElementById('mission-badge'),
  stepProgress: document.getElementById('step-progress'),
  statusPill: document.getElementById('status-pill'),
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
  stationSun: document.getElementById('station-sun'),
  stationCloud: document.getElementById('station-cloud'),
  stationPump: document.getElementById('station-pump'),
  stationHouse: document.getElementById('station-house'),
  stationTreatment: document.getElementById('station-treatment'),
  cloudReadyBadge: document.getElementById('cloud-ready-badge'),
  fxVapor: document.getElementById('fx-vapor'),
  fxRain: document.getElementById('fx-rain'),
  fxShower: document.getElementById('fx-shower'),
  fxClean: document.getElementById('fx-clean'),
  damWater: document.getElementById('dam-water'),
  damShine: document.getElementById('dam-shine'),
  damBadgeText: document.getElementById('dam-badge-text'),
  riverStream: document.getElementById('river-stream'),
  riverFlowDashes: document.getElementById('river-flow-dashes'),
  towerWater: document.getElementById('tower-water'),
  towerWaterTop: document.getElementById('tower-water-top'),
  pumpGear: document.getElementById('pump-gear'),
  pipePumpFill: document.getElementById('pipe-pump-fill'),
  pipePumpFlow: document.getElementById('pipe-pump-flow'),
  pipeHouseFill: document.getElementById('pipe-house-fill'),
  pipeHouseFlow: document.getElementById('pipe-house-flow'),
  pipeWasteFill: document.getElementById('pipe-waste-fill'),
  pipeWasteFlow: document.getElementById('pipe-waste-flow'),
  pipeReturnFill: document.getElementById('pipe-return-fill'),
  pipeReturnFlow: document.getElementById('pipe-return-flow'),
  clarifierWater: document.getElementById('clarifier-water'),
  stationButtons: Array.from(document.querySelectorAll('.station-btn')),
  svgStations: Array.from(document.querySelectorAll('.svg-station'))
};

const confetti = new ConfettiOverlay(dom.confettiCanvas);

const appState = {
  levelIndex: 0,
  round: 0,
  sim: null,
  hintAction: null,
  rainBurst: false,
  pumpBurst: false,
  roundTransitioning: false,
  unlockedStickers: [],
  muted: false
};

let rainTimer = null;
let pumpTimer = null;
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

function computeProgressLabel(sim) {
  if (sim.mode === 'quiz') {
    return { title: 'Frage', value: `${appState.round + 1}/${currentLevel().rounds}` };
  }
  if (sim.mode === 'rain') {
    const steps = (sim.cloudLevel >= 100 ? 1 : 0) + (sim.rainCount >= 1 ? 2 : 0);
    return { title: 'Schritte', value: `${Math.min(2, steps)}/2` };
  }
  if (sim.mode === 'shower') {
    const done = ['sun', 'cloud', 'pump', 'house'].filter((s) => sim.completedSteps.includes(s)).length;
    return { title: 'Schritte', value: `${done}/4` };
  }
  if (sim.mode === 'drought') {
    const rainDone = Math.min(2, sim.rainCount);
    const tail = ['pump', 'house', 'treatment'].filter((s) => sim.completedSteps.includes(s)).length;
    return { title: 'Schritte', value: `${rainDone + tail}/5` };
  }
  const done = sim.completedSteps.length;
  return { title: 'Schritte', value: `${Math.min(5, done)}/5` };
}

function renderScene() {
  const sim = appState.sim;
  if (!sim) return;

  // Fortschritt-Badge
  const prog = computeProgressLabel(sim);
  dom.missionBadge.querySelector('span').textContent = prog.title;
  dom.stepProgress.textContent = prog.value;

  // Sonne & Wasserdampf
  dom.stationSun.classList.toggle('is-active', sim.sunActive);
  dom.fxVapor.classList.toggle('active', sim.sunActive);

  // Wolke & Regen
  dom.stationCloud.classList.toggle('over-mountain', sim.cloudOverMountain);
  dom.stationCloud.classList.toggle('cloud-full', sim.cloudLevel >= 100);
  dom.cloudReadyBadge.setAttribute('opacity', sim.cloudLevel >= 100 ? '1' : '0');
  dom.fxRain.classList.toggle('active', appState.rainBurst);

  // Stausee & Bergfluss (dam clip y: 386 unten, 326 voll)
  const damY = 386 - (sim.riverLevel / 100) * 58;
  dom.damWater.setAttribute('y', damY.toFixed(1));
  dom.damShine.setAttribute('opacity', sim.riverLevel > 10 ? '0.85' : '0');
  dom.damBadgeText.textContent = `Stausee ${Math.round(sim.riverLevel)}%`;
  dom.riverStream.setAttribute('opacity', sim.riverLevel > 0 ? String(0.35 + (sim.riverLevel / 100) * 0.65) : '0.08');
  dom.riverFlowDashes.setAttribute('opacity', appState.rainBurst || sim.riverLevel >= 75 ? '0.9' : '0');

  // Wasserturm (clip y: 244 unten, 184 voll)
  const towerY = 244 - (sim.towerLevel / 100) * 60;
  dom.towerWater.setAttribute('y', towerY.toFixed(1));
  dom.towerWaterTop.setAttribute('cy', towerY.toFixed(1));
  dom.towerWaterTop.setAttribute('opacity', sim.towerLevel > 5 ? '0.85' : '0');

  // Pumpe & Rohre
  dom.pumpGear.classList.toggle('spinning', appState.pumpBurst);
  dom.pipePumpFill.setAttribute('opacity', sim.towerLevel > 0 ? '0.95' : '0.2');
  dom.pipePumpFlow.setAttribute('opacity', appState.pumpBurst ? '0.95' : '0');

  dom.pipeHouseFill.setAttribute('opacity', sim.towerLevel >= 35 || sim.showerDone ? '0.95' : '0.2');
  dom.pipeHouseFlow.setAttribute('opacity', sim.showerActive ? '0.95' : '0');

  // Dusche
  dom.fxShower.classList.toggle('active', sim.showerActive);

  // Abwasser & Kläranlage
  dom.pipeWasteFill.setAttribute('opacity', sim.wastewaterLevel > 0 || sim.treatmentDone ? '0.95' : '0.22');
  dom.pipeWasteFlow.setAttribute('opacity', sim.wastewaterLevel > 0 ? '0.9' : '0');

  if (sim.wastewaterLevel > 0) {
    dom.clarifierWater.setAttribute('fill', '#A8A29E');
    dom.clarifierWater.setAttribute('opacity', '0.92');
  } else if (sim.treatmentDone) {
    dom.clarifierWater.setAttribute('fill', '#38BDF8');
    dom.clarifierWater.setAttribute('opacity', '0.95');
  } else {
    dom.clarifierWater.setAttribute('fill', '#38BDF8');
    dom.clarifierWater.setAttribute('opacity', '0.35');
  }

  dom.fxClean.classList.toggle('active', sim.cleanReturn);
  dom.pipeReturnFill.setAttribute('opacity', sim.cleanReturn ? '0.95' : '0.2');
  dom.pipeReturnFlow.setAttribute('opacity', sim.cleanReturn ? '0.95' : '0');

  // Station-Highlights (Hinweis & erledigt)
  const hint = appState.hintAction;
  dom.svgStations.forEach((el) => {
    const act = el.dataset.action;
    el.classList.toggle('is-hinted', hint === act);
    el.classList.toggle('is-done', sim.mode !== 'quiz' && sim.completedSteps.includes(act));
  });

  dom.stationButtons.forEach((btn) => {
    const act = btn.dataset.action;
    btn.classList.toggle('is-hinted', hint === act);
    btn.classList.toggle('is-done', sim.mode !== 'quiz' && sim.completedSteps.includes(act));
  });
}

function playEffectSound(effect, ok) {
  if (!ok) {
    sound.playOops();
    return;
  }
  switch (effect) {
    case 'evaporate':
    case 'sun':
      sound.playSun();
      break;
    case 'rain':
    case 'cloud':
      sound.playRain();
      break;
    case 'pump':
      sound.playPump();
      break;
    case 'shower':
    case 'house':
      sound.playShower();
      break;
    case 'clean':
    case 'treatment':
      sound.playClean();
      break;
    default:
      sound.playSelect();
  }
}

function handleStationTrigger(action) {
  if (appState.roundTransitioning || !appState.sim) return;
  if (isMissionComplete(appState.sim)) return;

  const result = triggerAction(appState.sim, action);
  appState.sim = result.state;
  appState.hintAction = null;

  playEffectSound(result.effect, result.ok);
  setStatus(result.message, result.tone);

  if (result.ok && (result.effect === 'rain' || result.effect === 'cloud')) {
    appState.rainBurst = true;
    clearTimeout(rainTimer);
    rainTimer = setTimeout(() => {
      appState.rainBurst = false;
      renderScene();
    }, 1500);
  }

  if (result.ok && result.effect === 'pump') {
    appState.pumpBurst = true;
    clearTimeout(pumpTimer);
    pumpTimer = setTimeout(() => {
      appState.pumpBurst = false;
      renderScene();
    }, 1400);
  }

  renderScene();

  if (result.missionComplete) {
    handleRoundWon();
  }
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
  confetti.burst(65);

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
  clearTimeout(rainTimer);
  clearTimeout(pumpTimer);
  clearTimeout(roundTimer);
  appState.rainBurst = false;
  appState.pumpBurst = false;
  appState.hintAction = null;
  appState.roundTransitioning = false;

  appState.sim = createState(currentLevel(), appState.round);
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

// Klick- & Tastatur-Events auf SVG-Stationen und Buttons
dom.svgStations.forEach((el) => {
  const act = el.dataset.action;
  el.addEventListener('click', () => handleStationTrigger(act));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleStationTrigger(act);
    }
  });
});

dom.stationButtons.forEach((btn) => {
  btn.addEventListener('click', () => handleStationTrigger(btn.dataset.action));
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
  const map = { '1': 'sun', '2': 'cloud', '3': 'pump', '4': 'house', '5': 'treatment' };
  if (map[e.key]) {
    handleStationTrigger(map[e.key]);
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
