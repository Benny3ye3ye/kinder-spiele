import { LEVELS, STORAGE_KEY } from './levels.js';
import {
  QWERTZ_ROWS,
  VOWELS,
  normalizeKey,
  getNextExpectedChar,
  matchInput,
  pickNextTarget,
  computeSpeedMultiplier,
  pickLaneX
} from './engine.js';
import { renderBalloonGraphic } from './balloons.js';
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
  playSky: document.getElementById('play-sky'),
  balloonLayer: document.getElementById('balloon-layer'),
  pauseOverlay: document.getElementById('pause-overlay'),
  btnResume: document.getElementById('btn-resume'),
  caughtProgress: document.getElementById('caught-progress'),
  statusPill: document.getElementById('status-pill'),
  btnSpeed: document.getElementById('btn-speed'),
  speedEmoji: document.getElementById('speed-emoji'),
  speedLabel: document.getElementById('speed-label'),
  btnPause: document.getElementById('btn-pause'),
  pauseEmoji: document.getElementById('pause-emoji'),
  btnHint: document.getElementById('btn-hint'),
  keyboard: document.getElementById('qwertz-keyboard'),
  modalVictory: document.getElementById('modal-victory'),
  victorySticker: document.getElementById('victory-sticker'),
  victoryTitle: document.getElementById('victory-title'),
  victoryText: document.getElementById('victory-text'),
  btnReplayLevel: document.getElementById('btn-replay-level'),
  btnNextLevel: document.getElementById('btn-next-level'),
  confettiCanvas: document.getElementById('confetti-canvas')
};

const confetti = new ConfettiOverlay(dom.confettiCanvas);
const keyButtonMap = new Map();

const state = {
  levelIndex: 0,
  starsEarned: 0,
  caughtInStar: 0,
  balloons: [],
  nextBalloonId: 1,
  colorCursor: 0,
  recentTargets: [],
  activeBalloonId: null,
  hintChar: null,
  hintBalloonId: null,
  slowMode: false,
  paused: false,
  levelWon: false,
  spawnCooldown: 0,
  lastFrameTs: 0,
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
    if (typeof data.slowMode === 'boolean') {
      state.slowMode = data.slowMode;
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
      slowMode: state.slowMode,
      lastLevel: state.levelIndex
    }));
  } catch {}
}

function currentLevel() {
  return LEVELS[state.levelIndex];
}

function isAnyModalOpen() {
  return !dom.modalLevels.classList.contains('hidden') ||
    !dom.modalStickers.classList.contains('hidden') ||
    !dom.modalVictory.classList.contains('hidden');
}

function setStatus(text, tone = '') {
  dom.statusPill.textContent = text;
  dom.statusPill.classList.remove('warn', 'good', 'hint');
  if (tone) dom.statusPill.classList.add(tone);
}

function updateSoundUi() {
  dom.btnSound.setAttribute('aria-pressed', String(state.muted));
  dom.soundIconOn.classList.toggle('hidden', state.muted);
  dom.soundIconOff.classList.toggle('hidden', !state.muted);
}

function updateSpeedUi() {
  dom.btnSpeed.setAttribute('aria-pressed', String(state.slowMode));
  dom.btnSpeed.classList.toggle('slow-on', state.slowMode);
  dom.speedEmoji.textContent = state.slowMode ? '🐢' : '🐇';
  dom.speedLabel.textContent = state.slowMode ? 'Langsam' : 'Normal';
}

function updatePauseUi() {
  dom.btnPause.setAttribute('aria-pressed', String(state.paused));
  dom.btnPause.classList.toggle('paused-on', state.paused);
  dom.pauseEmoji.textContent = state.paused ? '▶️' : '⏸️';
  dom.pauseOverlay.classList.toggle('hidden', !state.paused);
}

function updateStickerBadge() {
  dom.stickerCount.textContent = `${state.unlockedStickers.length}/${LEVELS.length}`;
}

function updateProgressBadge() {
  const lvl = currentLevel();
  dom.caughtProgress.textContent = `${state.caughtInStar}/${lvl.perStar}`;
}

function renderStars(justEarnedIndex = -1) {
  const lvl = currentLevel();
  dom.starsBar.innerHTML = '';
  for (let i = 0; i < lvl.stars; i++) {
    const slot = document.createElement('span');
    slot.className = 'star-slot' + (i < state.starsEarned ? ' earned' : '') + (i === justEarnedIndex ? ' just-earned' : '');
    slot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="star-shape" points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4" stroke-linejoin="round"/></svg>`;
    dom.starsBar.appendChild(slot);
  }
}

