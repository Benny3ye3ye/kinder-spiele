// Interaktive SVG-Tangram-Werkbank für Kinder (Drag, Tippen zum Drehen, Spiegeln, Magnet-Snap, Tipp-Puls, Glitzer)

import {
  SHAPE_DEFS,
  getLocalVertices,
  getWorldVertices,
  getPiecesBounds,
  pointsToSvgString,
  normalizeAngle,
  doesOrientationMatch
} from './shapes.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

export class TangramBoard {
  constructor(svgRoot, callbacks) {
    this.svg = svgRoot;
    this.cb = callbacks;

    this.puzzle = null;
    this.guideMode = 'full'; // 'full' | 'soft' | 'none'
    this.locked = false;

    this.layoutMode = 'landscape';
    this.vbW = 960;
    this.vbH = 560;
    this.centerX = 480;
    this.centerY = 278;
    this.unitScale = 44;

    this.targets = []; // [{ slotId, type, x, y, rot, flip, palette, occupiedBy }]
    this.pieces = [];  // [{ id, type, x, y, rot, flip, palette, placed, slotId, el }]
    this.selectedId = null;
    this.hintState = null; // { pieceId, slotId }
    this.drag = null;

    this._initLayers();
    this._bindGlobalEvents();
  }

  _initLayers() {
    this.svg.innerHTML = '';

    // Defs für weiche Holz-Schatten & Glitzer
    const defs = svgEl('defs');
    defs.innerHTML = `
      <filter id="piece-shadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#4A2E14" flood-opacity="0.24"/>
      </filter>
      <filter id="piece-lift" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="10" stdDeviation="7" flood-color="#4A2E14" flood-opacity="0.34"/>
      </filter>
      <filter id="silhouette-inner" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#5C3D21" flood-opacity="0.18"/>
      </filter>
      <linearGradient id="tray-grad-h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F1DCBE"/>
        <stop offset="100%" stop-color="#E5C89E"/>
      </linearGradient>
      <linearGradient id="tray-grad-v" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#F1DCBE"/>
        <stop offset="100%" stop-color="#E5C89E"/>
      </linearGradient>
    `;
    this.svg.appendChild(defs);

    this.layerTrays = svgEl('g', { class: 'layer-trays' });
    this.layerSilhouette = svgEl('g', { class: 'layer-silhouette', filter: 'url(#silhouette-inner)' });
    this.layerGuides = svgEl('g', { class: 'layer-guides' });
    this.layerHint = svgEl('g', { class: 'layer-hint' });
    this.layerPlaced = svgEl('g', { class: 'layer-placed' });
    this.layerFree = svgEl('g', { class: 'layer-free' });
    this.layerEffects = svgEl('g', { class: 'layer-effects' });

    this.svg.append(
      this.layerTrays,
      this.layerSilhouette,
      this.layerGuides,
      this.layerHint,
      this.layerPlaced,
      this.layerFree,
      this.layerEffects
    );
  }

  _bindGlobalEvents() {
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onResize = this._onResize.bind(this);

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('resize', this._onResize);

    // Klick auf leere Fläche hebt Auswahl nicht störend auf, aber schließt Tipp nicht sofort
    this.svg.addEventListener('pointerdown', (e) => {
      if (e.target === this.svg || e.target.closest('.layer-trays') || e.target.closest('.layer-silhouette')) {
        // nichts tun
      }
    });
  }

  _onTouchMove(e) {
    if (this.drag) {
      e.preventDefault();
    }
  }

  _onResize() {
    if (!this.puzzle) return;
    const prevMode = this.layoutMode;
    this._computeLayout();
    if (prevMode !== this.layoutMode) {
      this._relayoutExistingState();
    }
  }

