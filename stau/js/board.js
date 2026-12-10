// Interaktives 6x6 Parkplatz-Spielfeld mit butterweichem Dragging (Maus & iOS Touch)

import { renderVehicleSvg } from './vehicles.js';

const GRID = 6;

export class TrafficBoard {
  constructor(gridEl, gateEl, { onMove, onBump, onWin } = {}) {
    this.gridEl = gridEl;
    this.gateEl = gateEl;
    this.onMove = onMove || (() => {});
    this.onBump = onBump || (() => {});
    this.onWin = onWin || (() => {});

    this.cars = [];
    this.carEls = [];
    this.locked = false;
    this.drag = null;
    this.hintEl = null;

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    window.addEventListener('pointermove', this._onPointerMove, { passive: false });
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);

    // Verhindert Scrollen/Rubber-Banding auf iOS Safari beim Ziehen
    this.gridEl.addEventListener('touchmove', (e) => {
      if (this.drag) e.preventDefault();
    }, { passive: false });
  }

  loadCars(carList) {
    this.locked = false;
    this.drag = null;
    this.clearHint();
    this.gateEl.classList.remove('is-open');

    this.cars = carList.map((c) => ({ ...c }));
    this.gridEl.innerHTML = '';
    this.carEls = [];

    this.cars.forEach((car, index) => {
      const el = document.createElement('div');
      el.className = `car-piece${car.isGoal ? ' is-goal' : ''}${car.horizontal ? ' is-h' : ' is-v'}`;
      el.dataset.index = String(index);
      el.innerHTML = renderVehicleSvg(car);
      this._applyCellStyle(el, car);

      el.addEventListener('pointerdown', (e) => this._startDrag(e, index));
      this.gridEl.appendChild(el);
      this.carEls.push(el);
    });

    this._updateGoalGlow();
  }

  setState(positions) {
    this.clearHint();
    positions.forEach((pos, idx) => {
      const car = this.cars[idx];
      if (!car) return;
      if (car.horizontal) car.x = pos;
      else car.y = pos;
      const el = this.carEls[idx];
      if (el) {
        el.style.transform = '';
        this._applyCellStyle(el, car);
      }
    });
    this._updateGoalGlow();
  }

  getPositions() {
    return this.cars.map((c) => (c.horizontal ? c.x : c.y));
  }

  getCarsSnapshot() {
    return this.cars.map((c) => ({ ...c }));
  }

  _applyCellStyle(el, car) {
    const wCells = car.horizontal ? car.size : 1;
    const hCells = car.horizontal ? 1 : car.size;
    el.style.left = `${(car.x / GRID) * 100}%`;
    el.style.top = `${(car.y / GRID) * 100}%`;
    el.style.width = `${(wCells / GRID) * 100}%`;
    el.style.height = `${(hCells / GRID) * 100}%`;
  }

  _getBounds(carIndex) {
    const car = this.cars[carIndex];
    const occ = new Int8Array(GRID * GRID).fill(-1);
    this.cars.forEach((c, idx) => {
      if (idx === carIndex) return;
      for (let d = 0; d < c.size; d++) {
        const cx = c.horizontal ? c.x + d : c.x;
        const cy = c.horizontal ? c.y : c.y + d;
        occ[cy * GRID + cx] = idx;
      }
    });

    const cur = car.horizontal ? car.x : car.y;
    let min = cur;
    let blockedMin = false;
    while (min > 0) {
      const checkX = car.horizontal ? min - 1 : car.x;
      const checkY = car.horizontal ? car.y : min - 1;
      if (occ[checkY * GRID + checkX] !== -1) {
        blockedMin = true;
        break;
      }
      min--;
    }

    let max = cur;
    let blockedMax = false;
    const limit = GRID - car.size;
    while (max < limit) {
      const checkX = car.horizontal ? max + car.size : car.x;
      const checkY = car.horizontal ? car.y : max + car.size;
      if (occ[checkY * GRID + checkX] !== -1) {
        blockedMax = true;
        break;
      }
      max++;
    }

    // Wenn der Weg zur Ausfahrt frei ist, darf der rote Flitzer direkt ins Tor gleiten
    const canExit = car.isGoal && !blockedMax && max === limit;
    return {
      min,
      max: canExit ? limit + 1 : max,
      blockedMin,
      blockedMax,
      canExit
    };
  }

  _updateGoalGlow() {
    const goalIdx = this.cars.findIndex((c) => c.isGoal);
    if (goalIdx < 0) return;
    const { canExit } = this._getBounds(goalIdx);
    this.carEls[goalIdx]?.classList.toggle('path-clear', canExit);
    this.gateEl.classList.toggle('is-ready', canExit);
  }

  showHint(move) {
    this.clearHint();
    if (!move) return;
    const el = this.carEls[move.carIndex];
    const car = this.cars[move.carIndex];
    if (!el || !car) return;

    el.classList.add('is-hinted');
    const arrow = document.createElement('div');
    let dirClass = 'dir-right';
    let symbol = '➜';
    if (car.horizontal && move.delta < 0) { dirClass = 'dir-left'; symbol = '⬅'; }
    else if (!car.horizontal && move.delta < 0) { dirClass = 'dir-up'; symbol = '⬆'; }
    else if (!car.horizontal && move.delta > 0) { dirClass = 'dir-down'; symbol = '⬇'; }

    arrow.className = `hint-arrow ${dirClass}`;
    arrow.textContent = symbol;
    el.appendChild(arrow);
    this.hintEl = { el, arrow };
  }

  clearHint() {
    if (this.hintEl) {
      this.hintEl.el.classList.remove('is-hinted');
      this.hintEl.arrow.remove();
      this.hintEl = null;
    }
  }

  _startDrag(e, index) {
    if (this.locked) return;
    e.preventDefault();
    this.clearHint();

    const car = this.cars[index];
    const el = this.carEls[index];
    const rect = this.gridEl.getBoundingClientRect();
    const cellSize = rect.width / GRID;
    const bounds = this._getBounds(index);
    const startCell = car.horizontal ? car.x : car.y;

    this.drag = {
      index,
      car,
      el,
      cellSize,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCell,
      currentDeltaPx: 0,
      bounds,
      bumped: false
    };

    el.classList.add('is-dragging');
    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {}
  }

  _onPointerMove(e) {
    if (!this.drag) return;
    e.preventDefault();

    const d = this.drag;
    const rawPx = d.car.horizontal
      ? (e.clientX - d.startClientX)
      : (e.clientY - d.startClientY);

    const minPx = (d.bounds.min - d.startCell) * d.cellSize;
    const maxPx = (d.bounds.max - d.startCell) * d.cellSize;

    // Sanftes Hupen, wenn das Kind gegen ein blockierendes Auto drückt
    if (!d.bumped) {
      if ((rawPx < minPx - 10 && d.bounds.blockedMin) || (rawPx > maxPx + 10 && d.bounds.blockedMax)) {
        d.bumped = true;
        this.onBump();
      }
    }

    const clampedPx = Math.max(minPx, Math.min(maxPx, rawPx));
    d.currentDeltaPx = clampedPx;

    if (d.car.horizontal) {
      d.el.style.transform = `translate3d(${clampedPx.toFixed(1)}px, 0, 0)`;
    } else {
      d.el.style.transform = `translate3d(0, ${clampedPx.toFixed(1)}px, 0)`;
    }

    // Sofortiger Sieg, wenn der rote Flitzer über die Ausfahrt gezogen wird
    if (d.car.isGoal && d.bounds.canExit) {
      const floatCell = d.startCell + clampedPx / d.cellSize;
      if (floatCell >= GRID - d.car.size - 0.15) {
        this._finishWithWin(d);
      }
    }
  }

  _onPointerUp() {
    if (!this.drag) return;
    const d = this.drag;
    this.drag = null;

    d.el.classList.remove('is-dragging');

    const deltaCells = Math.round(d.currentDeltaPx / d.cellSize);
    const maxNormal = GRID - d.car.size;
    let newCell = Math.max(d.bounds.min, Math.min(Math.min(maxNormal, d.bounds.max), d.startCell + deltaCells));

    // Falls das rote Auto bis an die freie Ausfahrt (x = 4) geschoben wurde -> sofort rausbrausen!
    if (d.car.isGoal && d.bounds.canExit && (d.startCell + d.currentDeltaPx / d.cellSize) >= maxNormal - 0.35) {
      this._finishWithWin(d);
      return;
    }

    d.el.style.transform = '';
    if (newCell !== d.startCell) {
      const prevPositions = this.getPositions();
      if (d.car.horizontal) d.car.x = newCell;
      else d.car.y = newCell;
      this._applyCellStyle(d.el, d.car);
      this._updateGoalGlow();
      this.onMove(prevPositions);
    }
  }

  _finishWithWin(d) {
    this.drag = null;
    this.locked = true;
    d.el.classList.remove('is-dragging');
    this.gateEl.classList.add('is-open');

    // Der rote Flitzer braust jubelnd durch die Ausfahrt davon!
    d.car.x = GRID - d.car.size;
    this._applyCellStyle(d.el, d.car);
    d.el.style.transform = '';
    d.el.classList.add('is-escaping');

    this.onWin();
  }
}
