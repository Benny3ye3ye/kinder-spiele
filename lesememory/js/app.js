import { LEVELS, buildRoundDeck } from './levels.js';
import { sound } from './audio.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'lese_memory_progress_v1';

const MATCH_PRAISE = [
  (w) => `Super gelesen! „${w}“ passt! ✨`,
  (w) => `Bravo! Du hast „${w}“ gefunden! 🌟`,
  (w) => `Klasse! Bild und „${w}“ gehören zusammen! 🎉`,
  (w) => `Toll gemacht! Das ist „${w}“! ⭐`
];

const ROUND_PRAISE = [
  'Alle Paare gefunden! Ein goldener Stern für dich! ⭐',
  'Wunderbar gelesen! Weiter zur nächsten Runde! 🌟',
  'Spitze! Dein Lese-Zauber funktioniert! ✨'
];

const PICTURE_BACK_SVG = `
  <svg class="back-emblem" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="8" y="12" width="48" height="40" rx="10" fill="rgba(255,255,255,0.92)" stroke="#D97706" stroke-width="3.2"/>
    <circle cx="24" cy="26" r="5.5" fill="#FBBF24"/>
    <path d="M14,44 L28,31 L39,40 L45,35 L52,44 Z" fill="#4ADE80" stroke="#15803D" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="50,6 52,11 57,12 53,15 54,20 50,18 46,20 47,15 43,12 48,11" fill="#FFFBEB" stroke="#D97706" stroke-width="1.6"/>
  </svg>
`;