function buildKeyboard() {
  dom.keyboard.innerHTML = '';
  keyButtonMap.clear();
  QWERTZ_ROWS.forEach((row, rowIdx) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'kbd-row' + (rowIdx === 2 ? ' kbd-row-bottom' : '');
    row.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isUmlaut = ch === 'Ä' || ch === 'Ö' || ch === 'Ü';
      const isVowel = VOWELS.has(ch) && !isUmlaut;
      btn.className = 'kbd-key' + (isUmlaut ? ' umlaut' : isVowel ? ' vowel' : '');
      btn.dataset.key = ch;
      btn.textContent = ch;
      btn.setAttribute('aria-label', `Taste ${ch}`);
      btn.addEventListener('click', () => handleLetterInput(ch));
      rowEl.appendChild(btn);
      keyButtonMap.set(ch, btn);
    });
    dom.keyboard.appendChild(rowEl);
  });
}

function clearHintHighlight() {
  state.hintChar = null;
  state.hintBalloonId = null;
  keyButtonMap.forEach((btn) => btn.classList.remove('hint-glow'));
  state.balloons.forEach((b) => {
    if (b.el) b.el.classList.remove('hint-target');
  });
}

function flashKey(char, type) {
  const btn = keyButtonMap.get(char);
  if (!btn) return;
  const cls = type === 'hit' ? 'hit-flash' : 'miss-flash';
  btn.classList.remove('hit-flash', 'miss-flash', 'pressed');
  void btn.offsetWidth;
  btn.classList.add(cls, 'pressed');
  setTimeout(() => {
    btn.classList.remove(cls, 'pressed');
  }, 240);
}

function createBalloonElement(balloon) {
  const el = document.createElement('div');
  el.className = 'balloon-node';
  el.dataset.id = String(balloon.id);
  el.setAttribute('aria-label', `Ballon ${balloon.text}`);
  el.innerHTML = renderBalloonGraphic(balloon);
  el.addEventListener('click', () => {
    if (state.paused || state.levelWon) return;
    state.activeBalloonId = balloon.id;
    const nextCh = balloon.text[balloon.typedCount];
    if (nextCh) {
      sound.playSelect();
      setStatus(`Tippe „${nextCh}“ auf der Tastatur, um den Ballon ${balloon.text} zu fangen!`, 'hint');
    }
  });
  return el;
}

function refreshBalloonDom(balloon) {
  if (!balloon.el) return;
  balloon.el.innerHTML = renderBalloonGraphic(balloon);
  balloon.el.classList.toggle('hint-target', state.hintBalloonId === balloon.id);
}

function positionBalloonDom(balloon) {
  if (!balloon.el) return;
  const skyHeight = dom.playSky.clientHeight || 360;
  const balloonHeight = balloon.text.length > 1 ? 112 : 128;
  const maxTravel = Math.max(80, skyHeight - balloonHeight - 26);
  const topPx = (balloon.y / 100) * maxTravel;
  const swayPx = Math.sin(balloon.swayPhase) * 8;
  balloon.el.style.left = `calc(${balloon.x}% + ${swayPx.toFixed(1)}px)`;
  balloon.el.style.top = `${topPx.toFixed(1)}px`;
}

function spawnBalloon() {
  const lvl = currentLevel();
  const active = state.balloons.filter((b) => !b.popped);
  if (active.length >= lvl.maxActive) return;

  const target = pickNextTarget(
    lvl,
    state.recentTargets,
    active.map((b) => b.text)
  );
  state.recentTargets.push(target);
  if (state.recentTargets.length > 10) state.recentTargets.shift();

  const isWide = target.length > 1;
  const balloon = {
    id: state.nextBalloonId++,
    text: target,
    typedCount: 0,
    x: pickLaneX(active, isWide),
    y: -4,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 1.3 + Math.random() * 0.7,
    colorIndex: state.colorCursor++,
    popped: false,
    el: null
  };

  balloon.el = createBalloonElement(balloon);
  dom.balloonLayer.appendChild(balloon.el);
  positionBalloonDom(balloon);
  state.balloons.push(balloon);
}

function clearBalloons() {
  state.balloons = [];
  state.activeBalloonId = null;
  dom.balloonLayer.innerHTML = '';
}

