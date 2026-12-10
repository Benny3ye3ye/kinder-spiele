import { LEVELS, STORAGE_KEY } from './levels.js';
import { MONEY_DEFS } from './items.js';
import {
  generateTask,
  sumMoney,
  formatMoney,
  evaluatePayment,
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
  stallDisplay: document.getElementById('stall-display'),
  trayCard: document.querySelector('.tray-card'),
  trayTitle: document.getElementById('tray-title'),
  traySumPill: document.getElementById('tray-sum-pill'),
  traySumValue: document.getElementById('tray-sum-value'),
  btnToggleSum: document.getElementById('btn-toggle-sum'),
  trayCoins: document.getElementById('tray-coins'),
  statusPill: document.getElementById('status-pill'),
  walletGrid: document.getElementById('wallet-grid'),
  btnClear: document.getElementById('btn-clear'),
  btnHint: document.getElementById('btn-hint'),
  btnPay: document.getElementById('btn-pay'),
  btnPayLabel: document.getElementById('btn-pay-label'),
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
  task: null,
  tray: [], // Array von { id, cents }
  nextCoinId: 1,
  recentSignatures: [],
  showSum: true,
  hint: null, // { action, coinCents }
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

function trayCentsList() {
  return state.tray.map((item) => item.cents);
}

function preferCentsMode() {
  return currentLevel().category === 'cent';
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

function updateStickerBadge() {
  dom.stickerCount.textContent = `${state.unlockedStickers.length}/${LEVELS.length}`;
}

function updateSumUi() {
  dom.btnToggleSum.setAttribute('aria-pressed', String(state.showSum));
  dom.traySumPill.classList.toggle('hidden', !state.showSum);
  const sum = sumMoney(trayCentsList());
  dom.traySumValue.textContent = formatMoney(sum, preferCentsMode());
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

function renderStall() {
  const task = state.task;
  if (!task) return;
  dom.stallDisplay.innerHTML = '';

  task.items.forEach((item, idx) => {
    if (idx > 0) {
      const plus = document.createElement('span');
      plus.className = 'stall-operator';
      plus.textContent = '+';
      plus.setAttribute('aria-hidden', 'true');
      dom.stallDisplay.appendChild(plus);
    }
    const card = document.createElement('div');
    card.className = 'shop-item-card';
    card.innerHTML = `
      <div class="shop-item-art">${item.svg}</div>
      <div class="shop-item-info">
        <span class="shop-item-name">${item.name}</span>
        <span class="price-tag">${formatMoney(item.priceCents, item.priceCents < 100)}</span>
      </div>
    `;
    dom.stallDisplay.appendChild(card);
  });

  if (task.mode === 'change') {
    const billDef = MONEY_DEFS[task.paidCents];
    const paidBox = document.createElement('div');
    paidBox.className = 'customer-paid-box';
    paidBox.innerHTML = `
      <div class="customer-paid-text">
        <span class="customer-paid-label">Kunde bezahlt mit:</span>
        <span class="customer-paid-sub">Wie viel Rückgeld?</span>
      </div>
      <div class="paid-bill-art">${billDef ? billDef.svg : formatMoney(task.paidCents)}</div>
    `;
    dom.stallDisplay.appendChild(paidBox);
  }

  dom.trayTitle.textContent = task.mode === 'change' ? '🪙 Rückgeld-Teller' : '🪙 Bezahl-Teller';
  dom.btnPayLabel.textContent = task.mode === 'change' ? 'Rückgeld geben!' : 'Bezahlen!';
}

function renderTray() {
  dom.trayCoins.innerHTML = '';
  dom.trayCard.classList.toggle('celebrate', state.roundWon);

  if (state.tray.length === 0) {
    const ph = document.createElement('div');
    ph.className = 'tray-placeholder';
    ph.textContent = state.task?.mode === 'change'
      ? 'Lege das Rückgeld aus dem Geldbeutel hierher!'
      : 'Tippe unten auf Münzen oder Scheine, um sie hierher zu legen!';
    dom.trayCoins.appendChild(ph);
  } else {
    let highlightedOnce = false;
    state.tray.forEach((entry) => {
      const def = MONEY_DEFS[entry.cents];
      if (!def) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      const isHintRemove = !highlightedOnce && state.hint?.action === 'remove' && state.hint.coinCents === entry.cents;
      if (isHintRemove) highlightedOnce = true;
      btn.className = `tray-money-btn ${def.kind}` + (isHintRemove ? ' hint-remove' : '');
      btn.setAttribute('aria-label', `${def.label} wieder wegnehmen`);
      btn.title = 'Tippen zum Wegnehmen';
      btn.innerHTML = def.svg;
      btn.addEventListener('click', () => handleRemoveCoin(entry.id));
      dom.trayCoins.appendChild(btn);
    });
  }

  updateSumUi();
}

function renderWallet() {
  const lvl = currentLevel();
  dom.walletGrid.innerHTML = '';

  lvl.denominations.forEach((cents) => {
    const def = MONEY_DEFS[cents];
    if (!def) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    const isHintAdd = state.hint?.action === 'add' && state.hint.coinCents === cents;
    btn.className = `money-btn ${def.kind}` + (isHintAdd ? ' hint-choice' : '');
    btn.dataset.cents = String(cents);
    btn.setAttribute('aria-label', `${def.label} auf den Teller legen`);
    btn.innerHTML = `${def.svg}<span>${def.label}</span>`;
    btn.addEventListener('click', () => handleAddCoin(cents));
    dom.walletGrid.appendChild(btn);
  });

  dom.btnPay.classList.toggle('hint-pay', state.hint?.action === 'pay');
}

function clearHint() {
  state.hint = null;
  dom.btnPay.classList.remove('hint-pay');
}

function handleAddCoin(cents) {
  if (state.roundWon || !state.task) return;
  if (state.tray.length >= 24) {
    sound.playOops();
    setStatus('Der Teller ist schon richtig voll – tippe auf Münzen zum Wegnehmen!', 'warn');
    return;
  }

  clearHint();
  state.tray.push({ id: state.nextCoinId++, cents });
  const def = MONEY_DEFS[cents];
  sound.playCoin(def?.kind === 'bill');
  renderTray();
  renderWallet();

  const total = sumMoney(trayCentsList());
  if (state.showSum) {
    setStatus(`Du hast jetzt ${formatMoney(total, preferCentsMode())} auf dem Teller.`, '');
  } else {
    setStatus(`${def.label} dazugelegt! Tippe auf „${dom.btnPayLabel.textContent}“, wenn es stimmt.`, '');
  }
}

function handleRemoveCoin(coinId) {
  if (state.roundWon) return;
  const idx = state.tray.findIndex((item) => item.id === coinId);
  if (idx === -1) return;
  const [removed] = state.tray.splice(idx, 1);
  clearHint();
  sound.playRemove();
  renderTray();
  renderWallet();
  setStatus(`${formatMoney(removed.cents, removed.cents < 100)} wieder zurück in den Geldbeutel gelegt!`, '');
}

function handleClearTray() {
  if (state.roundWon || state.tray.length === 0) return;
  state.tray = [];
  clearHint();
  sound.playRemove();
  renderTray();
  renderWallet();
  setStatus('Teller geleert – probiere es neu!', '');
}

function handleHint() {
  if (state.roundWon || !state.task) return;
  const hint = findBestHint(trayCentsList(), state.task.targetCents, currentLevel().denominations);
  state.hint = hint;
  sound.playHint();
  setStatus(hint.message, 'hint');
  renderTray();
  renderWallet();
}

function shakeTray() {
  dom.trayCard.classList.remove('shake');
  void dom.trayCard.offsetWidth;
  dom.trayCard.classList.add('shake');
}

function handlePay() {
  if (state.roundWon || !state.task) return;
  const result = evaluatePayment(trayCentsList(), state.task.targetCents);
  const preferCents = preferCentsMode();

  if (result.status === 'exact') {
    handleRoundWon();
    return;
  }

  sound.playOops();
  shakeTray();

  if (result.status === 'too_little') {
    if (result.currentCents === 0) {
      setStatus('Der Teller ist noch leer – lege zuerst Münzen oder Scheine darauf!', 'warn');
    } else if (state.showSum) {
      setStatus(`Noch ein kleines bisschen zu wenig! Es fehlen noch ${formatMoney(result.diffCents, preferCents)}.`, 'warn');
    } else {
      setStatus('Das ist noch etwas zu wenig – lege noch Geld dazu!', 'warn');
    }
  } else {
    const excess = Math.abs(result.diffCents);
    if (state.showSum) {
      setStatus(`Hoppla, das sind ${formatMoney(excess, preferCents)} zu viel! Tippe auf eine Münze oben zum Wegnehmen.`, 'warn');
    } else {
      setStatus('Hoppla, das ist etwas zu viel! Tippe auf Geld auf dem Teller, um es wegzunehmen.', 'warn');
    }
  }
}

function handleRoundWon() {
  state.roundWon = true;
  clearHint();
  renderWallet();

  const lvl = currentLevel();
  const earnedIdx = state.round;
  state.round += 1;
  renderTray();
  renderStars(earnedIdx);
  confetti.burst(70);

  if (state.round >= lvl.rounds) {
    sound.playLevelComplete();
    setStatus(`Klasse! ${lvl.shortName} komplett gemeistert!`, 'good');
    if (!state.unlockedStickers.includes(lvl.id)) {
      state.unlockedStickers.push(lvl.id);
      saveProgress();
      updateStickerBadge();
    }
    setTimeout(() => showVictoryModal(), 950);
  } else {
    sound.playCashRegister();
    const praise = state.task.mode === 'change'
      ? `Perfektes Rückgeld (${formatMoney(state.task.targetCents)})! Nächster Kunde kommt!`
      : `Kling-Klang! Genau ${formatMoney(state.task.targetCents, preferCentsMode())} bezahlt – nächster Einkauf!`;
    setStatus(praise, 'good');
    setTimeout(() => startRound(), 1350);
  }
}

function startRound() {
  const lvl = currentLevel();
  const task = generateTask(lvl, state.recentSignatures);
  state.task = task;
  state.recentSignatures.push(task.signature);
  if (state.recentSignatures.length > 8) state.recentSignatures.shift();

  state.tray = [];
  state.roundWon = false;
  clearHint();

  renderStall();
  renderTray();
  renderWallet();

  if (task.mode === 'change') {
    setStatus(`Der Artikel kostet ${formatMoney(task.totalPriceCents)} und der Kunde gibt ${formatMoney(task.paidCents)}. Wie viel Rückgeld bekommt er?`, '');
  } else if (task.items.length === 2) {
    setStatus(`Rechne beide Preise zusammen und lege das Geld auf den Teller!`, '');
  } else {
    setStatus(`Lege genau ${formatMoney(task.targetCents, preferCentsMode())} auf den Teller und tippe auf „Bezahlen!“`, '');
  }
}

function startLevel(index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.round = 0;
  state.recentSignatures = [];
  const lvl = currentLevel();
  state.showSum = Boolean(lvl.defaultShowSum);
  saveProgress();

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

// Tastatur-Bedienung
document.addEventListener('keydown', (e) => {
  if (!dom.modalLevels.classList.contains('hidden') ||
      !dom.modalStickers.classList.contains('hidden') ||
      !dom.modalVictory.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAllModals();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    handlePay();
  } else if (e.key === 'Backspace' || e.key === 'Delete') {
    if (state.tray.length > 0) {
      handleRemoveCoin(state.tray[state.tray.length - 1].id);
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

dom.btnToggleSum.addEventListener('click', () => {
  state.showSum = !state.showSum;
  sound.playSelect();
  updateSumUi();
});

dom.btnClear.addEventListener('click', handleClearTray);
dom.btnHint.addEventListener('click', handleHint);
dom.btnPay.addEventListener('click', handlePay);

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
state.showSum = Boolean(currentLevel().defaultShowSum);
updateSoundUi();
updateStickerBadge();
renderLevelsModal();
dom.levelBadge.textContent = currentLevel().badge;
dom.levelName.textContent = currentLevel().shortName;
renderStars();
startRound();
