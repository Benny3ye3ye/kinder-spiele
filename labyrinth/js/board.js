// Interaktives Arktis-Eisschollen-Spielfeld mit sanft animiertem Pingo

import {
  createPenguinSvg,
  createFishSvg,
  createStarSvg,
  createIglooSvg,
  createSnowmanSvg,
  createIcebergSvg
} from './sprites.js';

export class IceBoard {
  constructor(boardZoneEl, pondEl, gridEl) {
    this.boardZoneEl = boardZoneEl;
    this.pondEl = pondEl;
    this.gridEl = gridEl;

    this.parsed = null;
    this.tileSize = 64;
    this.penguinEl = null;
    this.penguinInnerEl = null;
    this.fishEl = null;
    this.starEls = new Map();

    // Pingo Zustand inkl. kumuliertem Winkel für geschmeidiges Drehen
    this.x = 0;
    this.y = 0;
    this.dir = 0;
    this.visualDeg = 0;

    this._fit = this._fit.bind(this);
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(this._fit);
      this._ro.observe(this.boardZoneEl);
    }
    window.addEventListener('resize', this._fit);
  }

  loadPuzzle(parsed) {
    this.parsed = parsed;
    this.starEls.clear();
    this.gridEl.innerHTML = '';

    this.gridEl.style.gridTemplateColumns = `repeat(${parsed.cols}, 1fr)`;
    this.gridEl.style.gridTemplateRows = `repeat(${parsed.rows}, 1fr)`;

    for (let r = 0; r < parsed.rows; r++) {
      for (let c = 0; c < parsed.cols; c++) {
        const tile = parsed.tiles[r][c];
        const cell = document.createElement('div');
        cell.className = `pond-cell tile-${tile.type}`;
        cell.dataset.x = String(c);
        cell.dataset.y = String(r);

        if (tile.type === 'water') {
          // Organisch verteilte sanfte Wasser-Wellen
          if ((r * 5 + c * 7) % 4 === 1) {
            const ripple = document.createElement('span');
            ripple.className = 'water-sparkle';
            ripple.style.animationDelay = `${((r * 2 + c) % 5) * 0.45}s`;
            ripple.innerHTML = `<svg viewBox="0 0 36 12" aria-hidden="true"><path d="M3 8 Q10 2 18 7 T33 6" fill="none" stroke="rgba(224,242,254,0.48)" stroke-width="2.6" stroke-linecap="round"/></svg>`;
            cell.appendChild(ripple);
          }
        } else {
          const floe = document.createElement('div');
          floe.className = 'ice-floe';
          if (tile.type === 'start') {
            floe.classList.add('is-start');
          } else if (tile.type === 'fish') {
            floe.classList.add('is-fish');
            const wrap = document.createElement('div');
            wrap.className = 'prop-wrap fish-wrap';
            wrap.innerHTML = createFishSvg();
            this.fishEl = wrap;
            floe.appendChild(wrap);
          } else if (tile.type === 'star') {
            const wrap = document.createElement('div');
            wrap.className = 'prop-wrap star-wrap';
            wrap.innerHTML = createStarSvg();
            this.starEls.set(tile.starIndex, wrap);
            floe.appendChild(wrap);
          } else if (tile.type === 'igloo') {
            floe.classList.add('is-obstacle');
            const wrap = document.createElement('div');
            wrap.className = 'prop-wrap obstacle-wrap';
            wrap.innerHTML = createIglooSvg();
            floe.appendChild(wrap);
          } else if (tile.type === 'snowman') {
            floe.classList.add('is-obstacle');
            const wrap = document.createElement('div');
            wrap.className = 'prop-wrap obstacle-wrap';
            wrap.innerHTML = createSnowmanSvg();
            floe.appendChild(wrap);
          } else if (tile.type === 'iceberg') {
            floe.classList.add('is-obstacle');
            const wrap = document.createElement('div');
            wrap.className = 'prop-wrap obstacle-wrap';
            wrap.innerHTML = createIcebergSvg();
            floe.appendChild(wrap);
          }
          cell.appendChild(floe);
        }

        this.gridEl.appendChild(cell);
      }
    }

    // Pingo-Overlay erstellen
    const pingo = document.createElement('div');
    pingo.className = 'pingo-actor';
    pingo.innerHTML = `<div class="pingo-inner">${createPenguinSvg()}</div>`;
    this.penguinEl = pingo;
    this.penguinInnerEl = pingo.querySelector('.pingo-inner');
    this.gridEl.appendChild(pingo);

    this._fit();
    this.resetPingo(true);
  }

  _fit() {
    if (!this.parsed) return;
    const rect = this.boardZoneEl.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const isCompact = window.innerWidth <= 600;
    const framePad = isCompact ? 18 : 26;
    const maxTile = isCompact ? 76 : 102;

    const availW = Math.max(120, rect.width - framePad);
    const availH = Math.max(100, rect.height - framePad);

    const tile = Math.max(
      34,
      Math.min(maxTile, Math.floor(Math.min(availW / this.parsed.cols, availH / this.parsed.rows)))
    );

    this.tileSize = tile;
    const gridW = tile * this.parsed.cols;
    const gridH = tile * this.parsed.rows;

    this.gridEl.style.width = `${gridW}px`;
    this.gridEl.style.height = `${gridH}px`;
    this.pondEl.style.width = `${gridW + framePad}px`;
    this.pondEl.style.height = `${gridH + framePad}px`;

    this._applyPingoGeometry(true);
  }

  resetPingo(instant = false) {
    if (!this.parsed || !this.penguinEl) return;
    this.x = this.parsed.start.x;
    this.y = this.parsed.start.y;
    this.dir = this.parsed.start.dir;
    this.visualDeg = this.dir * 90;

    // Alle Sterne & Fisch wieder sichtbar machen
    this.starEls.forEach((el) => {
      el.classList.remove('is-collected');
    });
    if (this.fishEl) {
      this.fishEl.classList.remove('is-caught');
    }
    this.penguinInnerEl.classList.remove('is-waddling', 'is-bumping', 'is-celebrating');
    this._applyPingoGeometry(instant);
  }

  _applyPingoGeometry(instant = false) {
    if (!this.penguinEl || !this.parsed) return;
    if (instant) {
      this.penguinEl.classList.add('no-transition');
    }
    const t = this.tileSize;
    this.penguinEl.style.width = `${t}px`;
    this.penguinEl.style.height = `${t}px`;
    this.penguinEl.style.transform = `translate3d(${this.x * t}px, ${this.y * t}px, 0)`;
    this.penguinInnerEl.style.transform = `rotate(${this.visualDeg}deg)`;
    if (instant) {
      // Force reflow so subsequent transitions animate cleanly
      void this.penguinEl.offsetWidth;
      this.penguinEl.classList.remove('no-transition');
    }
  }

  moveTo(x, y) {
    this.x = x;
    this.y = y;
    this.penguinInnerEl.classList.remove('is-waddling');
    void this.penguinInnerEl.offsetWidth;
    this.penguinInnerEl.classList.add('is-waddling');
    this._applyPingoGeometry(false);
  }

  turnBy(deltaDeg, newDir) {
    this.dir = newDir;
    this.visualDeg += deltaDeg;
    this._applyPingoGeometry(false);
  }

  collectStar(starIndex) {
    const el = this.starEls.get(starIndex);
    if (el) {
      el.classList.add('is-collected');
    }
  }

  playBump(reason) {
    if (!this.penguinInnerEl) return;
    this.penguinInnerEl.classList.remove('is-bumping');
    void this.penguinInnerEl.offsetWidth;
    this.penguinInnerEl.classList.add('is-bumping');

    // Lustige kleine Wasser-Tröpfchen bei Wasser-Platsch
    if (reason === 'water') {
      const splash = document.createElement('div');
      splash.className = 'splash-burst';
      splash.style.left = `${(this.x + 0.5) * this.tileSize}px`;
      splash.style.top = `${(this.y + 0.5) * this.tileSize}px`;
      splash.innerHTML = '<span>💧</span><span>💦</span><span>💧</span>';
      this.gridEl.appendChild(splash);
      setTimeout(() => splash.remove(), 680);
    }
  }

  playWin() {
    if (this.fishEl) {
      this.fishEl.classList.add('is-caught');
    }
    if (this.penguinInnerEl) {
      this.penguinInnerEl.classList.add('is-celebrating');
    }
  }

  getFishScreenCenter() {
    const target = this.fishEl || this.penguinEl || this.gridEl;
    const r = target.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
}
