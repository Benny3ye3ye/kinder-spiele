import { LEVELS, ROUNDS_PER_LEVEL, buildRoundTargets, generateRound } from './levels.js';
import { sound } from './audio.js';
import { MeadowBoard } from './board.js';
import { ConfettiOverlay } from './confetti.js';
import { createMampfiSvg } from './sprites.js';

const STORAGE_KEY = 'zahlenfresser_progress_v1';
const MAX_HEARTS = 3;

const MUNCH_PRAISE = [
  'Mampf! Lecker und genau richtig! ✨',
  'Knusper! Super gerechnet! 🌟',
  'Yummy! Mampfi freut sich riesig! 💚',
  'Klasse gefunden! Weiter so! 🎉',
  'Spitze! Das passt perfekt! ⭐'
];

const ROUND_WIN_PRAISE = [
  'Juhu! Alle leckeren Felder aufgefuttert! 🎉',
  'Fantastisch gerechnet! Mampfi ist pappsatt! 🌟',
  'Super gemacht! Auf zur nächsten Wiese! 🌼',
  'Mega-Mampfer! Ein Stern mehr für dich! ⭐'
];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLevels: [], muted: false, mode: 'calm' };
    const parsed = JSON.parse(raw);
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      muted: Boolean(parsed.muted),
      mode: parsed.mode === 'beetle' ? 'beetle' : 'calm'
    };
  } catch {
    return { completedLevels: [], muted: false, mode: 'calm' };
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

class ZahlenfresserApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.currentLevel = LEVELS[0];
    this.roundIndex = 0;
    this.roundTargets = [];
    this.currentRound = null;
    this.hearts = MAX_HEARTS;
    this.nextRoundTimer = null;
    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.dom.targetAvatar.innerHTML = createMampfiSvg();

    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);
    this.board = new MeadowBoard(this.dom.meadowGrid, this.dom.actorsLayer, {
      onHop: () => sound.playHop(),
      onCorrectMunch: (cell, rect, remaining) => this._handleCorrectMunch(cell, rect, remaining),
      onWrongMunch: (cell) => this._handleWrongMunch(cell),
      onBugBump: () => this._handleBugBump()
    });

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateStickerBadge();
    this._applyMode(this.progress.mode, false);
    this._renderLevelsGrid();

    // Direkt fröhlich in Stufe 1 starten!
    this.startLevel(LEVELS[0]);
  }

  _cacheDom() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      confettiCanvas: $('confetti-canvas'),
      meadowGrid: $('meadow-grid'),
      actorsLayer: $('actors-layer'),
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
      targetAvatar: $('target-avatar'),
      targetNumber: $('target-number'),
      remainingLabel: $('remaining-label'),
      heartsRow: $('hearts-row'),
      btnModeCalm: $('btn-mode-calm'),
      btnModeBeetle: $('btn-mode-beetle'),
      statusPill: $('status-pill'),
      btnHint: $('btn-hint'),
      btnReset: $('btn-reset'),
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

    this.dom.btnModeCalm.addEventListener('click', () => {
      if (this.progress.mode === 'calm') return;
      sound.playPop();
      this._applyMode('calm', true);
    });

    this.dom.btnModeBeetle.addEventListener('click', () => {
      if (this.progress.mode === 'beetle') return;
      sound.playPop();
      this._applyMode('beetle', true);
    });

    this.dom.btnHint.addEventListener('click', () => {
      if (this.board.locked) return;
      sound.playHint();
      if (this.board.showHint()) {
        this._setStatus('Tipp: Schau mal auf das glitzernde Feld! 💡', 'hint');
      }
    });

    this.dom.btnReset.addEventListener('click', () => {
      if (this.board.locked) return;
      sound.playPop();
      this._loadCurrentRound();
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
      if (
        window.isSecureContext &&
        navigator.serviceWorker &&
        typeof navigator.serviceWorker.register === 'function'
      ) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    } catch {}
  }

  _anyModalOpen() {
    return (
      !this.dom.modalLevels.classList.contains('hidden') ||
      !this.dom.modalVictory.classList.contains('hidden') ||
      !this.dom.modalStickers.classList.contains('hidden')
    );
  }

  openModal(el) {
    el.classList.remove('hidden');
    this.board.setPaused(true);
  }

  closeModal(el) {
    el.classList.add('hidden');
    this.board.setPaused(this._anyModalOpen());
  }

  _updateSoundButton() {
    this.dom.soundIconOn.classList.toggle('hidden', this.progress.muted);
    this.dom.soundIconOff.classList.toggle('hidden', !this.progress.muted);
    this.dom.btnSound.setAttribute('aria-pressed', String(this.progress.muted));
  }

  _updateStickerBadge() {
    this.dom.stickerCount.textContent = `${this.progress.completedLevels.length}/${LEVELS.length}`;
  }

  _applyMode(mode, persist = true) {
    this.progress.mode = mode === 'beetle' ? 'beetle' : 'calm';
    if (persist) saveProgress(this.progress);

    const isBeetle = this.progress.mode === 'beetle';
    this.dom.btnModeCalm.classList.toggle('is-active', !isBeetle);
    this.dom.btnModeBeetle.classList.toggle('is-active', isBeetle);
    this.dom.btnModeCalm.setAttribute('aria-pressed', String(!isBeetle));
    this.dom.btnModeBeetle.setAttribute('aria-pressed', String(isBeetle));

    this.hearts = MAX_HEARTS;
    this._renderHearts();
    this.board.setMode(this.progress.mode);

    if (persist) {
      if (isBeetle) {
        this._setStatus('Käfer-Modus aktiv! Pass auf Brummi den Marienkäfer auf! 🐞', 'neutral');
      } else {
        this._setStatus('Entspannt-Modus: Ohne Zeitdruck in Ruhe rechnen & mampfen! 🌿', 'neutral');
      }
    }
  }

  _renderHearts() {
    const isBeetle = this.progress.mode === 'beetle';
    this.dom.heartsRow.classList.toggle('hidden', !isBeetle);
    if (!isBeetle) return;

    this.dom.heartsRow.innerHTML = '';
    for (let i = 0; i < MAX_HEARTS; i++) {
      const span = document.createElement('span');
      const full = i < this.hearts;
      span.className = `heart-slot${full ? ' is-full' : ' is-empty'}`;
      span.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 20.6l-1.4-1.3C5.4 14.6 2 11.5 2 7.7 2 4.6 4.4 2.3 7.5 2.3c1.8 0 3.5.8 4.5 2.2 1-1.4 2.7-2.2 4.5-2.2 3.1 0 5.5 2.3 5.5 5.4 0 3.8-3.4 6.9-8.6 11.6L12 20.6z"/>
        </svg>
      `;
      this.dom.heartsRow.appendChild(span);
    }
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
    this.dom.starsBar.innerHTML = '';
    for (let i = 0; i < ROUNDS_PER_LEVEL; i++) {
      const span = document.createElement('span');
      const earned = i < this.roundIndex;
      span.className = `star-slot${earned ? ' earned' : ''}${i === justEarnedIndex ? ' just-earned' : ''}`;
      span.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="star-shape" d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z" stroke-linejoin="round"/>
        </svg>
      `;
      this.dom.starsBar.appendChild(span);
    }
  }

  _setStatus(text, tone = 'neutral') {
    this.dom.statusPill.textContent = text;
    this.dom.statusPill.classList.remove('tone-good', 'tone-oops', 'tone-hint');
    if (tone === 'good') this.dom.statusPill.classList.add('tone-good');
    else if (tone === 'oops') this.dom.statusPill.classList.add('tone-oops');
    else if (tone === 'hint') this.dom.statusPill.classList.add('tone-hint');
  }

  _updateRemaining(remaining) {
    if (remaining === 0) {
      this.dom.remainingLabel.textContent = 'Alles aufgefuttert! 🎉';
    } else if (remaining === 1) {
      this.dom.remainingLabel.textContent = 'Noch 1 leckeres Feld!';
    } else {
      this.dom.remainingLabel.textContent = `Noch ${remaining} leckere Felder!`;
    }
  }

  startLevel(level) {
    if (this.nextRoundTimer) {
      clearTimeout(this.nextRoundTimer);
      this.nextRoundTimer = null;
    }
    this.currentLevel = level;
    this.roundIndex = 0;
    this.roundTargets = buildRoundTargets(level);
    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;
    this._renderStars();
    this._loadCurrentRound();
  }

  _loadCurrentRound() {
    if (this.nextRoundTimer) {
      clearTimeout(this.nextRoundTimer);
      this.nextRoundTimer = null;
    }
    this.hearts = MAX_HEARTS;
    this._renderHearts();

    const target = this.roundTargets[this.roundIndex] ?? this.currentLevel.targets[0];
    this.currentRound = generateRound(this.currentLevel, target);

    this.dom.targetNumber.textContent = `= ${this.currentRound.target}`;
    this._updateRemaining(this.currentRound.totalMatches);
    this.board.loadRound(this.currentRound);

    const intro =
      this.roundIndex === 0
        ? this.currentLevel.tip
        : `Runde ${this.roundIndex + 1} von ${ROUNDS_PER_LEVEL}: Finde alle Felder mit = ${this.currentRound.target}!`;
    this._setStatus(intro, 'neutral');
  }

  _handleCorrectMunch(cell, rect, remaining) {
    sound.playChomp();
    this._updateRemaining(remaining);

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    this.confetti.burst(28, cx, cy);

    if (remaining === 0) {
      this._handleRoundWin();
    } else {
      const praise = MUNCH_PRAISE[Math.floor(Math.random() * MUNCH_PRAISE.length)];
      this._setStatus(`${cell.text} = ${this.currentRound.target}! ${praise}`, 'good');
    }
  }

  _handleWrongMunch(cell) {
    sound.playBleh();
    const target = this.currentRound.target;
    const exprInfo = cell.op === 'num' ? `${cell.text}` : `${cell.text} = ${cell.value}`;
    this._setStatus(`Hoppla! ${exprInfo}, wir suchen ${target}!`, 'oops');

    if (this.progress.mode === 'beetle') {
      this._loseHeart();
    }
  }

  _handleBugBump() {
    sound.playBugBump();
    this._setStatus('Huch! Brummi der Käfer hat dich gekitzelt! 🐞', 'oops');
    this._loseHeart();
  }

  _loseHeart() {
    this.hearts = Math.max(0, this.hearts - 1);
    this._renderHearts();
    if (this.hearts === 0) {
      this.board.locked = true;
      this.board.setPaused(true);
      this._setStatus('Kleine Pause für Mampfi! Neue Herzen – auf geht’s! 💚', 'hint');
      this.nextRoundTimer = setTimeout(() => {
        this.board.setPaused(this._anyModalOpen());
        this._loadCurrentRound();
      }, 1450);
    }
  }

  _handleRoundWin() {
    this.roundIndex += 1;
    this._renderStars(this.roundIndex - 1);

    const praise = ROUND_WIN_PRAISE[Math.floor(Math.random() * ROUND_WIN_PRAISE.length)];
    this._setStatus(praise, 'good');

    const rect = this.dom.meadowGrid.getBoundingClientRect();
    this.confetti.burst(70, rect.left + rect.width / 2, rect.top + rect.height * 0.45);

    if (this.roundIndex >= ROUNDS_PER_LEVEL) {
      sound.playLevelComplete();
      if (!this.progress.completedLevels.includes(this.currentLevel.id)) {
        this.progress.completedLevels.push(this.currentLevel.id);
        saveProgress(this.progress);
        this._updateStickerBadge();
      }
      this.nextRoundTimer = setTimeout(() => this._showVictoryModal(), 950);
    } else {
      sound.playWin();
      this.nextRoundTimer = setTimeout(() => this._loadCurrentRound(), 1250);
    }
  }

  _showVictoryModal() {
    const lvl = this.currentLevel;
    this.dom.victorySticker.textContent = lvl.sticker.emoji;
    this.dom.victoryTitle.textContent = `Stufe ${lvl.id} geschafft!`;
    this.dom.victoryText.textContent = `Juhu! Du hast „${lvl.sticker.name}“ für dein Sticker-Album gewonnen!`;

    const hasNext = LEVELS.some((l) => l.id === lvl.id + 1);
    this.dom.btnNextLevel.textContent = hasNext ? `Stufe ${lvl.id + 1} ➜` : 'Alle Stufen 🗺️';

    this.confetti.burst(95, window.innerWidth / 2, window.innerHeight * 0.35);
    this.openModal(this.dom.modalVictory);
  }
}

function bootZahlenfresserApp() {
  if (window.__zahlenfresserApp) return;
  window.__zahlenfresserApp = new ZahlenfresserApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootZahlenfresserApp, { once: true });
} else {
  bootZahlenfresserApp();
}