function handleBalloonCaught(balloon) {
  balloon.popped = true;
  if (state.activeBalloonId === balloon.id) {
    state.activeBalloonId = null;
  }

  // Konfetti direkt an der Ballon-Position
  if (balloon.el) {
    const rect = balloon.el.getBoundingClientRect();
    confetti.burst(24, rect.left + rect.width / 2, rect.top + rect.height * 0.42);
    balloon.el.classList.add('popping');
    const elToRemove = balloon.el;
    setTimeout(() => elToRemove.remove(), 290);
  }

  state.balloons = state.balloons.filter((b) => b.id !== balloon.id);
  state.caughtInStar += 1;
  updateProgressBadge();

  const lvl = currentLevel();
  if (state.caughtInStar >= lvl.perStar) {
    const earnedIdx = state.starsEarned;
    state.starsEarned += 1;
    state.caughtInStar = 0;
    renderStars(earnedIdx);
    updateProgressBadge();
    clearBalloons();
    confetti.burst(80);

    if (state.starsEarned >= lvl.stars) {
      state.levelWon = true;
      sound.playLevelComplete();
      setStatus(`Fantastisch! ${lvl.shortName} komplett geschafft!`, 'good');
      if (!state.unlockedStickers.includes(lvl.id)) {
        state.unlockedStickers.push(lvl.id);
        saveProgress();
        updateStickerBadge();
      }
      setTimeout(() => showVictoryModal(), 900);
    } else {
      sound.playStarWon();
      setStatus(`Juhu! Stern ${state.starsEarned} von ${lvl.stars} gewonnen – weiter geht's!`, 'good');
      state.spawnCooldown = 1.05;
    }
  } else {
    sound.playPop();
    const praise = balloon.text.length > 1
      ? `Toll gelesen! „${balloon.text}“ gefangen!`
      : `Super! Ballon „${balloon.text}“ gefangen!`;
    setStatus(praise, 'good');
    state.spawnCooldown = 0.25;
  }
}

function handleLetterInput(rawKey) {
  if (state.paused || state.levelWon || isAnyModalOpen()) return;
  const norm = normalizeKey(rawKey);
  if (!norm) return;

  const result = matchInput(state.balloons, norm, state.activeBalloonId);
  if (result.matched) {
    clearHintHighlight();
    flashKey(norm, 'hit');
    const balloon = state.balloons.find((b) => b.id === result.balloonId);
    if (!balloon) return;

    balloon.typedCount = result.nextTypedCount;
    state.activeBalloonId = balloon.id;

    if (result.completed) {
      handleBalloonCaught(balloon);
    } else {
      sound.playStepHit(balloon.typedCount - 1);
      refreshBalloonDom(balloon);
      setStatus(`Prima! Weiter mit „${result.expectedChar}“ für ${balloon.text}!`, 'good');
    }
  } else {
    flashKey(norm, 'miss');
    sound.playOops();
    if (result.expectedChar) {
      setStatus(`Fast! Gesucht wird gerade „${result.expectedChar}“ – probier's nochmal!`, 'warn');
    } else {
      setStatus('Gleich kommt der nächste Ballon!', '');
    }
  }
}

function handleHint() {
  if (state.paused || state.levelWon || isAnyModalOpen()) return;
  const target = getNextExpectedChar(state.balloons, state.activeBalloonId);
  if (!target || !target.char) return;

  clearHintHighlight();
  state.hintChar = target.char;
  state.hintBalloonId = target.balloonId;
  state.activeBalloonId = target.balloonId;

  const btn = keyButtonMap.get(target.char);
  if (btn) btn.classList.add('hint-glow');
  if (target.balloon?.el) target.balloon.el.classList.add('hint-target');

  sound.playHint();
  setStatus(`Tipp: Die lila Taste „${target.char}“ passt zum Ballon ${target.balloon.text}!`, 'hint');
}

function togglePause(forceValue = null) {
  if (state.levelWon) return;
  state.paused = forceValue === null ? !state.paused : Boolean(forceValue);
  updatePauseUi();
  sound.playSelect();
  if (!state.paused) {
    state.lastFrameTs = performance.now();
  }
}