  _computeLayout() {
    const rect = this.svg.getBoundingClientRect();
    const isPortrait = rect.height > rect.width * 1.05 || window.innerWidth <= 680;
    this.layoutMode = isPortrait ? 'portrait' : 'landscape';

    if (this.layoutMode === 'portrait') {
      this.vbW = 420;
      this.vbH = 520;
      this.centerX = 210;
      this.centerY = 176;
    } else {
      this.vbW = 960;
      this.vbH = 560;
      this.centerX = 480;
      this.centerY = 280;
    }

    this.svg.setAttribute('viewBox', `0 0 ${this.vbW} ${this.vbH}`);

    if (this.puzzle) {
      const bounds = getPiecesBounds(this.puzzle.pieces);
      const count = this.puzzle.pieces.length;
      if (this.layoutMode === 'portrait') {
        const maxScale = count <= 4 ? 44 : 36;
        this.unitScale = Math.min(maxScale, 325 / Math.max(bounds.width, 1), 225 / Math.max(bounds.height, 1));
      } else {
        const maxScale = count <= 4 ? 58 : 46;
        this.unitScale = Math.min(maxScale, 395 / Math.max(bounds.width, 1), 395 / Math.max(bounds.height, 1));
      }
    }
  }

  _renderTrays() {
    this.layerTrays.innerHTML = '';
    if (this.layoutMode === 'portrait') {
      // Untere Holz-Ablage
      const tray = svgEl('rect', {
        x: 10,
        y: 326,
        width: 400,
        height: 184,
        rx: 22,
        fill: 'url(#tray-grad-h)',
        stroke: '#D9B684',
        'stroke-width': 2.5
      });
      // Sanfte innere Zierlinie um die Zielfläche
      const mat = svgEl('rect', {
        x: 16,
        y: 12,
        width: 388,
        height: 304,
        rx: 20,
        fill: 'none',
        stroke: '#E7D5B8',
        'stroke-width': 2,
        'stroke-dasharray': '7 6'
      });
      this.layerTrays.append(mat, tray);
    } else {
      // Linke & Rechte Holz-Ablagen
      const leftTray = svgEl('rect', {
        x: 14,
        y: 18,
        width: 226,
        height: 524,
        rx: 24,
        fill: 'url(#tray-grad-v)',
        stroke: '#D9B684',
        'stroke-width': 2.5
      });
      const rightTray = svgEl('rect', {
        x: 720,
        y: 18,
        width: 226,
        height: 524,
        rx: 24,
        fill: 'url(#tray-grad-v)',
        stroke: '#D9B684',
        'stroke-width': 2.5
      });
      const mat = svgEl('rect', {
        x: 256,
        y: 18,
        width: 448,
        height: 524,
        rx: 24,
        fill: 'none',
        stroke: '#E7D5B8',
        'stroke-width': 2,
        'stroke-dasharray': '8 7'
      });
      this.layerTrays.append(leftTray, rightTray, mat);
    }
  }

  loadPuzzle(puzzle, guideMode, levelId = 1) {
    this.puzzle = puzzle;
    this.guideMode = guideMode;
    this.locked = false;
    this.drag = null;
    this.hintState = null;
    this.selectedId = null;

    this._computeLayout();
    this._renderTrays();

    // Ziel-Slots auf SVG-Koordinaten abbilden
    this.targets = puzzle.pieces.map((p) => ({
      slotId: p.slotId,
      type: p.type,
      x: this.centerX + p.x * this.unitScale,
      y: this.centerY + p.y * this.unitScale,
      rot: p.rot,
      flip: p.flip,
      palette: p.palette,
      occupiedBy: null
    }));

    // Start-Drehungen kinderfreundlich wählen (Stufe 1: sanft 0-2 Drehungen weg; höhere Stufen: gemischt)
    const trayPositions = this._computeTraySlots(puzzle.pieces.length);
    this.pieces = puzzle.pieces.map((p, idx) => {
      const startRot = this._pickInitialRotation(p.type, p.rot, levelId, idx);
      const pos = this._clampToBoard(p.type, trayPositions[idx].x, trayPositions[idx].y, startRot, p.flip, true);
      return {
        id: idx,
        type: p.type,
        x: pos.x,
        y: pos.y,
        rot: startRot,
        flip: p.flip, // passende Chiralität, damit 6-Jährige nie feststecken (Spiegeln bleibt frei nutzbar!)
        palette: p.palette,
        placed: false,
        slotId: null,
        el: null
      };
    });

    this._renderSilhouetteAndGuides();
    this._renderAllPieces();

    // Erstes Teil freundlich vorauswählen
    if (this.pieces.length > 0) {
      this.selectPiece(this.pieces[0].id);
    }
  }

