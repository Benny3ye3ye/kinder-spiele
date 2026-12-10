import { LEVELS, parsePuzzle } from './levels.js';
import { stepTile, isGoalState, getSmartHint } from './solver.js';
import { sound } from './audio.js';
import { IceBoard } from './board.js';
import { ConfettiOverlay } from './confetti.js';
import { getCommandIconSvg, COMMAND_META } from './sprites.js';

const STORAGE_KEY = 'pinguin_pfad_progress_v1';

const PRAISE = [
  'Juhu! Lecker Goldfisch! 🐟✨',
  'Super programmiert! Pingo freut sich! 🐧🌟',
  'Klasse gewatschelt! Weiter geht’s! 🎉',
  'Spitze! Genau ins Ziel! ⭐',
  'Mega! Pingo hat den Fisch geschnappt! 🏆'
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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function bumpMessage(reason, stepNum) {
  if (reason === 'igloo') return `Ups, da steht ein Iglu im Weg! Schau mal bei Schritt ${stepNum}…`;
  if (reason === 'snowman') return `Ups, da steht ein Schneemann! Schau mal bei Schritt ${stepNum}…`;
  if (reason === 'iceberg') return `Ups, da ist ein Eisberg! Schau mal bei Schritt ${stepNum}…`;
  return `Ups, da ist Wasser! Schau mal bei Schritt ${stepNum}…`;
}

class PenguinPathApp {
  constructor() {
    this.progress = loadProgress();
    sound.setMuted(this.progress.muted);

    this.currentLevel = LEVELS[0];
    this.puzzleIndex = 0;
    this.parsed = null;
    this.program = [];

    this.isRunning = false;
    this.isLocked = false;
    this.runToken = 0;

    // Zustand für Einzelschritt-Modus ("Schritt")
    this.stepState = null;
    this.stepIndex = 0;
    this.activeBlockIndex = -1;
    this.errorBlockIndex = -1;
    this.justAddedIndex = -1;

    this.deferredInstallPrompt = null;

    this._cacheDom();
    this.confetti = new ConfettiOverlay(this.dom.confettiCanvas);
    this.board = new IceBoard(this.dom.boardZone, this.dom.icePond, this.dom.iceGrid);

    this._bindUi();
    this._registerServiceWorker();
    this._updateSoundButton();
    this._updateStickerBadge();
    this._renderLevelsGrid();

    // Stufe 1 im Hintergrund laden und freundliche Stufen-Auswahl zeigen
    this.startLevel(LEVELS[0]);
    this.openModal(this.dom.modalLevels);
  }

  _cacheDom() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      confettiCanvas: $('confetti-canvas'),
      boardZone: $('board-zone'),
      icePond: $('ice-pond'),
      iceGrid: $('ice-grid'),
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
      programCount: $('program-count'),
      programQueue: $('program-queue'),
      btnUndoStep: $('btn-undo-step'),
      btnClearPlan: $('btn-clear-plan'),
      paletteRow: $('palette-row'),
      btnCmdF: $('btn-cmd-F'),
      btnCmdL: $('btn-cmd-L'),
      btnCmdR: $('btn-cmd-R'),
      btnCmdF2: $('btn-cmd-F2'),
      btnRun: $('btn-run'),
      btnStep: $('btn-step'),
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
    // Palette-Icons einmalig scharf als SVG einsetzen
    const cmdButtons = [
      { el: this.dom.btnCmdF, cmd: 'F' },
      { el: this.dom.btnCmdL, cmd: 'L' },
      { el: this.dom.btnCmdR, cmd: 'R' },
      { el: this.dom.btnCmdF2, cmd: 'F2' }
    ];

    cmdButtons.forEach(({ el, cmd }) => {
      const iconHost = el.querySelector('.cmd-btn-icon');
      if (iconHost) iconHost.innerHTML = getCommandIconSvg(cmd);
      el.addEventListener('click', () => this.addCommand(cmd));
    });

    this.dom.btnUndoStep.addEventListener('click', () => {
      if (this.isRunning || this.isLocked || this.program.length === 0) return;
      sound.playRemove();
      this._resetStepMode();
      this.program.pop();
      this.errorBlockIndex = -1;
      this._renderProgram();
    });

    this.dom.btnClearPlan.addEventListener('click', () => {
      if (this.isLocked) return;
      if (this.isRunning) {
        this._cancelRun();
      }
      if (this.program.length === 0) return;
      sound.playRemove();
      this._resetStepMode();
      this.program = [];
      this.errorBlockIndex = -1;
      this._setStatus('Plan geleert! Tippe neue Befehle für Pingo an.');
      this._renderProgram();
    });

    this.dom.btnRun.addEventListener('click', () => {
      if (this.isLocked) return;
      if (this.isRunning) {
        sound.playPop();
        this._cancelRun();
        this._setStatus('Angehalten! Du kannst deinen Plan jetzt anpassen.');
        return;
      }
      this.runProgram();
    });

    this.dom.btnStep.addEventListener('click', () => {
      if (this.isRunning || this.isLocked) return;
      this.stepProgramOnce();
    });

    this.dom.btnHint.addEventListener('click', () => {
      if (this.isRunning || this.isLocked) return;
      this.triggerHint();
    });

    // Top-Bar Modals & Ton
    this.dom.btnLevels.addEventListener('click', () => {
      sound.playPop();
      this._cancelRun();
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

  _setStatus(text, tone = 'info') {
    this.dom.statusPill.textContent = text;
    this.dom.statusPill.classList.remove('tone-warn', 'tone-win', 'tone-hint');
    if (tone === 'warn') this.dom.statusPill.classList.add('tone-warn');
    else if (tone === 'win') this.dom.statusPill.classList.add('tone-win');
    else if (tone === 'hint') this.dom.statusPill.classList.add('tone-hint');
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
    const total = this.currentLevel.puzzles.length;
    this.dom.starsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      const earned = i < this.puzzleIndex;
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
    this._cancelRun();
    this.currentLevel = level;
    this.puzzleIndex = 0;
    this.dom.levelBadge.textContent = level.badge;
    this.dom.levelName.textContent = `Stufe ${level.id} · ${level.title}`;

    // 2×-Block nur ab Stufe 5 anzeigen
    this.dom.btnCmdF2.classList.toggle('hidden', !level.allowDouble);
    this.dom.paletteRow.classList.toggle('has-four', level.allowDouble);

    this._renderStars();
    this._loadCurrentPuzzle();
  }

  _loadCurrentPuzzle() {
    this._cancelRun();
    this.isLocked = false;
    this.program = [];
    this.activeBlockIndex = -1;
    this.errorBlockIndex = -1;
    this.justAddedIndex = -1;
    this.stepState = null;
    this.stepIndex = 0;

    const raw = this.currentLevel.puzzles[this.puzzleIndex];
    this.parsed = parsePuzzle(raw);
    this.board.loadPuzzle(this.parsed);

    if (this.puzzleIndex === 0) {
      this._setStatus(this.currentLevel.tip);
    } else if (this.parsed.stars.length > 0) {
      this._setStatus(`Rätsel ${this.puzzleIndex + 1} von ${this.currentLevel.puzzles.length}: Sammle erst alle Sterne ⭐ und hol den Fisch!`);
    } else {
      this._setStatus(`Rätsel ${this.puzzleIndex + 1} von ${this.currentLevel.puzzles.length}: Hilf Pingo zum Goldfisch! 🐟`);
    }

    this._renderProgram();
  }

  _resetStepMode() {
    if (this.stepState !== null) {
      this.stepState = null;
      this.stepIndex = 0;
      this.activeBlockIndex = -1;
      this.board.resetPingo(false);
    }
  }

  _cancelRun() {
    this.runToken += 1;
    this.isRunning = false;
    this.stepState = null;
    this.stepIndex = 0;
    this.activeBlockIndex = -1;
    this._updateActionButtons();
    if (this.parsed) {
      this.board.resetPingo(false);
    }
    this._renderProgram();
  }

  addCommand(cmd, fromHint = false) {
    if (this.isRunning || this.isLocked) return;
    if (cmd === 'F2' && !this.currentLevel.allowDouble) return;

    this._resetStepMode();

    if (this.program.length >= this.parsed.maxSteps) {
      sound.playShort();
      this._setStatus('Dein Plan ist voll! Tippe einen Baustein oben an, um ihn zu löschen.', 'warn');
      return;
    }

    if (!fromHint) sound.playPop();
    this.program.push(cmd);
    this.errorBlockIndex = -1;
    this.justAddedIndex = this.program.length - 1;
    this._renderProgram();

    // Kurze Pop-Markierung wieder entfernen
    setTimeout(() => {
      this.justAddedIndex = -1;
    }, 350);
  }

  removeCommandAt(index) {
    if (this.isRunning || this.isLocked) return;
    if (index < 0 || index >= this.program.length) return;
    sound.playRemove();
    this._resetStepMode();
    this.program.splice(index, 1);
    this.errorBlockIndex = -1;
    this._renderProgram();
  }

  _pulseButton(el) {
    if (!el) return;
    el.classList.remove('is-hint-pulse');
    void el.offsetWidth;
    el.classList.add('is-hint-pulse');
    setTimeout(() => el.classList.remove('is-hint-pulse'), 1400);
  }

  _renderProgram() {
    const max = this.parsed ? this.parsed.maxSteps : 0;
    this.dom.programCount.textContent = `${this.program.length} / ${max}`;
    this.dom.programQueue.innerHTML = '';

    if (this.program.length === 0) {
      const placeholder = document.createElement('div');
      placeholder.className = 'queue-empty';
      placeholder.textContent = 'Tippe unten auf die Pfeile, um Pingos Weg zu bauen!';
      this.dom.programQueue.appendChild(placeholder);
    } else {
      this.program.forEach((cmd, idx) => {
        const meta = COMMAND_META[cmd];
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `queue-chip ${meta.cls}`;
        if (idx === this.activeBlockIndex) chip.classList.add('is-active');
        if (idx === this.errorBlockIndex) chip.classList.add('is-error');
        if (idx === this.justAddedIndex) chip.classList.add('is-just-added');
        chip.title = `Schritt ${idx + 1}: ${meta.fullLabel} (antippen zum Entfernen)`;
        chip.setAttribute('aria-label', `Schritt ${idx + 1}: ${meta.fullLabel}, entfernen`);
        chip.innerHTML = `
          <span class="chip-num">${idx + 1}</span>
          <span class="chip-icon">${getCommandIconSvg(cmd)}</span>
        `;
        chip.addEventListener('click', () => this.removeCommandAt(idx));
        this.dom.programQueue.appendChild(chip);
      });
    }

    this._updateActionButtons();
  }

  _updateActionButtons() {
    const empty = this.program.length === 0;
    this.dom.btnUndoStep.disabled = this.isRunning || this.isLocked || empty;
    this.dom.btnClearPlan.disabled = this.isLocked || (empty && !this.isRunning);
    this.dom.btnStep.disabled = this.isRunning || this.isLocked || empty;
    this.dom.btnHint.disabled = this.isRunning || this.isLocked;

    [this.dom.btnCmdF, this.dom.btnCmdL, this.dom.btnCmdR, this.dom.btnCmdF2].forEach((b) => {
      b.disabled = this.isRunning || this.isLocked;
    });

    if (this.isRunning) {
      this.dom.btnRun.classList.add('is-stop');
      this.dom.btnRun.innerHTML = '<span>⏹</span> Stopp';
    } else {
      this.dom.btnRun.classList.remove('is-stop');
      this.dom.btnRun.innerHTML = '<span>▶</span> Los!';
    }
  }

  async _animateCommandResult(res, token) {
    for (const sub of res.subSteps) {
      if (token !== this.runToken) return false;
      if (sub.kind === 'turn') {
        sound.playTurn();
        this.board.turnBy(sub.delta, sub.dir);
        await wait(330);
      } else if (sub.kind === 'move') {
        sound.playWaddle();
        this.board.moveTo(sub.x, sub.y);
        if (sub.collectedStar >= 0) {
          setTimeout(() => {
            if (token === this.runToken) {
              sound.playStar();
              this.board.collectStar(sub.collectedStar);
            }
          }, 150);
        }
        await wait(360);
      } else if (sub.kind === 'bump') {
        sound.playSplash();
        this.board.playBump(sub.reason);
        await wait(780);
      }
    }
    return token === this.runToken;
  }

  async runProgram() {
    if (this.program.length === 0) {
      sound.playShort();
      this._setStatus('Tippe zuerst einen Pfeil an (z. B. Vor), dann auf ▶ Los!', 'hint');
      this._pulseButton(this.dom.btnCmdF);
      return;
    }

    const token = ++this.runToken;
    this.isRunning = true;
    this.stepState = null;
    this.stepIndex = 0;
    this.errorBlockIndex = -1;
    this.activeBlockIndex = -1;
    this.board.resetPingo(true);
    this._setStatus('Los geht’s! Pingo watschelt los… 🐧');
    this._updateActionButtons();

    let state = {
      x: this.parsed.start.x,
      y: this.parsed.start.y,
      dir: this.parsed.start.dir,
      starMask: 0
    };

    await wait(140);

    for (let i = 0; i < this.program.length; i++) {
      if (token !== this.runToken) return;
      this.activeBlockIndex = i;
      this._renderProgram();

      const res = stepTile(this.parsed, state, this.program[i]);
      state = res.state;
      const alive = await this._animateCommandResult(res, token);
      if (!alive) return;

      if (!res.ok) {
        this.errorBlockIndex = i;
        this.activeBlockIndex = -1;
        this._setStatus(bumpMessage(res.reason, i + 1), 'warn');
        this._renderProgram();

        await wait(520);
        if (token !== this.runToken) return;

        this.isRunning = false;
        this.board.resetPingo(false);
        this._renderProgram();
        return;
      }
    }

    if (token !== this.runToken) return;
    this.activeBlockIndex = -1;

    const allStarsMask = (1 << this.parsed.stars.length) - 1;
    const onFish = state.x === this.parsed.fish.x && state.y === this.parsed.fish.y;

    if (onFish && state.starMask === allStarsMask) {
      this.isRunning = false;
      this._handleWin();
      return;
    }

    if (onFish && state.starMask !== allStarsMask) {
      sound.playShort();
      this._setStatus('Fast! Sammle zuerst alle goldenen Sterne ⭐ auf dem Weg ein!', 'warn');
      this._renderProgram();
      await wait(850);
      if (token !== this.runToken) return;
      this.isRunning = false;
      this.board.resetPingo(false);
      this._renderProgram();
      return;
    }

    sound.playShort();
    this._setStatus('Fast da! Pingo braucht noch ein paar Schritte bis zum Goldfisch!', 'warn');
    this._renderProgram();
    await wait(750);
    if (token !== this.runToken) return;
    this.isRunning = false;
    this.board.resetPingo(false);
    this._renderProgram();
  }

  async stepProgramOnce() {
    if (this.program.length === 0) return;

    const token = ++this.runToken;
    this.isRunning = true;
    this.errorBlockIndex = -1;

    if (!this.stepState || this.stepIndex >= this.program.length) {
      this.stepState = {
        x: this.parsed.start.x,
        y: this.parsed.start.y,
        dir: this.parsed.start.dir,
        starMask: 0
      };
      this.stepIndex = 0;
      this.board.resetPingo(true);
      await wait(100);
    }

    const idx = this.stepIndex;
    this.activeBlockIndex = idx;
    this._renderProgram();

    const res = stepTile(this.parsed, this.stepState, this.program[idx]);
    this.stepState = res.state;
    this.stepIndex += 1;

    const alive = await this._animateCommandResult(res, token);
    if (!alive) return;

    if (!res.ok) {
      this.errorBlockIndex = idx;
      this.activeBlockIndex = -1;
      this._setStatus(bumpMessage(res.reason, idx + 1), 'warn');
      this._renderProgram();
      await wait(520);
      if (token !== this.runToken) return;
      this.isRunning = false;
      this.stepState = null;
      this.stepIndex = 0;
      this.board.resetPingo(false);
      this._renderProgram();
      return;
    }

    if (this.stepIndex >= this.program.length) {
      if (isGoalState(this.parsed, this.stepState)) {
        this.isRunning = false;
        this.stepState = null;
        this._handleWin();
        return;
      }
      const onFish = this.stepState.x === this.parsed.fish.x && this.stepState.y === this.parsed.fish.y;
      sound.playShort();
      this._setStatus(
        onFish
          ? 'Fast! Sammle zuerst alle goldenen Sterne ⭐ ein!'
          : 'Ende vom Plan! Füge noch Schritte hinzu oder drücke ▶ Los!',
        'warn'
      );
      this.isRunning = false;
      this.activeBlockIndex = -1;
      this._renderProgram();
      return;
    }

    this._setStatus(`Schritt ${idx + 1} geschafft! Tippe nochmal auf 👣 Schritt oder ▶ Los!`);
    this.isRunning = false;
    this._renderProgram();
  }

  triggerHint() {
    this._resetStepMode();
    sound.playHint();

    const hint = getSmartHint(this.parsed, this.program, this.currentLevel.allowDouble);
    if (!hint) return;

    if (hint.type === 'run') {
      this._setStatus('Dein Plan ist schon fertig! Drücke jetzt auf ▶ Los! 🎉', 'win');
      this._pulseButton(this.dom.btnRun);
      return;
    }

    if (hint.type === 'fix') {
      this.errorBlockIndex = hint.failIndex;
      this._renderProgram();
      this._setStatus(`Tipp: Tippe Schritt ${hint.failIndex + 1} an zum Löschen – da geht’s nicht weiter! 💡`, 'hint');
      return;
    }

    if (hint.type === 'trim') {
      this.errorBlockIndex = hint.trimIndex;
      this._renderProgram();
      this._setStatus(`Tipp: Tippe Schritt ${hint.trimIndex + 1} an zum Löschen, dann geht’s leichter! 💡`, 'hint');
      return;
    }

    if (hint.type === 'add') {
      this.addCommand(hint.cmd, true);
      const btnMap = {
        F: this.dom.btnCmdF,
        L: this.dom.btnCmdL,
        R: this.dom.btnCmdR,
        F2: this.dom.btnCmdF2
      };
      this._pulseButton(btnMap[hint.cmd]);
      this._setStatus(`Tipp eingefügt: ${COMMAND_META[hint.cmd].fullLabel}! 💡`, 'hint');
    }
  }

  _handleWin() {
    this.isLocked = true;
    this.activeBlockIndex = -1;
    this.board.playWin();
    this._updateActionButtons();

    this.puzzleIndex += 1;
    this._renderStars(this.puzzleIndex - 1);

    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    this._setStatus(praise, 'win');

    const center = this.board.getFishScreenCenter();
    this.confetti.burst(65, center.x, center.y);

    if (this.puzzleIndex >= this.currentLevel.puzzles.length) {
      sound.playLevelComplete();
      if (!this.progress.completedLevels.includes(this.currentLevel.id)) {
        this.progress.completedLevels.push(this.currentLevel.id);
        saveProgress(this.progress);
        this._updateStickerBadge();
      }
      setTimeout(() => this._showVictoryModal(), 950);
    } else {
      sound.playWin();
      setTimeout(() => this._loadCurrentPuzzle(), 1250);
    }
  }

  _showVictoryModal() {
    const lvl = this.currentLevel;
    this.dom.victorySticker.textContent = lvl.sticker.emoji;
    this.dom.victoryTitle.textContent = `Stufe ${lvl.id} geschafft!`;
    this.dom.victoryText.textContent = `Juhu! Du hast den ${lvl.sticker.name} für dein Arktis-Album gewonnen!`;

    const hasNext = LEVELS.some((l) => l.id === lvl.id + 1);
    this.dom.btnNextLevel.textContent = hasNext ? `Stufe ${lvl.id + 1} ➜` : 'Alle Stufen 🗺️';

    this.confetti.burst(95, window.innerWidth / 2, window.innerHeight * 0.35);
    this.openModal(this.dom.modalVictory);
  }
}

function bootPenguinApp() {
  if (window.__penguinApp) return;
  window.__penguinApp = new PenguinPathApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootPenguinApp, { once: true });
} else {
  bootPenguinApp();
}