function startLevel(index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.starsEarned = 0;
  state.caughtInStar = 0;
  state.levelWon = false;
  state.paused = false;
  state.recentTargets = [];
  state.spawnCooldown = 0.2;
  clearHintHighlight();
  clearBalloons();
  saveProgress();

  const lvl = currentLevel();
  dom.levelBadge.textContent = lvl.badge;
  dom.levelName.textContent = lvl.shortName;
  renderStars();
  updateProgressBadge();
  updatePauseUi();
  closeAllModals();

  const intro = lvl.kind === 'word'
    ? 'Tippe die Wörter Buchstabe für Buchstabe!'
    : lvl.kind === 'syllable'
      ? 'Tippe erst den ersten, dann den zweiten Buchstaben der Silbe!'
      : 'Tippe den Buchstaben auf dem Ballon – mit Tastatur oder unten!';
  setStatus(intro, '');

  spawnBalloon();
  state.lastFrameTs = performance.now();
}

function tick(now) {
  requestAnimationFrame(tick);

  if (!state.lastFrameTs) {
    state.lastFrameTs = now;
    return;
  }

  const dt = Math.min(0.05, Math.max(0, (now - state.lastFrameTs) / 1000));
  state.lastFrameTs = now;

  if (state.paused || state.levelWon || isAnyModalOpen()) return;

  const lvl = currentLevel();
  const speed = lvl.speed * computeSpeedMultiplier(state.slowMode);

  // Nachspawnen
  const activeCount = state.balloons.filter((b) => !b.popped).length;
  if (activeCount < lvl.maxActive) {
    state.spawnCooldown -= dt;
    if (state.spawnCooldown <= 0) {
      // Bei 2 Ballons erst spawnen, wenn der erste schon ein Stück unten ist
      const canSpawnSecond = activeCount === 0 || state.balloons.every((b) => b.y > 30);
      if (canSpawnSecond) {
        spawnBalloon();
        state.spawnCooldown = 1.6;
      }
    }
  }

  // Ballons sanft nach unten bewegen
  for (const balloon of state.balloons) {
    if (balloon.popped) continue;
    balloon.y += speed * dt;
    balloon.swayPhase += balloon.swaySpeed * dt;

    // Sanftes Wieder-Aufsteigen statt Game Over!
    if (balloon.y >= 100) {
      balloon.y = -4;
      balloon.typedCount = 0;
      balloon.x = pickLaneX(
        state.balloons.filter((other) => other.id !== balloon.id && !other.popped),
        balloon.text.length > 1
      );
      refreshBalloonDom(balloon);
      if (balloon.el) {
        balloon.el.classList.remove('bouncing');
        void balloon.el.offsetWidth;
        balloon.el.classList.add('bouncing');
      }
      sound.playBoing();
      setStatus(`Hoppla! Der Ballon mit ${balloon.text} fliegt nochmal hoch – versuch es gleich!`, '');
    }

    positionBalloonDom(balloon);
  }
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
  state.lastFrameTs = performance.now();
}

// Physische Tastatur (inkl. Ä, Ö, Ü)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (isAnyModalOpen()) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }

  if (e.key === ' ') {
    e.preventDefault();
    togglePause();
    return;
  }

  const norm = normalizeKey(e.key);
  if (norm) {
    e.preventDefault();
    handleLetterInput(norm);
  }
});

// Events
dom.btnLevels.addEventListener('click', () => {
  sound.playSelect();
  renderLevelsModal();
  dom.modalLevels.classList.remove('hidden');
});
dom.btnCloseLevels.addEventListener('click', () => {
  closeAllModals();
  if (state.balloons.length === 0 && !state.levelWon) spawnBalloon();
});

dom.btnStickers.addEventListener('click', () => {
  sound.playSelect();
  renderStickersModal();
  dom.modalStickers.classList.remove('hidden');
});
dom.btnCloseStickers.addEventListener('click', () => closeAllModals());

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

dom.btnSpeed.addEventListener('click', () => {
  state.slowMode = !state.slowMode;
  updateSpeedUi();
  saveProgress();
  sound.playSelect();
  setStatus(state.slowMode ? '🐢 Schnecken-Tempo an – ganz entspannt!' : '🐇 Normales Tempo an!', '');
});

dom.btnPause.addEventListener('click', () => togglePause());
dom.btnResume.addEventListener('click', () => togglePause(false));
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
buildKeyboard();
updateSoundUi();
updateSpeedUi();
updatePauseUi();
updateStickerBadge();
renderLevelsModal();
dom.levelBadge.textContent = currentLevel().badge;
dom.levelName.textContent = currentLevel().shortName;
renderStars();
updateProgressBadge();
spawnBalloon();
requestAnimationFrame(tick);