  _pickInitialRotation(type, targetRot, levelId, idx) {
    const def = SHAPE_DEFS[type];
    if (def.symmetry === 90) {
      // Quadrat: bei Stufe 1 oft schon passend oder 45° gedreht
      if (levelId === 1) return idx % 2 === 0 ? targetRot : normalizeAngle(targetRot + 45);
      return normalizeAngle(targetRot + (idx % 2 === 0 ? 45 : 0));
    }
    if (levelId === 1) {
      // Stufe 1: sanft (0°, 45° oder 90° entfernt)
      const offsets = [0, 45, 315, 90];
      return normalizeAngle(targetRot + offsets[idx % offsets.length]);
    }
    // Stufen 2–6: verschiedene 45°-Schritte
    const offsets = [45, 90, 135, 225, 270, 315, 180];
    return normalizeAngle(targetRot + offsets[(idx * 2 + levelId) % offsets.length]);
  }

  _computeTraySlots(count) {
    const slots = [];
    if (this.layoutMode === 'portrait') {
      if (count <= 4) {
        const margin = count <= 3 ? 86 : 68;
        const xs = this._distribute(count, margin, 420 - margin);
        for (const x of xs) slots.push({ x, y: 418 });
      } else {
        const topCount = Math.ceil(count / 2);
        const botCount = count - topCount;
        const topXs = this._distribute(topCount, 72, 348);
        const botXs = this._distribute(botCount, 90, 330);
        for (const x of topXs) slots.push({ x, y: 376 });
        for (const x of botXs) slots.push({ x, y: 462 });
      }
    } else {
      const leftCount = Math.ceil(count / 2);
      const rightCount = count - leftCount;
      const leftMargin = leftCount <= 2 ? 155 : 95;
      const rightMargin = rightCount <= 1 ? 280 : rightCount === 2 ? 165 : 118;
      const leftYs = this._distribute(leftCount, leftMargin, 560 - leftMargin);
      const rightYs = this._distribute(rightCount, rightMargin, 560 - rightMargin);
      for (const y of leftYs) slots.push({ x: 127, y });
      for (const y of rightYs) slots.push({ x: 833, y });
    }
    return slots;
  }