const WORD_BACK_SVG = `
  <svg class="back-emblem" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="8" y="12" width="48" height="40" rx="10" fill="rgba(255,255,255,0.92)" stroke="#2563EB" stroke-width="3.2"/>
    <text x="32" y="39" text-anchor="middle" font-size="22" font-weight="900" fill="#1D4ED8" font-family="Nunito, Quicksand, system-ui, sans-serif">Aa</text>
    <circle cx="51" cy="14" r="4.5" fill="#FEF08A" stroke="#2563EB" stroke-width="1.6"/>
  </svg>
`;

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { completedLevels: [], muted: false, uppercase: true, readAloud: false };
    }
    const parsed = JSON.parse(raw);
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      muted: Boolean(parsed.muted),
      uppercase: parsed.uppercase !== undefined ? Boolean(parsed.uppercase) : true,
      readAloud: Boolean(parsed.readAloud)
    };
  } catch {
    return { completedLevels: [], muted: false, uppercase: true, readAloud: false };
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

class LeseMemoryApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.currentLevel = LEVELS[0];
    this.roundIndex = 0;
    this.recentWords = [];
    this.cards = [];
    this.cardEls = new Map();
    this.firstCard = null;
    this.matchedWordIds = new Set();
    this.locked = false;
    this.timers = [];
    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateCaseButton();
    this._updateReadButton();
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
      memoryTable: $('memory-table'),
      memoryGrid: $('memory-grid'),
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
      pairsCount: $('pairs-count'),
      statusPill: $('status-pill'),
      btnCase: $('btn-case'),
      caseLabel: $('case-label'),
      btnRead: $('btn-read'),
      readStateLabel: $('read-state-label'),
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

  _setTimer(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
  }

  _clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  _formatWord(wordObj) {
    return this.progress.uppercase ? wordObj.upper : wordObj.title;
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

    this.dom.btnCase.addEventListener('click', () => {
      sound.playPop();
      this.progress.uppercase = !this.progress.uppercase;
      saveProgress(this.progress);
      this._updateCaseButton();
      this._refreshWordTexts();
    });

    this.dom.btnRead.addEventListener('click', () => {
      sound.playPop();
      this.progress.readAloud = !this.progress.readAloud;
      saveProgress(this.progress);
      this._updateReadButton();
      if (!this.progress.readAloud) {
        sound.stopSpeech();
      } else {
        this.dom.statusPill.textContent = 'Vorlesen ist an! Beim Aufdecken hörst du das Wort.';
      }
    });

    this.dom.btnHint.addEventListener('click', () => {
      this._showHint();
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

  _updateCaseButton() {
    const isUpper = this.progress.uppercase;
    this.dom.caseLabel.textContent = isUpper ? 'ABC' : 'Abc';
    this.dom.btnCase.classList.toggle('is-active', !isUpper);
    this.dom.btnCase.setAttribute('aria-pressed', String(!isUpper));
    this.dom.btnCase.title = isUpper ? 'Großbuchstaben aktiv (tippen für Abc)' : 'Normale Schrift aktiv (tippen für ABC)';
  }

  _updateReadButton() {
    const on = this.progress.readAloud;
    this.dom.btnRead.classList.toggle('is-active', on);
    this.dom.btnRead.setAttribute('aria-pressed', String(on));
    this.dom.readStateLabel.textContent = on ? 'Vorlesen an' : 'Vorlesen';
  }

  _updateStickerBadge() {
    this.dom.stickerCount.textContent = `${this.progress.completedLevels.length}/${LEVELS.length}`;
  }

  _updatePairsCounter() {
    this.dom.pairsCount.textContent = `${this.matchedWordIds.size}/${this.currentLevel.pairs}`;
  }

  _refreshWordTexts() {
    this.cards.forEach((card) => {
      if (card.type !== 'word') return;
      const el = this.cardEls.get(card.uid);
      if (!el) return;
      const textEl = el.querySelector('.word-text');
      if (textEl) textEl.textContent = this._formatWord(card.word);
    });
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
    const total = this.currentLevel.rounds;
    this.dom.starsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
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

  startLevel(level) {
    this._clearTimers();
    sound.stopSpeech();
    this.currentLevel = level;
    this.roundIndex = 0;
    this.recentWords = [];
    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;
    this._renderStars();
    this._startRound();
  }

  _startRound() {
    this._clearTimers();
    this.firstCard = null;
    this.matchedWordIds.clear();
    this.locked = false;

    const deck = buildRoundDeck(this.currentLevel, this.recentWords);
    this.recentWords = deck.wordIds;
    this.cards = deck.cards;

    this._renderBoard();
    this._updatePairsCounter();

    this.dom.statusPill.textContent =
      this.roundIndex === 0
        ? this.currentLevel.tip
        : `Runde ${this.roundIndex + 1} von ${this.currentLevel.rounds}: Finde alle ${this.currentLevel.pairs} Paare!`;
  }

  _renderBoard() {
    const grid = this.dom.memoryGrid;
    grid.className = `memory-grid ${this.currentLevel.gridClass}`;
    grid.innerHTML = '';
    this.cardEls.clear();

    this.cards.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `memory-card card-type-${card.type}`;
      btn.dataset.uid = card.uid;
      btn.dataset.wordId = card.wordId;
      btn.dataset.type = card.type;
      btn.setAttribute(
        'aria-label',
        card.type === 'picture' ? 'Verdeckte Bild-Karte' : 'Verdeckte Wort-Karte'
      );

      const len = card.word.upper.length;
      const lenBucket = len <= 3 ? 'short' : len <= 5 ? 'medium' : 'long';

      const backHtml = card.type === 'picture' ? PICTURE_BACK_SVG : WORD_BACK_SVG;
      const frontHtml =
        card.type === 'picture'
          ? `<div class="picture-art">${card.word.svg}</div>`
          : `<span class="word-text" data-len="${lenBucket}">${this._formatWord(card.word)}</span>`;

      btn.innerHTML = `
        <span class="card-inner">
          <span class="card-face card-back card-back--${card.type}">
            ${backHtml}
          </span>
          <span class="card-face card-front card-front--${card.type}">
            ${frontHtml}
            <span class="match-check" aria-hidden="true">✓</span>
          </span>
        </span>
      `;

      btn.addEventListener('click', () => this._handleCardClick(card, btn));
      grid.appendChild(btn);
      this.cardEls.set(card.uid, btn);
    });
  }

  _clearHints() {
    this.cardEls.forEach((el) => el.classList.remove('is-hinted'));
  }

  _showHint() {
    if (this.locked) return;
    this._clearHints();

    let targetWordId = null;
    if (this.firstCard && !this.matchedWordIds.has(this.firstCard.wordId)) {
      targetWordId = this.firstCard.wordId;
    } else {
      const unmatched = [...new Set(this.cards.map((c) => c.wordId))].filter(
        (id) => !this.matchedWordIds.has(id)
      );
      if (unmatched.length === 0) return;
      targetWordId = unmatched[Math.floor(Math.random() * unmatched.length)];
    }

    sound.playHint();
    this.cards.forEach((card) => {
      if (card.wordId === targetWordId) {
        const el = this.cardEls.get(card.uid);
        if (el) el.classList.add('is-hinted');
      }
    });

    this.dom.statusPill.textContent = 'Tipp: Die zwei glitzernden Karten passen zusammen! 💡';
    this._setTimer(() => this._clearHints(), 2600);
  }

  _handleCardClick(card, btn) {
    if (this.locked) return;

    // Bereits gefundene Karte: sanft vorlesen wenn Vorlesen an ist
    if (this.matchedWordIds.has(card.wordId)) {
      if (this.progress.readAloud) {
        sound.speakWord(card.word.title);
      }
      return;
    }

    // Gleiche Karte doppelt angetippt -> ignorieren
    if (this.firstCard && this.firstCard.uid === card.uid) return;

    this._clearHints();

    // Fall 1: Erste Karte der Auswahl
    if (!this.firstCard) {
      this._flipOpen(card, btn);
      this.firstCard = card;
      sound.playFlip();
      if (card.type === 'word' && this.progress.readAloud) {
        sound.speakWord(card.word.title);
      }
      this.dom.statusPill.textContent =
        card.type === 'picture'
          ? 'Super! Finde jetzt die blaue Wort-Karte (Aa) dazu!'
          : `Finde die gelbe Bild-Karte zu „${this._formatWord(card.word)}“!`;
      return;
    }

    // Fall 2: Zweite Karte hat denselben Typ (z. B. Bild + Bild) -> sanft wechseln ohne Strafe!
    if (card.type === this.firstCard.type) {
      const prevEl = this.cardEls.get(this.firstCard.uid);
      if (prevEl) this._flipClose(this.firstCard, prevEl);
      this._flipOpen(card, btn);
      this.firstCard = card;
      sound.playFlip();
      if (card.type === 'word' && this.progress.readAloud) {
        sound.speakWord(card.word.title);
      }
      this.dom.statusPill.textContent =
        card.type === 'picture'
          ? 'Decke jetzt noch eine blaue Wort-Karte (Aa) auf!'
          : 'Decke jetzt noch eine gelbe Bild-Karte auf!';
      return;
    }

    // Fall 3: 1 Bild-Karte + 1 Wort-Karte -> Paar prüfen!
    const first = this.firstCard;
    const firstEl = this.cardEls.get(first.uid);
    this._flipOpen(card, btn);
    sound.playFlip();
    if (card.type === 'word' && this.progress.readAloud) {
      sound.speakWord(card.word.title);
    }

    this.locked = true;

    if (first.wordId === card.wordId) {
      // TREFFER!
      this.matchedWordIds.add(card.wordId);
      this.firstCard = null;
      this._updatePairsCounter();

      const displayWord = this._formatWord(card.word);
      const praiseFn = MATCH_PRAISE[Math.floor(Math.random() * MATCH_PRAISE.length)];
      this.dom.statusPill.textContent = praiseFn(displayWord);

      this._setTimer(() => {
        if (firstEl) firstEl.classList.add('is-matched', 'just-matched');
        btn.classList.add('is-matched', 'just-matched');
        sound.playMatch();

        if (this.progress.readAloud && card.type === 'picture') {
          sound.speakWord(card.word.title);
        }

        // Kleiner Konfetti-Funken zwischen beiden Karten
        const r1 = firstEl ? firstEl.getBoundingClientRect() : btn.getBoundingClientRect();
        const r2 = btn.getBoundingClientRect();
        const cx = (r1.left + r1.width / 2 + r2.left + r2.width / 2) / 2;
        const cy = (r1.top + r1.height / 2 + r2.top + r2.height / 2) / 2;
        this.confetti.burst(28, cx, cy);

        if (this.matchedWordIds.size >= this.currentLevel.pairs) {
          this._handleRoundWin();
        } else {
          this.locked = false;
        }
      }, 240);
    } else {
      // Kein Treffer -> genug Lesezeit lassen, dann sanft wieder umdrehen
      this.dom.statusPill.textContent = 'Fast! Merk dir gut, wo die Karten liegen.';
      this._setTimer(() => {
        if (firstEl) this._flipClose(first, firstEl);
        this._flipClose(card, btn);
        sound.playFlipBack();
        this.firstCard = null;
        this.locked = false;
      }, 1150);
    }
  }

  _flipOpen(card, btn) {
    btn.classList.add('is-flipped');
    btn.setAttribute(
      'aria-label',
      card.type === 'picture' ? `Bild: ${card.word.title}` : `Wort: ${this._formatWord(card.word)}`
    );
  }

  _flipClose(card, btn) {
    btn.classList.remove('is-flipped');
    btn.setAttribute(
      'aria-label',
      card.type === 'picture' ? 'Verdeckte Bild-Karte' : 'Verdeckte Wort-Karte'
    );
  }

  _handleRoundWin() {
    this.roundIndex += 1;
    this._renderStars(this.roundIndex - 1);

    const praise = ROUND_PRAISE[Math.floor(Math.random() * ROUND_PRAISE.length)];
    this.dom.statusPill.textContent = praise;

    const rect = this.dom.memoryTable.getBoundingClientRect();
    this.confetti.burst(65, rect.left + rect.width / 2, rect.top + rect.height * 0.45);

    if (this.roundIndex >= this.currentLevel.rounds) {
      sound.playLevelComplete();
      if (!this.progress.completedLevels.includes(this.currentLevel.id)) {
        this.progress.completedLevels.push(this.currentLevel.id);
        saveProgress(this.progress);
        this._updateStickerBadge();
      }
      this._setTimer(() => this._showVictoryModal(), 950);
    } else {
      sound.playRoundWin();
      this._setTimer(() => this._startRound(), 1250);
    }
  }

  _showVictoryModal() {
    const lvl = this.currentLevel;
    this.dom.victorySticker.textContent = lvl.sticker.emoji;
    this.dom.victoryTitle.textContent = `Stufe ${lvl.id} geschafft!`;
    this.dom.victoryText.textContent = `Juhu! Du hast den ${lvl.sticker.name}-Sticker für dein Album gewonnen!`;

    const hasNext = LEVELS.some((l) => l.id === lvl.id + 1);
    this.dom.btnNextLevel.textContent = hasNext ? `Stufe ${lvl.id + 1} ➜` : 'Alle Stufen 🗺️';

    this.confetti.burst(95, window.innerWidth / 2, window.innerHeight * 0.35);
    this.openModal(this.dom.modalVictory);
  }
}

function bootLeseMemoryApp() {
  if (window.__leseMemoryApp) return;
  window.__leseMemoryApp = new LeseMemoryApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootLeseMemoryApp, { once: true });
} else {
  bootLeseMemoryApp();
}
