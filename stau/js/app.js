import { LEVELS, parseCard } from './levels.js';
import { findNextOptimalMove } from './solver.js';
import { sound } from './audio.js';
import { TrafficBoard } from './board.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'stau_alarm_progress_v1';

const PRAISE = [
  'Wruuum! Frei gefahren! 🚗✨',
  'Spitze geschoben! 🌟',
  'Freie Fahrt für den Flitzer! 🎉',
  'Super gelöst! Weiter geht’s! ⭐',
  'Mega! Der Stau ist weg! 🏆'
];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLevels: [], muted: false };
    const parsed = JSON.parse(raw);
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      muted: Boolean(parsed.muted)
    };
  } catch {
    return { completedLevels: [], muted: false };
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

class TrafficApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.currentLevel = LEVELS[0];
    this.cardIndex = 0;
    this.moves = 0;
    this.history = [];
    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);
    this.board = new TrafficBoard(this.dom.parkingGrid, this.dom.exitGate, {
      onMove: (prevPos) => this._handleMove(prevPos),
      onBump: () => sound.playHorn(),
      onWin: () => this._handleWin()
    });

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateStickerBadge();
    this._renderLevelsGrid();

    // Stufe 1 im Hintergrund vorbereiten und freundliches Auswahlmenü zeigen
    this.startLevel(LEVELS[0]);
    this.openModal(this.dom.modalLevels);
  }

  _cacheDom() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      confettiCanvas: $('confetti-canvas'),
      parkingGrid: $('parking-grid'),
      exitGate: $('exit-gate'),
      btnLevels: $('btn-levels'),
      levelBadge: $('level-badge'),
      levelName: $('level-name'),
      starsBar: $('stars-bar'),
      btnInstall: $('btn-install'),
      btnStickers: $('btn-stickers'),
      stickerCount: $('sticker-count'),
      btnSound: $('btn-sound'),
      soundIconOn: $('sound-icon-on'),
      soundIconOff: $('sound-icon-off'),
      statusPill: $('status-pill'),
      movesCount: $('moves-count'),
      btnUndo: $('btn-undo'),
      btnReset: $('btn-reset'),
      btnHint: $('btn-hint'),
      modalLevels: $('modal-levels'),
      btnCloseLevels: $('btn-close-levels'),
      levelsGrid: $('levels-grid'),
      modalVictory: $('modal-victory'),
      victorySticker: $('victory-sticker'),
      victoryTitle: $('victory-title'),
      victoryText: $('victory-text'),
      btnReplayLevel: $('btn-replay-level'),
      btnNextLevel: $('btn-next-level'),
      modalStickers: $('modal-stickers'),
      btnCloseStickers: $('btn-close-stickers'),
      stickersGrid: $('stickers-grid'),
      btnResetProgress: $('btn-reset-progress')
    };
  }

  _bindUi() {
    this.dom.btnLevels.addEventListener('click', () => {
      sound.playPop();
      this._renderLevelsGrid();
      this.openModal(this.dom.modalLevels);
    });

    this.dom.btnCloseLevels.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalLevels);
    });

    this.dom.btnSound.addEventListener('click', () => {
      this.progress.muted = !this.progress.muted;
      sound.setMuted(this.progress.muted);
      saveProgress(this.progress);
      this._updateSoundButton();
      if (!this.progress.muted) sound.playPop();
    });

    this.dom.btnUndo.addEventListener('click', () => {
      if (this.history.length === 0 || this.board.locked) return;
      sound.playPop();
      const prev = this.history.pop();
      this.moves = Math.max(0, this.moves - 1);
      this.board.setState(prev);
      this._updateControls();
    });

    this.dom.btnReset.addEventListener('click', () => {
      if (this.board.locked) return;
      sound.playPop();
      this._loadCurrentCard();
    });

    this.dom.btnHint.addEventListener('click', () => {
      if (this.board.locked) return;
      sound.playHint();
      const move = findNextOptimalMove(this.board.getCarsSnapshot());
      if (move) {
        this.board.showHint(move);
        this.dom.statusPill.textContent = 'Tipp: Schiebe das blinkende Fahrzeug in Pfeilrichtung! 💡';
      }
    });

    // Sieg-Modal
    this.dom.btnReplayLevel.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalVictory);
      this.startLevel(this.currentLevel);
    });

    this.dom.btnNextLevel.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalVictory);
      const nextIdx = LEVELS.findIndex((l) => l.id === this.currentLevel.id) + 1;
      if (nextIdx < LEVELS.length) {
        this.startLevel(LEVELS[nextIdx]);
      } else {
        this._renderLevelsGrid();
        this.openModal(this.dom.modalLevels);
      }
    });

    // Sticker-Album
    this.dom.btnStickers.addEventListener('click', () => {
      sound.playPop();
      this._renderStickersGrid();
      this.openModal(this.dom.modalStickers);
    });

    this.dom.btnCloseStickers.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalStickers);
    });

    this.dom.btnResetProgress.addEventListener('click', () => {
      this.progress.completedLevels = [];
      saveProgress(this.progress);
      this._updateStickerBadge();
      this._renderStickersGrid();
      this._renderLevelsGrid();
    });

    [this.dom.modalLevels, this.dom.modalStickers].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          sound.playPop();
          this.closeModal(modal);
        }
      });
    });

    // PWA Install-Button
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      this.dom.btnInstall.classList.remove('hidden');
    });

    this.dom.btnInstall.addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      sound.playPop();
      this.deferredInstallPrompt.prompt();
      await this.deferredInstallPrompt.userChoice;
      this.deferredInstallPrompt = null;
      this.dom.btnInstall.classList.add('hidden');
    });
  }

  _registerServiceWorker() {
    try {
      if (window.isSecureContext && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    } catch {}
  }

  openModal(el) {
    el.classList.remove('hidden');
  }

  closeModal(el) {
    el.classList.add('hidden');
  }

  _updateSoundButton() {
    this.dom.soundIconOn.classList.toggle('hidden', this.progress.muted);
    this.dom.soundIconOff.classList.toggle('hidden', !this.progress.muted);
    this.dom.btnSound.setAttribute('aria-pressed', String(this.progress.muted));
  }

  _updateStickerBadge() {
    this.dom.stickerCount.textContent = `${this.progress.completedLevels.length}/${LEVELS.length}`;
  }

  _renderLevelsGrid() {
    this.dom.levelsGrid.innerHTML = '';
    LEVELS.forEach((lvl) => {
      const done = this.progress.completedLevels.includes(lvl.id);
      const isCurrent = this.currentLevel.id === lvl.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-tile${done ? ' is-completed' : ''}${isCurrent ? ' is-current' : ''}`;
      btn.innerHTML = `
        <div class="level-tile-badge">${lvl.badge}</div>
        <div class="level-tile-body">
          <span class="level-tile-num">Stufe ${lvl.id}</span>
          <span class="level-tile-title">${lvl.title}</span>
          <span class="level-tile-sub">${lvl.subtitle}</span>
        </div>
        ${done ? `<span class="level-done-tag" title="Geschafft!">${lvl.sticker.emoji}</span>` : ''}
      `;
      btn.addEventListener('click', () => {
        sound.playPop();
        this.startLevel(lvl);
        this.closeModal(this.dom.modalLevels);
      });
      this.dom.levelsGrid.appendChild(btn);
    });
  }

  _renderStickersGrid() {
    this.dom.stickersGrid.innerHTML = '';
    LEVELS.forEach((lvl) => {
      const unlocked = this.progress.completedLevels.includes(lvl.id);
      const card = document.createElement('div');
      card.className = `sticker-card${unlocked ? ' unlocked' : ''}`;
      card.innerHTML = `
        <div class="sticker-emoji">${lvl.sticker.emoji}</div>
        <div class="sticker-name">${unlocked ? lvl.sticker.name : `Stufe ${lvl.id}`}</div>
      `;
      this.dom.stickersGrid.appendChild(card);
    });
  }

  _renderStars(justEarnedIndex = -1) {
    const total = this.currentLevel.cards.length;
    this.dom.starsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      const earned = i < this.cardIndex;
      span.className = `star-slot${earned ? ' earned' : ''}${i === justEarnedIndex ? ' just-earned' : ''}`;
      span.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="star-shape" d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z" stroke-linejoin="round"/>
        </svg>
      `;
      this.dom.starsBar.appendChild(span);
    }
  }

  startLevel(level) {
    this.currentLevel = level;
    this.cardIndex = 0;
    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;
    this._renderStars();
    this._loadCurrentCard();
  }

  _loadCurrentCard() {
    this.moves = 0;
    this.history = [];
    const cars = parseCard(this.currentLevel.cards[this.cardIndex]);
    this.board.loadCars(cars);
    this.dom.statusPill.textContent =
      this.cardIndex === 0
        ? this.currentLevel.tip
        : `Rätsel ${this.cardIndex + 1} von ${this.currentLevel.cards.length}: Mach dem roten Flitzer Platz!`;
    this._updateControls();
  }

  _updateControls() {
    this.dom.movesCount.textContent = String(this.moves);
    this.dom.btnUndo.disabled = this.history.length === 0;
  }

  _handleMove(prevPos) {
    this.history.push(prevPos);
    this.moves += 1;
    sound.playSlide();
    this._updateControls();
  }

  _handleWin() {
    this.moves += 1;
    this._updateControls();
    this.cardIndex += 1;
    this._renderStars(this.cardIndex - 1);

    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    this.dom.statusPill.textContent = praise;

    const rect = this.dom.parkingGrid.getBoundingClientRect();
    this.confetti.burst(65, rect.right - 20, rect.top + rect.height * 0.42);

    if (this.cardIndex >= this.currentLevel.cards.length) {
      sound.playLevelComplete();
      if (!this.progress.completedLevels.includes(this.currentLevel.id)) {
        this.progress.completedLevels.push(this.currentLevel.id);
        saveProgress(this.progress);
        this._updateStickerBadge();
      }
      setTimeout(() => this._showVictoryModal(), 950);
    } else {
      sound.playWin();
      setTimeout(() => this._loadCurrentCard(), 1150);
    }
  }

  _showVictoryModal() {
    const lvl = this.currentLevel;
    this.dom.victorySticker.textContent = lvl.sticker.emoji;
    this.dom.victoryTitle.textContent = `Stufe ${lvl.id} geschafft!`;
    this.dom.victoryText.textContent = `Juhu! Du hast den ${lvl.sticker.name} für dein Album gewonnen!`;

    const hasNext = LEVELS.some((l) => l.id === lvl.id + 1);
    this.dom.btnNextLevel.textContent = hasNext ? `Stufe ${lvl.id + 1} ➜` : 'Alle Stufen 🗺️';

    this.confetti.burst(95, window.innerWidth / 2, window.innerHeight * 0.35);
    this.openModal(this.dom.modalVictory);
  }
}

function bootTrafficApp() {
  if (window.__trafficApp) return;
  window.__trafficApp = new TrafficApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootTrafficApp, { once: true });
} else {
  bootTrafficApp();
}