  _distribute(n, min, max) {
    if (n <= 1) return [(min + max) / 2];
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(min + ((max - min) * i) / (n - 1));
    }
    return out;
  }

  _clampToBoard(type, x, y, rot, flip, keepInTray = false) {
    const verts = getLocalVertices(type, rot, flip);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [vx, vy] of verts) {
      const sx = vx * this.unitScale;
      const sy = vy * this.unitScale;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const pad = keepInTray ? 18 : 12;
    let loX = pad - minX;
    let hiX = this.vbW - pad - maxX;
    let loY = pad - minY;
    let hiY = this.vbH - pad - maxY;

    if (keepInTray && this.layoutMode === 'portrait') {
      loY = Math.max(loY, 336 - minY);
      hiY = Math.min(hiY, 502 - maxY);
    }

    return {
      x: Math.max(loX, Math.min(hiX, x)),
      y: Math.max(loY, Math.min(hiY, y))
    };
  }

  _relayoutExistingState() {
    this._renderTrays();
    // Ziel-Positionen neu berechnen
    this.targets.forEach((t, idx) => {
      const p = this.puzzle.pieces[idx];
      t.x = this.centerX + p.x * this.unitScale;
      t.y = this.centerY + p.y * this.unitScale;
    });

    const unplaced = this.pieces.filter((p) => !p.placed);
    const traySlots = this._computeTraySlots(unplaced.length);
    let uIdx = 0;
    for (const piece of this.pieces) {
      if (piece.placed && piece.slotId !== null) {
        const target = this.targets[piece.slotId];
        piece.x = target.x;
        piece.y = target.y;
      } else {
        const pos = this._clampToBoard(piece.type, traySlots[uIdx].x, traySlots[uIdx].y, piece.rot, piece.flip, true);
        piece.x = pos.x;
        piece.y = pos.y;
        uIdx += 1;
      }
    }

    this._renderSilhouetteAndGuides();
    this._renderAllPieces();
    if (this.hintState) this._renderHint();
  }

  _renderSilhouetteAndGuides() {
    this.layerSilhouette.innerHTML = '';
    this.layerGuides.innerHTML = '';
    this.layerHint.innerHTML = '';

    // 1) Durchgehender warmer Holz-Schattenriss (vereinigte Ziel-Polygone ohne Lücken)
    for (const t of this.targets) {
      const pts = getWorldVertices(t.type, t.x / this.unitScale, t.y / this.unitScale, t.rot, t.flip);
      const poly = svgEl('polygon', {
        points: pointsToSvgString(pts, this.unitScale),
        fill: '#D5BD9D',
        stroke: '#BFA27D',
        'stroke-width': 2.5,
        'stroke-linejoin': 'round'
      });
      this.layerSilhouette.appendChild(poly);
    }
    // Zweite Füllschicht ohne Rand, damit innere Linien im Schattenriss-Modus 100% unsichtbar sind
    for (const t of this.targets) {
      const pts = getWorldVertices(t.type, t.x / this.unitScale, t.y / this.unitScale, t.rot, t.flip);
      const poly = svgEl('polygon', {
        points: pointsToSvgString(pts, this.unitScale),
        fill: '#D5BD9D',
        stroke: '#D5BD9D',
        'stroke-width': 1.2,
        'stroke-linejoin': 'round'
      });
      this.layerSilhouette.appendChild(poly);
    }

    // 2) Hilfslinien je nach Stufe
    if (this.guideMode === 'full' || this.guideMode === 'soft') {
      const isFull = this.guideMode === 'full';
      for (const t of this.targets) {
        const pts = getWorldVertices(t.type, t.x / this.unitScale, t.y / this.unitScale, t.rot, t.flip);
        const guide = svgEl('polygon', {
          points: pointsToSvgString(pts, this.unitScale),
          fill: isFull ? t.palette.fill : 'none',
          'fill-opacity': isFull ? '0.13' : '0',
          stroke: '#FFFDF7',
          'stroke-opacity': isFull ? '0.92' : '0.42',
          'stroke-width': isFull ? 2.2 : 1.6,
          'stroke-dasharray': isFull ? '6 5' : '4 6',
          'stroke-linejoin': 'round'
        });
        this.layerGuides.appendChild(guide);
      }
    }
  }

  _renderAllPieces() {
    this.layerPlaced.innerHTML = '';
    this.layerFree.innerHTML = '';

    for (const piece of this.pieces) {
      const g = this._createPieceElement(piece);
      piece.el = g;
      if (piece.placed) {
        this.layerPlaced.appendChild(g);
      } else {
        this.layerFree.appendChild(g);
      }
      this._updatePieceDom(piece, false);
    }
  }

  _createPieceElement(piece) {
    const g = svgEl('g', {
      class: `tan-piece${piece.placed ? ' is-placed' : ''}`,
      'data-id': piece.id,
      role: 'button',
      tabindex: piece.placed ? '-1' : '0',
      'aria-label': `${SHAPE_DEFS[piece.type].name} (${piece.palette.name})`
    });

    const localPts = getLocalVertices(piece.type, 0, 1);
    const ptsStr = pointsToSvgString(localPts, this.unitScale);
    const innerPtsStr = pointsToSvgString(localPts, this.unitScale * 0.84);

    const halo = svgEl('polygon', {
      class: 'tan-halo',
      points: ptsStr,
      fill: 'none',
      stroke: '#F59E0B',
      'stroke-width': 6,
      'stroke-linejoin': 'round',
      'stroke-dasharray': '8 5'
    });

    const body = svgEl('polygon', {
      class: 'tan-body',
      points: ptsStr,
      fill: piece.palette.fill,
      stroke: piece.palette.stroke,
      'stroke-width': 2.6,
      'stroke-linejoin': 'round'
    });

    const sheen = svgEl('polygon', {
      class: 'tan-sheen',
      points: innerPtsStr,
      fill: piece.palette.highlight,
      opacity: '0.32',
      'pointer-events': 'none'
    });

    const dot = svgEl('circle', {
      class: 'tan-center-dot',
      cx: 0,
      cy: 0,
      r: 3.4,
      fill: '#FFFFFF',
      opacity: '0.6',
      'pointer-events': 'none'
    });

    g.append(halo, body, sheen, dot);

    g.addEventListener('pointerdown', (e) => this._onPiecePointerDown(e, piece));
    return g;
  }

  _updatePieceDom(piece, animate = false) {
    const g = piece.el;
    if (!g) return;
    g.classList.toggle('is-placed', piece.placed);
    g.classList.toggle('is-selected', !piece.placed && this.selectedId === piece.id);
    g.classList.toggle('is-hinted', !piece.placed && this.hintState && this.hintState.pieceId === piece.id);
    g.classList.toggle('is-smooth', animate);

    const fx = SHAPE_DEFS[piece.type].canFlip && piece.flip < 0 ? -1 : 1;
    const scaleLift = this.drag && this.drag.piece.id === piece.id ? 1.045 : 1;
    g.setAttribute(
      'transform',
      `translate(${piece.x.toFixed(2)} ${piece.y.toFixed(2)}) rotate(${piece.rot}) scale(${(fx * scaleLift).toFixed(3)} ${scaleLift.toFixed(3)})`
    );

    if (piece.placed) {
      g.removeAttribute('filter');
    } else if (this.drag && this.drag.piece.id === piece.id) {
      g.setAttribute('filter', 'url(#piece-lift)');
    } else {
      g.setAttribute('filter', 'url(#piece-shadow)');
    }
  }

  _clientToSvg(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    const scale = Math.min(rect.width / this.vbW, rect.height / this.vbH);
    const renderedW = this.vbW * scale;
    const renderedH = this.vbH * scale;
    const offsetX = rect.left + (rect.width - renderedW) / 2;
    const offsetY = rect.top + (rect.height - renderedH) / 2;
    return {
      x: (clientX - offsetX) / scale,
      y: (clientY - offsetY) / scale
    };
  }

  _onPiecePointerDown(e, piece) {
    if (this.locked || piece.placed) return;
    if (e.button !== undefined && e.button !== 0) return;

    e.preventDefault();
    e.stopPropagation();

    this.selectPiece(piece.id);
    // Nach vorne bringen
    this.layerFree.appendChild(piece.el);

    const pt = this._clientToSvg(e.clientX, e.clientY);
    this.drag = {
      piece,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: piece.x - pt.x,
      offsetY: piece.y - pt.y,
      moved: false
    };

    if (this.cb.onPickup) this.cb.onPickup(piece);
    this._updatePieceDom(piece, false);
  }

  _onPointerMove(e) {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const distPx = Math.hypot(e.clientX - this.drag.startClientX, e.clientY - this.drag.startClientY);
    if (distPx > 7) {
      this.drag.moved = true;
    }
    if (!this.drag.moved) return;

    const pt = this._clientToSvg(e.clientX, e.clientY);
    const piece = this.drag.piece;
    const clamped = this._clampToBoard(
      piece.type,
      pt.x + this.drag.offsetX,
      pt.y + this.drag.offsetY,
      piece.rot,
      piece.flip,
      false
    );
    piece.x = clamped.x;
    piece.y = clamped.y;
    this._updatePieceDom(piece, false);
  }

  _onPointerUp(e) {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const { piece, moved } = this.drag;
    this.drag = null;

    if (!moved) {
      // Kurzer Tipp auf das Teil -> um 45° drehen!
      this.rotatePiece(piece.id, 45);
      return;
    }

    // Nach dem Loslassen Magnet-Snap prüfen!
    if (!this._trySnapPiece(piece)) {
      this._updatePieceDom(piece, true);
    }
  }

  selectPiece(pieceId) {
    const prevId = this.selectedId;
    this.selectedId = pieceId;
    if (prevId !== null && prevId !== pieceId) {
      const prev = this.pieces.find((p) => p.id === prevId);
      if (prev) this._updatePieceDom(prev, false);
    }
    const curr = this.pieces.find((p) => p.id === pieceId);
    if (curr && !curr.placed) {
      this.layerFree.appendChild(curr.el);
      this._updatePieceDom(curr, false);
    }
    if (this.cb.onSelectionChange) {
      this.cb.onSelectionChange(this.getSelectedPiece());
    }
  }

  getSelectedPiece() {
    if (this.selectedId === null) return null;
    const p = this.pieces.find((x) => x.id === this.selectedId);
    return p && !p.placed ? p : null;
  }

  rotateSelected(delta = 45) {
    if (this.locked) return;
    let piece = this.getSelectedPiece();
    if (!piece) {
      piece = this.pieces.find((p) => !p.placed);
      if (!piece) return;
      this.selectPiece(piece.id);
    }
    this.rotatePiece(piece.id, delta);
  }

  rotatePiece(pieceId, delta = 45) {
    if (this.locked) return;
    const piece = this.pieces.find((p) => p.id === pieceId);
    if (!piece || piece.placed) return;

    piece.rot = normalizeAngle(piece.rot + delta);
    const clamped = this._clampToBoard(piece.type, piece.x, piece.y, piece.rot, piece.flip, false);
    piece.x = clamped.x;
    piece.y = clamped.y;

    if (this.cb.onRotate) this.cb.onRotate(piece);
    this._updatePieceDom(piece, true);

    // Direkt prüfen, ob das Teil durch das Drehen jetzt perfekt einrastet!
    this._trySnapPiece(piece);
  }

  flipSelected() {
    if (this.locked) return;
    let piece = this.getSelectedPiece();
    if (!piece || !SHAPE_DEFS[piece.type].canFlip) {
      piece = this.pieces.find((p) => !p.placed && SHAPE_DEFS[p.type].canFlip);
      if (!piece) return;
      this.selectPiece(piece.id);
    }
    piece.flip = piece.flip < 0 ? 1 : -1;
    if (this.cb.onFlip) this.cb.onFlip(piece);
    this._updatePieceDom(piece, true);
    this._trySnapPiece(piece);
  }

  hasUnplacedFlippable() {
    return this.pieces.some((p) => !p.placed && SHAPE_DEFS[p.type].canFlip);
  }

  _trySnapPiece(piece) {
    const snapRadius = this.unitScale * 0.72;
    let bestTarget = null;
    let bestDist = Infinity;

    for (const target of this.targets) {
      if (target.occupiedBy !== null) continue;
      if (target.type !== piece.type) continue;
      if (!doesOrientationMatch(piece.type, piece.rot, piece.flip, target.rot, target.flip)) continue;

      const dist = Math.hypot(piece.x - target.x, piece.y - target.y);
      if (dist <= snapRadius && dist < bestDist) {
        bestDist = dist;
        bestTarget = target;
      }
    }

    if (!bestTarget) return false;

    this._lockPieceToTarget(piece, bestTarget);
    return true;
  }

  _lockPieceToTarget(piece, target) {
    target.occupiedBy = piece.id;
    piece.placed = true;
    piece.slotId = target.slotId;
    piece.x = target.x;
    piece.y = target.y;
    piece.rot = target.rot;
    piece.flip = target.flip;

    // Tipp aufräumen, falls dieses Teil oder dieser Slot gemeint war
    if (this.hintState && (this.hintState.pieceId === piece.id || this.hintState.slotId === target.slotId)) {
      this.clearHint();
    }

    this.layerPlaced.appendChild(piece.el);
    this._updatePieceDom(piece, true);
    piece.el.classList.add('just-snapped');
    setTimeout(() => piece.el && piece.el.classList.remove('just-snapped'), 420);

    this._spawnSparkles(target.x, target.y, piece.palette.fill);

    // Nächstes freies Teil auswählen
    const nextFree = this.pieces.find((p) => !p.placed);
    this.selectedId = nextFree ? nextFree.id : null;
    if (nextFree) this._updatePieceDom(nextFree, false);

    const placedCount = this.pieces.filter((p) => p.placed).length;
    if (this.cb.onSnap) {
      this.cb.onSnap(placedCount, this.pieces.length, piece);
    }
    if (this.cb.onSelectionChange) {
      this.cb.onSelectionChange(this.getSelectedPiece());
    }

    if (placedCount === this.pieces.length) {
      this.locked = true;
      this._celebrateComplete();
      if (this.cb.onWin) {
        this.cb.onWin();
      }
    }
  }

  // Öffentliche Methode für Tests / automatisierte Verifizierung oder Sofort-Einrasten
  snapPieceToMatchingTarget(pieceId) {
    const piece = this.pieces.find((p) => p.id === pieceId && !p.placed);
    if (!piece) return false;
    const target = this.targets.find((t) => t.occupiedBy === null && t.type === piece.type);
    if (!target) return false;
    this._lockPieceToTarget(piece, target);
    return true;
  }

  _spawnSparkles(cx, cy, color) {
    const g = svgEl('g', { class: 'sparkle-burst', transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` });
    const count = 8;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + 0.2;
      const dist = 24 + (i % 2) * 14;
      const star = svgEl('circle', {
        class: 'sparkle-dot',
        cx: 0,
        cy: 0,
        r: i % 2 === 0 ? 4.5 : 3.2,
        fill: i % 2 === 0 ? '#FFD166' : color,
        style: `--tx: ${(Math.cos(ang) * dist).toFixed(1)}px; --ty: ${(Math.sin(ang) * dist).toFixed(1)}px;`
      });
      g.appendChild(star);
    }
    this.layerEffects.appendChild(g);
    setTimeout(() => g.remove(), 650);
  }

  _celebrateComplete() {
    this.layerPlaced.classList.add('is-blooming');
    setTimeout(() => this.layerPlaced.classList.remove('is-blooming'), 950);
    // Extra goldene Funkel-Sterne um die fertige Figur
    for (const t of this.targets) {
      this._spawnSparkles(t.x, t.y, '#FFC82C');
    }
  }

  showHint() {
    if (this.locked) return null;
    let piece = this.getSelectedPiece();
    if (!piece) {
      piece = this.pieces.find((p) => !p.placed);
    }
    if (!piece) return null;

    const target = this.targets.find((t) => t.occupiedBy === null && t.type === piece.type);
    if (!target) return null;

    this.selectPiece(piece.id);
    this.hintState = { pieceId: piece.id, slotId: target.slotId };
    this._renderHint();
    this._updatePieceDom(piece, false);

    const needsFlip = SHAPE_DEFS[piece.type].canFlip && piece.flip !== target.flip;
    return { piece, target, needsFlip };
  }

  _renderHint() {
    this.layerHint.innerHTML = '';
    if (!this.hintState) return;
    const piece = this.pieces.find((p) => p.id === this.hintState.pieceId);
    const target = this.targets.find((t) => t.slotId === this.hintState.slotId);
    if (!piece || !target || piece.placed || target.occupiedBy !== null) return;

    const pts = getWorldVertices(target.type, target.x / this.unitScale, target.y / this.unitScale, target.rot, target.flip);
    const outline = svgEl('polygon', {
      class: 'hint-slot-pulse',
      points: pointsToSvgString(pts, this.unitScale),
      fill: piece.palette.fill,
      'fill-opacity': '0.36',
      stroke: piece.palette.stroke,
      'stroke-width': 3.5,
      'stroke-dasharray': '8 5',
      'stroke-linejoin': 'round'
    });
    this.layerHint.appendChild(outline);
  }

  clearHint() {
    const prevPieceId = this.hintState ? this.hintState.pieceId : null;
    this.hintState = null;
    this.layerHint.innerHTML = '';
    if (prevPieceId !== null) {
      const p = this.pieces.find((x) => x.id === prevPieceId);
      if (p) this._updatePieceDom(p, false);
    }
  }

  getSilhouetteCenterClient() {
    const rect = this.svg.getBoundingClientRect();
    const scale = Math.min(rect.width / this.vbW, rect.height / this.vbH);
    const renderedW = this.vbW * scale;
    const renderedH = this.vbH * scale;
    const offsetX = rect.left + (rect.width - renderedW) / 2;
    const offsetY = rect.top + (rect.height - renderedH) / 2;
    return {
      x: offsetX + this.centerX * scale,
      y: offsetY + this.centerY * scale
    };
  }
}
