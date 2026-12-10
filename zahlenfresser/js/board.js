// Interaktives 5x4 Wiesen-Spielfeld für Zahlenfresser! (Touch + Tastatur + Brummi-Käfer)

import { GRID_COLS, GRID_ROWS, HOME_CELL_INDEX } from './levels.js';
import { createMampfiSvg, createBrummiSvg, createFlowerSvg } from './sprites.js';

const BUG_STEP_MS = 2200;
const SHIELD_DURATION_MS = 2600;

export class MeadowBoard {
  constructor(gridEl, actorsEl, callbacks) {
    this.gridEl = gridEl;
    this.actorsEl = actorsEl;
    this.cb = callbacks;

    this.round = null;
    this.mode = 'calm'; // 'calm' | 'beetle'
    this.locked = false;
    this.paused = false;
    this.busy = false;

    this.mampfi = { col: 0, row: GRID_ROWS - 1 };
    this.lastSafePos = { col: 0, row: GRID_ROWS - 1 };
    this.shieldUntil = 0;

    this.brummi = { col: GRID_COLS - 1, row: 0, dirCol: -1, dirRow: 0 };
    this.bugTimer = null;
    this.timeouts = new Set();

    this.tileEls = [];
    this.hintedIndex = -1;

    this._initActors();
    this._bindKeyboard();
  }

  _schedule(fn, delay) {
    const id = setTimeout(() => {
      this.timeouts.delete(id);
      fn();
    }, delay);
    this.timeouts.add(id);
    return id;
  }

  _clearScheduled() {
    for (const id of this.timeouts) {
      clearTimeout(id);
    }
    this.timeouts.clear();
  }

