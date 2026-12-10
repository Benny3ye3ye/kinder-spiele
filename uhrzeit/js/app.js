import { LEVELS, EXPLORER_CONFIG, generateTask, generateStartMinutes } from './levels.js';
import { formatDigital, formatSpokenGerman, getDayPhase, hour12, nextHour12 } from './time-de.js';
import { sound } from './audio.js';
import { LivingSky } from './sky.js';
import { InteractiveClock } from './clock.js';
import { ConfettiOverlay } from './confetti.js';

const STORAGE_KEY = 'uhrzeit_abenteuer_progress_v1';

const PRAISE_MESSAGES = [
  'Spitze! Genau richtig! 🌟',
  'Wunderbar gemacht! 🎉',
  'Mega! Du bist ein Uhr-Profi! ⭐',
  'Juhu! Das stimmt auf die Minute! 🦉',
  'Klasse! Tiki ist super stolz auf dich! ✨'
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

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Privater Modus etc.
  }
}

class ClockAdventureApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.mode = 'game'; // 'game' | 'explorer'
    this.currentLevel = LEVELS[0];
    this.taskIndex = 0;
    this.currentTask = null;
    this.isTransitioning = false;
    this.explorer24h = false;
    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.sky = new LivingSky(this.dom.skySvg);
    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);
    this.clock = new InteractiveClock(this.dom.clockSvg, {
      onChange: (timeObj) => this._handleClockChange(timeObj),
      onTick: (isHour) => sound.playTick(isHour)
    });

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateStickerBadge();
    this._renderLevelsGrid();

    // Starte direkt in Stufe 1 (Volle Stunden) im Hintergrund, zeige freundliche Stufen-Auswahl
    this.startLevel(LEVELS[0], false);
    this.openModal(this.dom.modalLevels);
  }

  _cacheDom() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      skySvg: $('sky-svg'),
      clockSvg: $('clock-svg'),
      clockFrame: document.querySelector('.clock-frame'),
      confettiCanvas: $('confetti-canvas'),
      btnLevels: $('btn-levels'),
      levelBadge: $('level-badge'),
      levelName: $('level-name'),
      starsBar: $('stars-bar'),
      phasePill: $('phase-pill'),
      phaseEmoji: $('phase-emoji'),
      phaseLabel: $('phase-label'),
      btnInstall: $('btn-install'),
      btnStickers: $('btn-stickers'),
      stickerCount: $('sticker-count'),
      btnSound: $('btn-sound'),
      soundIconOn: $('sound-icon-on'),
      soundIconOff: $('sound-icon-off'),
      legendMinute: $('legend-minute'),
      taskCard: $('task-card'),
      owlMascot: $('owl-mascot'),
      speechBubble: $('speech-bubble'),
      timeEyebrow: $('time-eyebrow'),
      digitH: $('digit-h'),
      digitM: $('digit-m'),
      spokenTime: $('spoken-time'),
      btnSpeak: $('btn-speak'),
      gameActions: $('game-actions'),
      explorerActions: $('explorer-actions'),
      btnHint: $('btn-hint'),
      btnCheck: $('btn-check'),
      btnToggle24h: $('btn-toggle-24h'),
      modalLevels: $('modal-levels'),
      btnCloseLevels: $('btn-close-levels'),
      btnStartExplorer: $('btn-start-explorer'),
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

    this.dom.btnStartExplorer.addEventListener('click', () => {
      sound.playPop();
      this.startExplorer();
      this.closeModal(this.dom.modalLevels);
    });

    this.dom.btnSound.addEventListener('click', () => {
      this.progress.muted = !this.progress.muted;
      sound.setMuted(this.progress.muted);
      saveProgress(this.progress);
      this._updateSoundButton();
      if (!this.progress.muted) sound.playPop();
    });

    this.dom.btnSpeak.addEventListener('click', () => {
      sound.playPop();
      this._speakCurrentPrompt();
    });

    this.dom.btnHint.addEventListener('click', () => {
      if (this.mode !== 'game' || !this.currentTask || this.isTransitioning) return;
      sound.playHint();
      this.clock.showHint(this.currentTask.hour, this.currentTask.minute);
      this._setMascotMessage(this.currentLevel.tip, 'curious');
    });

    this.dom.btnCheck.addEventListener('click', () => {
      if (this.mode !== 'game' || this.isTransitioning) return;
      this._checkAnswer();
    });

    // Entdecker-Tageszeit-Sprünge
    document.querySelectorAll('.jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        const mins = Number(btn.dataset.jump);
        this.clock.setTime(mins, false);
        this._speakCurrentPrompt();
      });
    });

    this.dom.btnToggle24h.addEventListener('click', () => {
      sound.playPop();
      this.explorer24h = !this.explorer24h;
      this._updateExplorerReadout(this.clock.getSnappedTime());
    });

    // Sieg-Modal
    this.dom.btnReplayLevel.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalVictory);
      this.startLevel(this.currentLevel, true);
    });

    this.dom.btnNextLevel.addEventListener('click', () => {
      sound.playPop();
      this.closeModal(this.dom.modalVictory);
      const nextIdx = LEVELS.findIndex((l) => l.id === this.currentLevel.id) + 1;
      if (nextIdx < LEVELS.length) {
        this.startLevel(LEVELS[nextIdx], true);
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

    // Backdrop-Klick schließt Modals (außer Sieg)
    [this.dom.modalLevels, this.dom.modalStickers].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          sound.playPop();
          this.closeModal(modal);
        }
      });
    });

    // Tastatur-Unterstützung (Enter = Fertig)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.mode === 'game' && !this._anyModalOpen()) {
        this._checkAnswer();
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
    } catch {
      // Auf nicht-HTTPS LAN-Adressen (z. B. iOS Safari über HTTP) überspringen
    }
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
      const isCurrent = this.mode === 'game' && this.currentLevel.id === lvl.id;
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
        this.startLevel(lvl, true);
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
    const total = this.currentLevel.tasksCount;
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

  startLevel(level, speakPrompt = true) {
    this.mode = 'game';
    this.currentLevel = level;
    this.taskIndex = 0;
    this.currentTask = null;
    this.isTransitioning = false;

    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;
    this.dom.starsBar.classList.remove('hidden');
    this.dom.phasePill.classList.add('hidden');
    this.dom.gameActions.classList.remove('hidden');
    this.dom.explorerActions.classList.add('hidden');
    this.dom.legendMinute.classList.toggle('hidden', !level.displayMinutesHand);
    this.dom.timeEyebrow.textContent = 'Stell die Uhr auf:';

    this.clock.configure(level);
    this._renderStars();
    this._nextTask(speakPrompt);
  }

  startExplorer() {
    this.mode = 'explorer';
    this.isTransitioning = false;

    this.dom.levelBadge.textContent = EXPLORER_CONFIG.badge;
    this.dom.levelName.textContent = EXPLORER_CONFIG.title;
    this.dom.starsBar.classList.add('hidden');
    this.dom.phasePill.classList.remove('hidden');
    this.dom.gameActions.classList.add('hidden');
    this.dom.explorerActions.classList.remove('hidden');
    this.dom.legendMinute.classList.remove('hidden');
    this.dom.timeEyebrow.textContent = 'Auf deiner Uhr ist es:';

    this.clock.configure(EXPLORER_CONFIG);
    this.clock.setTime(9 * 60 + 30, false);
    this._setMascotMessage('Dreh einfach an den Zeigern und beobachte Sonne und Mond! ☀️🌙');
  }

  _nextTask(speakPrompt = true) {
    this.currentTask = generateTask(this.currentLevel, this.currentTask, this.taskIndex);
    const startMins = generateStartMinutes(this.currentLevel, this.currentTask);
    this.clock.setTime(startMins, true);
    this.sky.update(startMins);

    const { hh, mm } = formatDigital(this.currentTask.hour, this.currentTask.minute, false);
    const spoken = formatSpokenGerman(this.currentTask.hour, this.currentTask.minute);
    this.dom.digitH.textContent = hh;
    this.dom.digitM.textContent = mm;
    this.dom.spokenTime.textContent = spoken;

    const intro = this.taskIndex === 0
      ? this.currentLevel.tip
      : `Aufgabe ${this.taskIndex + 1} von ${this.currentLevel.tasksCount}: Schaffst du auch ${spoken}?`;
    this._setMascotMessage(intro);

    if (speakPrompt) {
      sound.speak(`Stell die Uhr auf ${spoken}`);
    }
  }

  _handleClockChange(timeObj) {
    const skyMins = timeObj.smoothMinutes24 !== undefined ? timeObj.smoothMinutes24 : timeObj.totalMinutes24;
    this.sky.update(skyMins);

    if (this.mode === 'explorer') {
      this._updateExplorerReadout(timeObj);
    }
  }

  _updateExplorerReadout(timeObj) {
    const { hh, mm } = formatDigital(timeObj.hours24, timeObj.minutes, this.explorer24h);
    const spoken = formatSpokenGerman(timeObj.hours24, timeObj.minutes);
    const phase = getDayPhase(timeObj.hours24);

    this.dom.digitH.textContent = hh;
    this.dom.digitM.textContent = mm;
    this.dom.spokenTime.textContent = `${spoken} ${phase.label}`;
    this.dom.phaseEmoji.textContent = phase.emoji;
    this.dom.phaseLabel.textContent = phase.label;
    this._setMascotMessage(`${phase.greeting} Es ist ${spoken} ${phase.label}.`);
  }

  _speakCurrentPrompt() {
    if (this.mode === 'game' && this.currentTask) {
      const spoken = formatSpokenGerman(this.currentTask.hour, this.currentTask.minute);
      sound.speak(`Stell die Uhr auf ${spoken}`);
    } else {
      const t = this.clock.getSnappedTime();
      const spoken = formatSpokenGerman(t.hours24, t.minutes);
      const phase = getDayPhase(t.hours24);
      sound.speak(`Es ist ${spoken} ${phase.label}`);
    }
  }

  _setMascotMessage(text, mood = 'idle') {
    this.dom.speechBubble.textContent = text;
    this.dom.owlMascot.classList.remove('cheering', 'curious');
    if (mood === 'cheering') {
      void this.dom.owlMascot.offsetWidth;
      this.dom.owlMascot.classList.add('cheering');
    } else if (mood === 'curious') {
      this.dom.owlMascot.classList.add('curious');
    }
  }

  _checkAnswer() {
    const current = this.clock.getSnappedTime();
    const targetH = hour12(this.currentTask.hour);
    const targetM = this.currentLevel.displayMinutesHand ? this.currentTask.minute : 0;
    const curH = current.hours12;
    const curM = this.currentLevel.displayMinutesHand ? current.minutes : 0;

    if (curH === targetH && curM === targetM) {
      // Richtig!
      this.isTransitioning = true;
      this.clock.hideHint();
      this.taskIndex += 1;
      this._renderStars(this.taskIndex - 1);

      const praise = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
      this._setMascotMessage(praise, 'cheering');

      this.dom.clockFrame.classList.remove('celebrate');
      void this.dom.clockFrame.offsetWidth;
      this.dom.clockFrame.classList.add('celebrate');

      const rect = this.dom.clockFrame.getBoundingClientRect();
      this.confetti.burst(60, rect.left + rect.width / 2, rect.top + rect.height / 2);

      if (this.taskIndex >= this.currentLevel.tasksCount) {
        sound.playLevelComplete();
        this._unlockLevelSticker(this.currentLevel.id);
        setTimeout(() => {
          this._showVictoryModal();
          this.isTransitioning = false;
        }, 950);
      } else {
        sound.playSuccess();
        setTimeout(() => {
          this.isTransitioning = false;
          this._nextTask(true);
        }, 1250);
      }
      return;
    }

    // Sanftes, hilfreiches Feedback ohne Strafe
    sound.playTryAgain();
    this.dom.taskCard.classList.remove('wobble');
    void this.dom.taskCard.offsetWidth;
    this.dom.taskCard.classList.add('wobble');

    const feedback = this._diagnoseMistake(curH, curM, targetH, targetM);
    this._setMascotMessage(feedback.message, 'curious');
    if (feedback.pulse) {
      this.clock.pulseHand(feedback.pulse);
    }
  }

  _diagnoseMistake(curH, curM, targetH, targetM) {
    if (!this.currentLevel.displayMinutesHand) {
      return {
        message: `Fast! Dreh den roten Zeiger genau auf die ${targetH}.`,
        pulse: 'hour'
      };
    }

    // Der klassische deutsche Stolperstein: "halb vier" = 3:30 (nicht 4:30!)
    if (targetM >= 30 && curM === targetM && curH === nextHour12(targetH)) {
      const spoken = formatSpokenGerman(targetH, targetM);
      return {
        message: `Ganz nah dran! Bei „${spoken}“ ist der rote Zeiger zwischen ${targetH} und ${nextHour12(targetH)}!`,
        pulse: 'hour'
      };
    }

    if (curH === targetH && curM !== targetM) {
      return {
        message: 'Die rote Stunde stimmt schon! Dreh noch den blauen Minutenzeiger.',
        pulse: 'minute'
      };
    }

    if (curM === targetM && curH !== targetH) {
      return {
        message: 'Die blauen Minuten stimmen schon! Dreh noch den roten Stundenzeiger.',
        pulse: 'hour'
      };
    }

    return {
      message: 'Noch ein kleines Stückchen! Probier es nochmal – oder tippe auf 💡 Tipp.',
      pulse: 'hour'
    };
  }

  _unlockLevelSticker(levelId) {
    if (!this.progress.completedLevels.includes(levelId)) {
      this.progress.completedLevels.push(levelId);
      saveProgress(this.progress);
      this._updateStickerBadge();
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
    sound.speak(`Super! Du hast Stufe ${lvl.id} geschafft und den ${lvl.sticker.name} gewonnen!`);
  }
}

function bootClockApp() {
  if (window.__clockApp) return;
  window.__clockApp = new ClockAdventureApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootClockApp, { once: true });
} else {
  bootClockApp();
}
