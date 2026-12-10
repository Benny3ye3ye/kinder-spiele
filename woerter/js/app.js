import { LEVELS, createRoundState, formatLetter, formatWord } from './words.js';
import { getPictureSvg } from './pictures.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'woerter_kiste_progress_v1';

const PRAISE = [
  'Spitze! Das ist „{word}“! 🌟',
  'Juhu! „{word}“ richtig gebaut! ✨',
  'Klasse gelesen! „{word}“! 🎉',
  'Mega! Du kannst „{word}“ schreiben! ⭐',
  'Wunderbar! „{word}“ stimmt genau! 🏆'
];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLevels: [], muted: false, caseMode: 'upper' };
    const parsed = JSON.parse(raw);
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      muted: Boolean(parsed.muted),
      caseMode: parsed.caseMode === 'proper' ? 'proper' : 'upper'
    };
  } catch {
    return { completedLevels: [], muted: false, caseMode: 'upper' };
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

class WordsApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.currentLevel = LEVELS[0];
    this.taskIndex = 0;
    this.round = null;
    this.locked = false;
    this.solved = false;
    this.wrongSlotIndices = new Set();
    this.hintedTileId = null;
    this.justHintedSlotIndex = -1;
    this.advanceTimer = null;
    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateCaseButton();
    this._updateStickerBadge();
    this._renderLevelsGrid();

    // Stufe 1 im Hintergrund vorbereiten und freundliches Stufen-Menü anzeigen
    this.startLevel(LEVELS[0]);
    this.openModal(this.dom.modalLevels);
  }

  _cacheDom() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      confettiCanvas: $('confetti-canvas'),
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
      pictureBtn: $('picture-btn'),
      wordPicture: $('word-picture'),
      wordSlots: $('word-slots'),
      statusPill: $('status-pill'),
      wordCounter: $('word-counter'),
      letterTray: $('letter-tray'),
      btnSpeak: $('btn-speak'),
      btnCase: $('btn-case'),
      caseBadge: $('case-badge'),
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

    this.dom.pictureBtn.addEventListener('click', () => this._speakCurrentWord());
    this.dom.btnSpeak.addEventListener('click', () => this._speakCurrentWord());

    this.dom.btnCase.addEventListener('click', () => {
      sound.playPop();
      this._toggleCaseMode();
    });

    this.dom.btnHint.addEventListener('click', () => this._handleHint());

    this.dom.btnReset.addEventListener('click', () => {
      if (this.locked || !this.round) return;
      sound.playReturn();
      this._clearPlacedLetters();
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

    // Tastatur-Unterstützung für Desktop/Tablet
    window.addEventListener('keydown', (e) => {
      if (this.locked || !this.round) return;
      if (!this.dom.modalLevels.classList.contains('hidden')) return;
      if (!this.dom.modalVictory.classList.contains('hidden')) return;
      if (!this.dom.modalStickers.classList.contains('hidden')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Backspace') {
        for (let i = this.round.slots.length - 1; i >= 0; i--) {
          const s = this.round.slots[i];
          if (!s.fixed && s.char !== null) {
            e.preventDefault();
            this._handleSlotTap(i);
            return;
          }
        }
        return;
      }

      if (e.key && e.key.length === 1 && /[a-zA-ZäöüÄÖÜ]/.test(e.key)) {
        const keyUpper = e.key.toUpperCase();
        const match = this.round.tiles.find((t) => !t.used && t.char === keyUpper);
        if (match) {
          e.preventDefault();
          this._handleTileTap(match.id);
        }
      }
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

  _updateCaseButton() {
    const isProper = this.progress.caseMode === 'proper';
    this.dom.caseBadge.textContent = isProper ? 'Abc' : 'ABC';
    const sub = this.dom.btnCase.querySelector('.case-sub');
    if (sub) sub.textContent = isProper ? '/ ABC' : '/ Abc';
    this.dom.btnCase.setAttribute('aria-pressed', String(isProper));
  }

  _toggleCaseMode() {
    this.progress.caseMode = this.progress.caseMode === 'upper' ? 'proper' : 'upper';
    saveProgress(this.progress);
    this._updateCaseButton();
    if (this.round) {
      this._renderWordSlots();
      this._renderLetterTray();
    }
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
    const total = this.currentLevel.tasks.length;
    this.dom.starsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      const earned = i < this.taskIndex;
      span.className = `star-slot${earned ? ' earned' : ''}${i === justEarnedIndex ? ' just-earned' : ''}`;
      span.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="star-shape" d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z" stroke-linejoin="round"/>
        </svg>
      `;
      this.dom.starsBar.appendChild(span);
    }
  }

  _setStatus(text, tone = 'default') {
    this.dom.statusPill.textContent = text;
    this.dom.statusPill.classList.remove('is-success', 'is-try-again');
    if (tone === 'success') this.dom.statusPill.classList.add('is-success');
    if (tone === 'try-again') this.dom.statusPill.classList.add('is-try-again');
  }

  startLevel(level) {
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    sound.stopSpeech();
    this.currentLevel = level;
    this.taskIndex = 0;
    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;
    this._renderStars();
    this._loadCurrentTask();
  }

  _loadCurrentTask() {
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    this.locked = false;
    this.solved = false;
    this.wrongSlotIndices = new Set();
    this.hintedTileId = null;
    this.justHintedSlotIndex = -1;

    const task = this.currentLevel.tasks[this.taskIndex];
    this.round = createRoundState(this.currentLevel, task);

    this.dom.wordPicture.innerHTML = getPictureSvg(this.round.word.id);
    this.dom.wordCounter.textContent = `Wort ${this.taskIndex + 1} von ${this.currentLevel.tasks.length}`;

    const intro =
      this.taskIndex === 0
        ? this.currentLevel.tip
        : this.currentLevel.mode === 'gap'
          ? 'Welcher Buchstabe fehlt in diesem Wort?'
          : 'Baue das Wort mit den bunten Holz-Buchstaben!';
    this._setStatus(intro);

    this._renderWordSlots();
    this._renderLetterTray();
    this._updateResetButton();
  }

  _speakCurrentWord() {
    if (!this.round) return;
    this.dom.pictureBtn.classList.remove('is-speaking');
    void this.dom.pictureBtn.offsetWidth;
    this.dom.pictureBtn.classList.add('is-speaking');
    sound.speakWord(this.round.word.spoken, { force: true });
  }

  _updateResetButton() {
    if (!this.round) {
      this.dom.btnReset.disabled = true;
      return;
    }
    const hasPlaced = this.round.slots.some((s) => !s.fixed && s.char !== null);
    this.dom.btnReset.disabled = this.locked || !hasPlaced;
  }

  _clearPlacedLetters() {
    this.wrongSlotIndices.clear();
    this.hintedTileId = null;
    this.justHintedSlotIndex = -1;
    this.round.slots.forEach((s) => {
      if (!s.fixed) {
        s.char = null;
        s.tileId = null;
        s.theme = null;
      }
    });
    this.round.tiles.forEach((t) => {
      t.used = false;
    });
    this._setStatus(this.currentLevel.tip);
    this._renderWordSlots();
    this._renderLetterTray();
    this._updateResetButton();
  }

  _renderWordSlots() {
    const container = this.dom.wordSlots;
    const slots = this.round.slots;
    const caseMode = this.progress.caseMode;
    const nextEmptyIdx = slots.findIndex((s) => s.char === null);

    container.className = `word-slots len-${slots.length}`;
    container.innerHTML = '';

    slots.forEach((slot, idx) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.slotIndex = String(idx);

      let cls = 'letter-slot';
      let displayChar = '';

      if (slot.fixed) {
        cls += ' slot-fixed';
        displayChar = formatLetter(slot.char, caseMode, idx === 0);
        el.disabled = true;
      } else if (slot.char !== null) {
        cls += ` slot-filled ${slot.theme || 'tile-amber'}`;
        displayChar = formatLetter(slot.char, caseMode, idx === 0);
        el.setAttribute('aria-label', `Buchstabe ${displayChar} zurücklegen`);
        if (this.locked) el.disabled = true;
      } else {
        cls += ' slot-empty';
        if (idx === nextEmptyIdx && !this.locked) cls += ' is-next';
        el.disabled = true;
        el.setAttribute('aria-label', `Leeres Feld ${idx + 1}`);
      }

      if (this.wrongSlotIndices.has(idx)) {
        cls += ' is-wrong';
      }
      if (this.justHintedSlotIndex === idx) {
        cls += ' just-hinted';
      }
      if (this.solved) {
        cls += ' is-solved';
        el.style.animationDelay = `${idx * 55}ms`;
      }

      el.className = cls;
      el.textContent = displayChar;

      if (!slot.fixed && slot.char !== null && !this.locked) {
        el.addEventListener('click', () => this._handleSlotTap(idx));
      }

      container.appendChild(el);
    });
  }

  _renderLetterTray() {
    const container = this.dom.letterTray;
    const caseMode = this.progress.caseMode;
    container.innerHTML = '';

    this.round.tiles.forEach((tile) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.tileId = String(tile.id);

      const displayChar = formatLetter(tile.char, caseMode, tile.isFirst);
      let cls = `letter-tile ${tile.theme}`;
      if (tile.used) cls += ' is-used';
      if (this.hintedTileId === tile.id && !tile.used) cls += ' is-hinted';

      btn.className = cls;
      btn.textContent = displayChar;
      btn.disabled = tile.used || this.locked;
      btn.setAttribute('aria-label', `Buchstabe ${displayChar}`);

      if (!tile.used && !this.locked) {
        btn.addEventListener('click', () => this._handleTileTap(tile.id));
      }

      container.appendChild(btn);
    });
  }

  _handleTileTap(tileId) {
    if (this.locked || !this.round) return;
    const tile = this.round.tiles.find((t) => t.id === tileId);
    if (!tile || tile.used) return;

    this.justHintedSlotIndex = -1;

    // Modus 1: Einzelne Lücke (Stufen 1-2)
    if (this.round.level.mode === 'gap') {
      const missingSlot = this.round.slots.find((s) => !s.fixed);
      if (!missingSlot) return;

      if (tile.char === missingSlot.expected) {
        this.hintedTileId = null;
        tile.used = true;
        missingSlot.char = tile.char;
        missingSlot.tileId = tile.id;
        missingSlot.theme = tile.theme;
        sound.playClack();
        this._handleWordSolved();
      } else {
        sound.playBoing();
        const tileBtn = this.dom.letterTray.querySelector(`[data-tile-id="${tile.id}"]`);
        if (tileBtn) {
          tileBtn.classList.remove('is-wrong-tile');
          void tileBtn.offsetWidth;
          tileBtn.classList.add('is-wrong-tile');
          setTimeout(() => tileBtn.classList.remove('is-wrong-tile'), 480);
        }
        this._setStatus('Fast! Hör dir das Wort gern an und probier einen anderen Buchstaben!', 'try-again');
      }
      return;
    }

    // Modus 2: Ganzes Wort bauen (Stufen 3-6)
    const nextSlot = this.round.slots.find((s) => s.char === null);
    if (!nextSlot) return;

    this.wrongSlotIndices.clear();
    this.hintedTileId = null;

    tile.used = true;
    nextSlot.char = tile.char;
    nextSlot.tileId = tile.id;
    nextSlot.theme = tile.theme;
    sound.playClack();

    this._checkFullWordProgress();
  }

  _handleSlotTap(slotIndex) {
    if (this.locked || !this.round) return;
    const slot = this.round.slots[slotIndex];
    if (!slot || slot.fixed || slot.char === null) return;

    const tile = this.round.tiles.find((t) => t.id === slot.tileId);
    if (tile) tile.used = false;

    slot.char = null;
    slot.tileId = null;
    slot.theme = null;
    this.wrongSlotIndices.delete(slotIndex);
    this.justHintedSlotIndex = -1;

    sound.playReturn();
    this._renderWordSlots();
    this._renderLetterTray();
    this._updateResetButton();
  }

  _checkFullWordProgress() {
    const allFilled = this.round.slots.every((s) => s.char !== null);
    if (!allFilled) {
      this._renderWordSlots();
      this._renderLetterTray();
      this._updateResetButton();
      return;
    }

    const wrong = [];
    this.round.slots.forEach((s, idx) => {
      if (s.char.toUpperCase() !== s.expected) {
        wrong.push(idx);
      }
    });

    if (wrong.length === 0) {
      this._handleWordSolved();
    } else {
      this.wrongSlotIndices = new Set(wrong);
      sound.playBoing();
      this._setStatus('Fast geschafft! Tippe auf die roten Buchstaben zum Tauschen!', 'try-again');
      this._renderWordSlots();
      this._renderLetterTray();
      this._updateResetButton();
    }
  }

  _handleHint() {
    if (this.locked || !this.round) return;
    sound.playHint();

    // In Stufen 1-2: erst golden hervorheben, beim 2. Tipp einsetzen
    if (this.round.level.mode === 'gap') {
      const rightTile = this.round.tiles.find((t) => !t.isDistractor && !t.used);
      if (!rightTile) return;

      if (this.hintedTileId === rightTile.id) {
        this._handleTileTap(rightTile.id);
        return;
      }

      this.hintedTileId = rightTile.id;
      this._renderLetterTray();
      this._setStatus('Tipp: Schau mal, welcher Buchstabe golden leuchtet! 💡');
      sound.speakWord(this.round.word.spoken, { force: false });
      return;
    }

    // In Stufen 3-6: nächsten fehlenden oder falschen Buchstaben direkt einsetzen
    const targetIdx = this.round.slots.findIndex(
      (s) => s.char === null || s.char.toUpperCase() !== s.expected
    );
    if (targetIdx === -1) return;

    this.wrongSlotIndices.clear();
    const targetSlot = this.round.slots[targetIdx];

    // Falls im Ziel-Slot ein falscher Buchstabe liegt, erst zurücklegen
    if (targetSlot.char !== null) {
      const oldTile = this.round.tiles.find((t) => t.id === targetSlot.tileId);
      if (oldTile) oldTile.used = false;
      targetSlot.char = null;
      targetSlot.tileId = null;
      targetSlot.theme = null;
    }

    // Passende unbenutzte Kachel suchen
    let tile =
      this.round.tiles.find(
        (t) => !t.used && t.char === targetSlot.expected && t.isFirst === (targetIdx === 0)
      ) || this.round.tiles.find((t) => !t.used && t.char === targetSlot.expected);

    // Falls alle passenden Kacheln gerade an falscher Stelle weiter hinten liegen -> befreien
    if (!tile) {
      const misplacedSlot = this.round.slots.find(
        (s, idx) => idx > targetIdx && s.char !== null && s.char.toUpperCase() === targetSlot.expected
      );
      if (misplacedSlot) {
        const freed = this.round.tiles.find((t) => t.id === misplacedSlot.tileId);
        if (freed) freed.used = false;
        misplacedSlot.char = null;
        misplacedSlot.tileId = null;
        misplacedSlot.theme = null;
        tile = freed;
      }
    }

    if (!tile) return;

    tile.used = true;
    targetSlot.char = tile.char;
    targetSlot.tileId = tile.id;
    targetSlot.theme = tile.theme;
    this.justHintedSlotIndex = targetIdx;

    this._setStatus('Tipp: Der nächste Buchstabe ist eingesetzt! 💡');
    this._checkFullWordProgress();
  }

  _handleWordSolved() {
    this.locked = true;
    this.solved = true;
    this.wrongSlotIndices.clear();
    this.hintedTileId = null;
    this.justHintedSlotIndex = -1;

    this._renderWordSlots();
    this._renderLetterTray();
    this._updateResetButton();

    this.taskIndex += 1;
    this._renderStars(this.taskIndex - 1);

    const displayWord = formatWord(this.round.word, this.progress.caseMode);
    const tpl = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    this._setStatus(tpl.replace('{word}', displayWord), 'success');

    const rect = this.dom.wordSlots.getBoundingClientRect();
    this.confetti.burst(65, rect.left + rect.width / 2, rect.top + rect.height / 2);

    const spokenWord = this.round.word.spoken;
    setTimeout(() => sound.speakWord(spokenWord, { force: false }), 260);

    if (this.taskIndex >= this.currentLevel.tasks.length) {
      sound.playLevelComplete();
      if (!this.progress.completedLevels.includes(this.currentLevel.id)) {
        this.progress.completedLevels.push(this.currentLevel.id);
        saveProgress(this.progress);
        this._updateStickerBadge();
      }
      this.advanceTimer = setTimeout(() => this._showVictoryModal(), 1350);
    } else {
      sound.playWin();
      this.advanceTimer = setTimeout(() => this._loadCurrentTask(), 1550);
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

function bootWordsApp() {
  if (window.__wordsApp) return;
  window.__wordsApp = new WordsApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootWordsApp, { once: true });
} else {
  bootWordsApp();
}