  _initActors() {
    this.actorsEl.innerHTML = '';

    this.mampfiEl = document.createElement('div');
    this.mampfiEl.id = 'mampfi-actor';
    this.mampfiEl.className = 'actor mampfi-actor';
    this.mampfiEl.innerHTML = `<div class="actor-inner">${createMampfiSvg()}</div>`;

    this.brummiEl = document.createElement('div');
    this.brummiEl.id = 'brummi-actor';
    this.brummiEl.className = 'actor brummi-actor hidden';
    this.brummiEl.innerHTML = `<div class="actor-inner">${createBrummiSvg()}</div>`;

    this.actorsEl.appendChild(this.brummiEl);
    this.actorsEl.appendChild(this.mampfiEl);
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (this.paused || this.locked || this.busy || !this.round) return;
      // Keine Tastatur abfangen, wenn ein Button fokussiert und Enter gedrückt wird, außer auf Spielfeld-Kacheln
      const tag = document.activeElement && document.activeElement.tagName;
      const isTileFocused = document.activeElement && document.activeElement.classList.contains('math-tile');

      let dCol = 0;
      let dRow = 0;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dCol = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dCol = 1;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dRow = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dRow = 1;
      else if (e.key === ' ' || (e.key === 'Enter' && (isTileFocused || tag === 'BODY'))) {
        e.preventDefault();
        const idx = this.mampfi.row * GRID_COLS + this.mampfi.col;
        this._munchCell(idx);
        return;
      } else {
        return;
      }

      e.preventDefault();
      const nextCol = Math.max(0, Math.min(GRID_COLS - 1, this.mampfi.col + dCol));
      const nextRow = Math.max(0, Math.min(GRID_ROWS - 1, this.mampfi.row + dRow));
      if (nextCol === this.mampfi.col && nextRow === this.mampfi.row) return;

      this._moveMampfiTo(nextCol, nextRow, true);
      if (this.cb.onHop) this.cb.onHop();
      this._checkBugCollision();
    });
  }

  setMode(mode) {
    this.mode = mode === 'beetle' ? 'beetle' : 'calm';
    this._syncBugVisibility();
    if (this.mode === 'beetle') {
      this._resetBrummiPosition();
      this._startBugLoop();
    } else {
      this._stopBugLoop();
    }
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.paused) {
      this._stopBugLoop();
    } else if (this.mode === 'beetle' && !this.locked && this.round) {
      this._startBugLoop();
    }
  }

  loadRound(round) {
    this._clearScheduled();
    this._stopBugLoop();

    this.round = round;
    this.locked = false;
    this.busy = false;
    this.hintedIndex = -1;
    this.shieldUntil = 0;

    this.mampfi = { col: HOME_CELL_INDEX % GRID_COLS, row: Math.floor(HOME_CELL_INDEX / GRID_COLS) };
    this.lastSafePos = { ...this.mampfi };

    this._renderGrid();
    this._resetMampfiVisuals();
    this._updateMampfiPosition(false);

    this._resetBrummiPosition();
    this._syncBugVisibility();
    if (this.mode === 'beetle' && !this.paused) {
      this._startBugLoop();
    }
  }

  _renderGrid() {
    this.gridEl.innerHTML = '';
    this.tileEls = [];

    this.round.cells.forEach((cell, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'math-tile';
      btn.dataset.index = String(idx);

      if (cell.isHome) {
        btn.classList.add('is-eaten', 'is-home');
        btn.setAttribute('aria-label', 'Startfeld mit Kleeblatt');
        btn.innerHTML = `<span class="tile-flower">${createFlowerSvg(0)}</span>`;
      } else {
        btn.setAttribute('aria-label', `Aufgabe ${cell.text}`);
        btn.innerHTML = `
          <span class="tile-expr">${cell.text}</span>
          <span class="tile-result-badge" aria-hidden="true"></span>
          <span class="tile-flower" aria-hidden="true">${createFlowerSvg(cell.flowerVariant)}</span>
        `;
      }

      btn.addEventListener('click', () => this._handleTileTap(idx));
      this.gridEl.appendChild(btn);
      this.tileEls.push(btn);
    });
  }

  _resetMampfiVisuals() {
    this.mampfiEl.classList.remove(
      'is-chomping',
      'is-puzzled',
      'is-happy',
      'is-hopping',
      'is-perched',
      'is-shielded'
    );
  }

  _updateMampfiPosition(animate = true) {
    if (!animate) {
      this.mampfiEl.classList.add('no-transition');
    } else {
      this.mampfiEl.classList.remove('no-transition');
    }

    this.mampfiEl.style.left = `${(this.mampfi.col / GRID_COLS) * 100}%`;
    this.mampfiEl.style.top = `${(this.mampfi.row / GRID_ROWS) * 100}%`;

    const currentIdx = this.mampfi.row * GRID_COLS + this.mampfi.col;
    const cell = this.round && this.round.cells[currentIdx];

    // Auf ungegessenen Feldern (Tastatur-Auswahl) hüpft Mampfi dezent in die Ecke, damit die Aufgabe lesbar bleibt
    const shouldPerch = Boolean(cell && !cell.eaten && !this.busy);
    this.mampfiEl.classList.toggle('is-perched', shouldPerch);

    this.tileEls.forEach((el, i) => {
      el.classList.toggle('is-focused', i === currentIdx && !cell?.eaten);
    });

    if (!animate) {
      // Reflow erzwingen, danach Transition wieder aktivieren
      void this.mampfiEl.offsetWidth;
      this.mampfiEl.classList.remove('no-transition');
    }
  }

  _moveMampfiTo(col, row, animate = true) {
    this.mampfi.col = col;
    this.mampfi.row = row;

    if (animate) {
      this.mampfiEl.classList.remove('is-hopping');
      void this.mampfiEl.offsetWidth;
      this.mampfiEl.classList.add('is-hopping');
      this._schedule(() => this.mampfiEl.classList.remove('is-hopping'), 230);
    }

    this._updateMampfiPosition(animate);
  }

  _handleTileTap(idx) {
    if (this.paused || this.locked || this.busy || !this.round) return;
    const cell = this.round.cells[idx];
    if (!cell) return;

    const alreadyHere = this.mampfi.col === cell.col && this.mampfi.row === cell.row;

    // Schon gemampftes Blumenfeld -> einfach fröhlich dorthin hüpfen (gut zum Ausweichen vor Brummi!)
    if (cell.eaten) {
      if (!alreadyHere) {
        this.lastSafePos = { col: cell.col, row: cell.row };
        this._moveMampfiTo(cell.col, cell.row, true);
        if (this.cb.onHop) this.cb.onHop();
        this._checkBugCollision();
      }
      return;
    }

    // Direkt zu dieser Aufgabe hüpfen und sie sofort mampfen!
    this.busy = true;
    this.mampfiEl.classList.remove('is-perched');

    if (!alreadyHere) {
      this._moveMampfiTo(cell.col, cell.row, true);
      if (this.cb.onHop) this.cb.onHop();
      this._schedule(() => {
        if (this.locked) {
          this.busy = false;
          return;
        }
        if (this._checkBugCollision()) {
          this.busy = false;
          return;
        }
        this._munchCell(idx);
      }, 165);
    } else {
      this._munchCell(idx);
    }
  }

  _munchCell(idx) {
    if (!this.round || this.locked) {
      this.busy = false;
      return;
    }
    const cell = this.round.cells[idx];
    if (!cell || cell.eaten) {
      this.busy = false;
      return;
    }

    this.busy = true;
    this.clearHint();

    const tileEl = this.tileEls[idx];
    const rect = tileEl.getBoundingClientRect();

    if (cell.isMatch) {
      cell.eaten = true;
      this.lastSafePos = { col: cell.col, row: cell.row };
      tileEl.classList.remove('is-focused', 'is-hinted', 'is-tried-wrong');
      tileEl.classList.add('is-eaten', 'just-eaten');
      tileEl.setAttribute('aria-label', `${cell.text} gemampft – richtig!`);

      this.mampfiEl.classList.remove('is-perched', 'is-puzzled');
      this.mampfiEl.classList.add('is-chomping');

      const remaining = this.getRemainingMatches();
      if (this.cb.onCorrectMunch) {
        this.cb.onCorrectMunch(cell, rect, remaining);
      }

      if (remaining === 0) {
        this.locked = true;
        this._stopBugLoop();
        this._schedule(() => {
          this.mampfiEl.classList.remove('is-chomping');
          this.mampfiEl.classList.add('is-happy');
          this.busy = false;
        }, 380);
      } else {
        this._schedule(() => {
          this.mampfiEl.classList.remove('is-chomping');
          tileEl.classList.remove('just-eaten');
          this.busy = false;
        }, 380);
      }
    } else {
      // Falsches Feld -> lustiges Bäh-Wackeln, echtes Ergebnis zeigen & zurück aufs sichere Kleeblatt
      cell.triedWrong = true;
      const badge = tileEl.querySelector('.tile-result-badge');
      if (badge) badge.textContent = `= ${cell.value}`;

      tileEl.classList.add('is-tried-wrong', 'is-wrong-shake');
      this.mampfiEl.classList.remove('is-perched', 'is-chomping');
      this.mampfiEl.classList.add('is-puzzled');

      if (this.cb.onWrongMunch) {
        this.cb.onWrongMunch(cell, rect);
      }

      this._schedule(() => {
        tileEl.classList.remove('is-wrong-shake');
        this.mampfiEl.classList.remove('is-puzzled');
        if (!this.locked) {
          this._moveMampfiTo(this.lastSafePos.col, this.lastSafePos.row, true);
        }
        this.busy = false;
      }, 520);
    }
  }

  getRemainingMatches() {
    if (!this.round) return 0;
    return this.round.cells.filter((c) => c.isMatch && !c.eaten).length;
  }

  showHint() {
    if (!this.round || this.locked) return false;
    this.clearHint();

    const candidates = this.round.cells.filter((c) => c.isMatch && !c.eaten);
    if (candidates.length === 0) return false;

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    this.hintedIndex = pick.index;
    const tileEl = this.tileEls[pick.index];
    if (tileEl) {
      tileEl.classList.add('is-hinted');
    }
    return true;
  }

  clearHint() {
    if (this.hintedIndex >= 0 && this.tileEls[this.hintedIndex]) {
      this.tileEls[this.hintedIndex].classList.remove('is-hinted');
    }
    this.hintedIndex = -1;
  }

  // --- Brummi der gemütliche Marienkäfer ---

  _syncBugVisibility() {
    this.brummiEl.classList.toggle('hidden', this.mode !== 'beetle');
  }

  _resetBrummiPosition() {
    // Oben rechts starten – weit weg von Mampfi (unten links)
    this.brummi = { col: GRID_COLS - 1, row: 0, dirCol: -1, dirRow: 0 };
    this._updateBrummiPosition(false);
  }

  _updateBrummiPosition(animate = true) {
    if (!animate) this.brummiEl.classList.add('no-transition');
    else this.brummiEl.classList.remove('no-transition');

    this.brummiEl.style.left = `${(this.brummi.col / GRID_COLS) * 100}%`;
    this.brummiEl.style.top = `${(this.brummi.row / GRID_ROWS) * 100}%`;

    // Leicht in Laufrichtung kippen
    const flip = this.brummi.dirCol < 0 ? -1 : 1;
    this.brummiEl.style.setProperty('--bug-flip', String(flip));

    if (!animate) {
      void this.brummiEl.offsetWidth;
      this.brummiEl.classList.remove('no-transition');
    }
  }

  _startBugLoop() {
    this._stopBugLoop();
    if (this.mode !== 'beetle' || this.paused || this.locked) return;
    this.bugTimer = setInterval(() => this._stepBrummi(), BUG_STEP_MS);
  }

  _stopBugLoop() {
    if (this.bugTimer) {
      clearInterval(this.bugTimer);
      this.bugTimer = null;
    }
  }

  _stepBrummi() {
    if (this.paused || this.locked || this.mode !== 'beetle' || !this.round) return;

    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    const valid = dirs.filter(({ dc, dr }) => {
      const nc = this.brummi.col + dc;
      const nr = this.brummi.row + dr;
      return nc >= 0 && nc < GRID_COLS && nr >= 0 && nr < GRID_ROWS;
    });

    // Gemütliche Patrouille: bevorzugt weiter geradeaus oder sanfte Kurve, nicht dauernd vor-und-zurück
    const nonReverse = valid.filter(
      ({ dc, dr }) => !(dc === -this.brummi.dirCol && dr === -this.brummi.dirRow)
    );
    const pool = nonReverse.length > 0 ? nonReverse : valid;

    // 55 % Chance geradeaus zu laufen falls möglich
    const straight = pool.find(({ dc, dr }) => dc === this.brummi.dirCol && dr === this.brummi.dirRow);
    let choice;
    if (straight && Math.random() < 0.55) {
      choice = straight;
    } else {
      choice = pool[Math.floor(Math.random() * pool.length)];
    }

    this.brummi.col += choice.dc;
    this.brummi.row += choice.dr;
    this.brummi.dirCol = choice.dc;
    this.brummi.dirRow = choice.dr;

    this.brummiEl.classList.remove('is-waddling');
    void this.brummiEl.offsetWidth;
    this.brummiEl.classList.add('is-waddling');
    this._updateBrummiPosition(true);

    this._checkBugCollision();
  }

  _checkBugCollision() {
    if (this.mode !== 'beetle' || this.locked || this.paused) return false;
    if (Date.now() < this.shieldUntil) return false;
    if (this.brummi.col !== this.mampfi.col || this.brummi.row !== this.mampfi.row) {
      return false;
    }

    // Mampfi bekommt einen sanften Glitzer-Schutzschild und hüpft sicher in eine Ecke!
    this.shieldUntil = Date.now() + SHIELD_DURATION_MS;
    this.mampfiEl.classList.add('is-shielded', 'is-puzzled');

    // Sicherer Startplatz (unten links) für Mampfi, oben rechts für Brummi
    const safeHome = { col: HOME_CELL_INDEX % GRID_COLS, row: Math.floor(HOME_CELL_INDEX / GRID_COLS) };
    const bugEscape =
      this.mampfi.col === GRID_COLS - 1 && this.mampfi.row === 0
        ? { col: 0, row: 0 }
        : { col: GRID_COLS - 1, row: 0 };

    this.lastSafePos = { ...safeHome };
    this._moveMampfiTo(safeHome.col, safeHome.row, true);

    this.brummi.col = bugEscape.col;
    this.brummi.row = bugEscape.row;
    this._updateBrummiPosition(true);

    this._schedule(() => {
      this.mampfiEl.classList.remove('is-puzzled');
    }, 550);

    this._schedule(() => {
      this.mampfiEl.classList.remove('is-shielded');
    }, SHIELD_DURATION_MS);

    if (this.cb.onBugBump) {
      this.cb.onBugBump();
    }
    return true;
  }
}
