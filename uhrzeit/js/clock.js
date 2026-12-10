// Interaktive, kindgerechte SVG-Analoguhr mit GCompris-Stundenzonen & Pointer-Dragging

const SVG_NS = 'http://www.w3.org/2000/svg';
const CX = 200;
const CY = 200;

// Sanfte Pastellfarben für die 12 Stundenzonen (wie GCompris clock_zones)
const ZONE_COLORS = [
  '#FFE8D6', '#FFF3C4', '#E3F6E5', '#DCF2FF',
  '#EAE4FF', '#FFE3EC', '#FFE8D6', '#FFF3C4',
  '#E3F6E5', '#DCF2FF', '#EAE4FF', '#FFE3EC'
];

function createSvg(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function polar(cx, cy, r, degFromTop) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function describeSector(cx, cy, r, startDeg, endDeg) {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  return `M ${cx} ${cy} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
}

function shortestAngleDelta(fromDeg, toDeg) {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

export class InteractiveClock {
  constructor(svgEl, { onChange, onTick } = {}) {
    this.svg = svgEl;
    this.onChange = onChange || (() => {});
    this.onTick = onTick || (() => {});

    this.totalMinutes = 9 * 60; // Kontinuierlich 0..1440 (24h für Himmel)
    this.snappedMinutes = 9 * 60;
    this.config = {
      displayMinutesHand: true,
      showHourNumbers: true,
      showMinuteNumbers: true,
      showZones: true,
      minuteStep: 5
    };

    this.draggingHand = null; // 'hour' | 'minute' | null
    this.lastPointerAngle = 0;
    this.hintTimer = null;

    this._buildClockDom();
    this._bindEvents();
    this.render();
  }

  _buildClockDom() {
    this.svg.innerHTML = '';

    // Defs für sanfte Schatten & Verläufe
    const defs = createSvg('defs');
    defs.innerHTML = `
      <linearGradient id="clock-rim-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFCA63"/>
        <stop offset="100%" stop-color="#FF8C42"/>
      </linearGradient>
      <radialGradient id="clock-face-grad" cx="50%" cy="42%" r="60%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#FFF9EC"/>
      </radialGradient>
      <filter id="hand-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1E293B" flood-opacity="0.22"/>
      </filter>
    `;
    this.svg.appendChild(defs);

    // Äußerer warmer Rahmen
    this.svg.appendChild(createSvg('circle', {
      cx: CX, cy: CY, r: 192,
      fill: 'url(#clock-rim-grad)',
      stroke: '#FFFFFF',
      'stroke-width': 6
    }));

    // Zifferblatt-Grundfläche
    this.svg.appendChild(createSvg('circle', {
      cx: CX, cy: CY, r: 172,
      fill: 'url(#clock-face-grad)'
    }));

    // 12 Stundenzonen (GCompris-Stil, sanfte Pastell-Tortenstücke)
    this.zonesGroup = createSvg('g', { class: 'clock-zones' });
    this.zonePaths = [];
    for (let i = 0; i < 12; i++) {
      const path = createSvg('path', {
        d: describeSector(CX, CY, 169, i * 30, (i + 1) * 30),
        fill: ZONE_COLORS[i],
        opacity: '0.45',
        class: 'clock-zone-slice'
      });
      this.zonePaths.push(path);
      this.zonesGroup.appendChild(path);
    }
    this.svg.appendChild(this.zonesGroup);

    // Innerer heller Ring für optimale Lesbarkeit
    this.svg.appendChild(createSvg('circle', {
      cx: CX, cy: CY, r: 170,
      fill: 'none',
      stroke: '#F3DFC1',
      'stroke-width': 2
    }));

    // Minuten-Striche (60 Stück)
    this.ticksGroup = createSvg('g', { class: 'clock-ticks' });
    for (let i = 0; i < 60; i++) {
      const isMajor = i % 5 === 0;
      const isQuarter = i % 15 === 0;
      const outerR = 166;
      const innerR = isQuarter ? 151 : isMajor ? 154 : 159;
      const p1 = polar(CX, CY, innerR, i * 6);
      const p2 = polar(CX, CY, outerR, i * 6);
      this.ticksGroup.appendChild(createSvg('line', {
        x1: p1.x.toFixed(2),
        y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2),
        y2: p2.y.toFixed(2),
        stroke: isQuarter ? '#1D74E8' : isMajor ? '#5BA4FF' : '#CBD5E1',
        'stroke-width': isQuarter ? 4.2 : isMajor ? 2.8 : 1.7,
        'stroke-linecap': 'round'
      }));
    }
    this.svg.appendChild(this.ticksGroup);

    // Äußerer blauer Minuten-Ring (00, 05, 10, ..., 55)
    this.minuteNumbersGroup = createSvg('g', { class: 'clock-minute-numbers' });
    for (let i = 0; i < 12; i++) {
      const m = i * 5;
      const pos = polar(CX, CY, 138, i * 30);
      const txt = createSvg('text', {
        x: pos.x.toFixed(1),
        y: pos.y.toFixed(1),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        class: 'minute-label'
      });
      txt.textContent = String(m).padStart(2, '0');
      this.minuteNumbersGroup.appendChild(txt);
    }
    this.svg.appendChild(this.minuteNumbersGroup);

    // Korallenrote Stundenzahlen (1–12)
    this.hourNumbersGroup = createSvg('g', { class: 'clock-hour-numbers' });
    for (let h = 1; h <= 12; h++) {
      const pos = polar(CX, CY, 106, h * 30);
      const txt = createSvg('text', {
        x: pos.x.toFixed(1),
        y: pos.y.toFixed(1),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        class: 'hour-label'
      });
      txt.textContent = String(h);
      this.hourNumbersGroup.appendChild(txt);
    }
    this.svg.appendChild(this.hourNumbersGroup);

    // Geister-Tipp-Ebene (erscheint sanft beim Antippen von „Tipp“)
    this.hintGroup = createSvg('g', { class: 'clock-hint-group', opacity: '0' });
    this.hintHourLine = createSvg('line', {
      x1: CX, y1: CY, x2: CX, y2: CY - 76,
      stroke: '#FF5A5F', 'stroke-width': 15, 'stroke-linecap': 'round', opacity: '0.34'
    });
    this.hintMinuteLine = createSvg('line', {
      x1: CX, y1: CY, x2: CX, y2: CY - 122,
      stroke: '#2D8CFF', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: '0.34'
    });
    this.hintGroup.appendChild(this.hintMinuteLine);
    this.hintGroup.appendChild(this.hintHourLine);
    this.svg.appendChild(this.hintGroup);

    // Minutenzeiger (lang, himmelblau)
    this.minuteHandGroup = createSvg('g', {
      class: 'clock-hand clock-hand-minute',
      filter: 'url(#hand-shadow)'
    });
    this.minuteHandGroup.appendChild(createSvg('line', {
      x1: CX, y1: CY + 16, x2: CX, y2: CY - 122,
      stroke: '#2D8CFF', 'stroke-width': 11, 'stroke-linecap': 'round'
    }));
    this.minuteHandGroup.appendChild(createSvg('line', {
      x1: CX, y1: CY + 4, x2: CX, y2: CY - 110,
      stroke: '#7CC0FF', 'stroke-width': 3.5, 'stroke-linecap': 'round'
    }));
    // Freundlicher runder Anfasser an der Spitze
    this.minuteKnob = createSvg('circle', {
      cx: CX, cy: CY - 122, r: 11,
      fill: '#2D8CFF', stroke: '#FFFFFF', 'stroke-width': 3.2,
      class: 'hand-knob'
    });
    this.minuteHit = createSvg('circle', {
      cx: CX, cy: CY - 122, r: 34,
      fill: 'transparent', class: 'hand-hit'
    });
    this.minuteHandGroup.appendChild(this.minuteKnob);
    this.minuteHandGroup.appendChild(this.minuteHit);
    this.svg.appendChild(this.minuteHandGroup);

    // Stundenzeiger (kurz, kräftig korallenrot)
    this.hourHandGroup = createSvg('g', {
      class: 'clock-hand clock-hand-hour',
      filter: 'url(#hand-shadow)'
    });
    this.hourHandGroup.appendChild(createSvg('line', {
      x1: CX, y1: CY + 14, x2: CX, y2: CY - 76,
      stroke: '#FF5A5F', 'stroke-width': 15, 'stroke-linecap': 'round'
    }));
    this.hourHandGroup.appendChild(createSvg('line', {
      x1: CX, y1: CY + 4, x2: CX, y2: CY - 66,
      stroke: '#FF9EA1', 'stroke-width': 4.5, 'stroke-linecap': 'round'
    }));
    this.hourKnob = createSvg('circle', {
      cx: CX, cy: CY - 76, r: 12.5,
      fill: '#FF5A5F', stroke: '#FFFFFF', 'stroke-width': 3.2,
      class: 'hand-knob'
    });
    this.hourHit = createSvg('circle', {
      cx: CX, cy: CY - 76, r: 34,
      fill: 'transparent', class: 'hand-hit'
    });
    this.hourHandGroup.appendChild(this.hourKnob);
    this.hourHandGroup.appendChild(this.hourHit);
    this.svg.appendChild(this.hourHandGroup);

    // Mittel-Knopf
    this.svg.appendChild(createSvg('circle', {
      cx: CX, cy: CY, r: 16,
      fill: '#FFB74D', stroke: '#FFFFFF', 'stroke-width': 4.5
    }));
    this.svg.appendChild(createSvg('circle', {
      cx: CX - 4, cy: CY - 4, r: 4,
      fill: '#FFF6D6', opacity: '0.9'
    }));
  }

  configure(levelConfig) {
    this.config = { ...this.config, ...levelConfig };
    this.minuteHandGroup.style.display = this.config.displayMinutesHand ? '' : 'none';
    this.hourNumbersGroup.style.display = this.config.showHourNumbers ? '' : 'none';
    this.minuteNumbersGroup.style.display = this.config.showMinuteNumbers ? '' : 'none';
    this.zonesGroup.style.display = this.config.showZones ? '' : 'none';

    // Stundenzahlen rücken weiter nach außen, wenn Minuten-Ring ausgeblendet ist
    const hourRadius = this.config.showMinuteNumbers ? 106 : 124;
    const labels = this.hourNumbersGroup.querySelectorAll('text');
    labels.forEach((txt, idx) => {
      const pos = polar(CX, CY, hourRadius, (idx + 1) * 30);
      txt.setAttribute('x', pos.x.toFixed(1));
      txt.setAttribute('y', pos.y.toFixed(1));
    });

    this.hideHint();
    this.render();
  }

  setTime(totalMinutes24, silent = true) {
    const wrapped = ((totalMinutes24 % 1440) + 1440) % 1440;
    this.totalMinutes = wrapped;
    this.snappedMinutes = this._snapMinutes(wrapped);
    this.render();
    if (!silent) {
      this.onChange(this.getSnappedTime());
    }
  }

  _snapMinutes(rawTotalMinutes) {
    const step = this.config.displayMinutesHand ? (this.config.minuteStep || 1) : 60;
    const snapped = Math.round(rawTotalMinutes / step) * step;
    return ((snapped % 1440) + 1440) % 1440;
  }

  getSnappedTime() {
    const mins = this.snappedMinutes;
    const hours24 = Math.floor(mins / 60) % 24;
    const minutes = mins % 60;
    return {
      totalMinutes24: mins,
      hours24,
      hours12: hours24 % 12 === 0 ? 12 : hours24 % 12,
      minutes
    };
  }

  showHint(targetHour12, targetMinute) {
    const h = targetHour12 % 12;
    const m = this.config.displayMinutesHand ? targetMinute : 0;
    const hourDeg = h * 30 + m * 0.5;
    const minDeg = m * 6;

    const hEnd = polar(CX, CY, 76, hourDeg);
    const mEnd = polar(CX, CY, 122, minDeg);

    this.hintHourLine.setAttribute('x2', hEnd.x.toFixed(1));
    this.hintHourLine.setAttribute('y2', hEnd.y.toFixed(1));
    this.hintMinuteLine.setAttribute('x2', mEnd.x.toFixed(1));
    this.hintMinuteLine.setAttribute('y2', mEnd.y.toFixed(1));
    this.hintMinuteLine.style.display = this.config.displayMinutesHand ? '' : 'none';

    this.hintGroup.setAttribute('opacity', '1');
    this.hintGroup.classList.add('is-pulsing');

    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => this.hideHint(), 3600);
  }

  hideHint() {
    clearTimeout(this.hintTimer);
    this.hintGroup.setAttribute('opacity', '0');
    this.hintGroup.classList.remove('is-pulsing');
  }

  pulseHand(which) {
    const el = which === 'hour' ? this.hourHandGroup : this.minuteHandGroup;
    el.classList.remove('hand-nudge');
    void el.offsetWidth;
    el.classList.add('hand-nudge');
    setTimeout(() => el.classList.remove('hand-nudge'), 900);
  }

  _svgPoint(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 400;
    const y = ((clientY - rect.top) / rect.height) * 400;
    return { x, y };
  }

  _angleFromPoint(pt) {
    const dx = pt.x - CX;
    const dy = pt.y - CY;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    return deg;
  }

  _bindEvents() {
    this.svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const pt = this._svgPoint(e.clientX, e.clientY);
      const distFromCenter = Math.hypot(pt.x - CX, pt.y - CY);
      if (distFromCenter > 195) return;

      const angle = this._angleFromPoint(pt);

      if (!this.config.displayMinutesHand) {
        this.draggingHand = 'hour';
        this._jumpHourToAngle(angle);
      } else {
        // Prüfe, ob das Kind nah an einem Zeiger-Anfasser drückt
        const { hours24, minutes } = this.getSnappedTime();
        const hourDeg = (hours24 % 12) * 30 + minutes * 0.5;
        const minDeg = minutes * 6;
        const hTip = polar(CX, CY, 76, hourDeg);
        const mTip = polar(CX, CY, 122, minDeg);

        const dHour = Math.hypot(pt.x - hTip.x, pt.y - hTip.y);
        const dMin = Math.hypot(pt.x - mTip.x, pt.y - mTip.y);

        if (dHour < 44 && dHour <= dMin + 8) {
          this.draggingHand = 'hour';
        } else if (dMin < 48) {
          this.draggingHand = 'minute';
        } else if (distFromCenter < 102) {
          this.draggingHand = 'hour';
          this._jumpHourToAngle(angle);
        } else {
          this.draggingHand = 'minute';
          this._jumpMinuteToAngle(angle);
        }
      }

      this.lastPointerAngle = angle;
      this.svg.classList.add('is-dragging');
      if (this.draggingHand === 'hour') this.hourHandGroup.classList.add('is-active');
      if (this.draggingHand === 'minute') this.minuteHandGroup.classList.add('is-active');
      try {
        this.svg.setPointerCapture?.(e.pointerId);
      } catch {
        // iOS WebKit Fallback über window-Listener
      }
    });

    // Verhindert Scrollen/Zoomen auf iOS Safari beim Ziehen an der Uhr
    this.svg.addEventListener('touchmove', (e) => {
      if (this.draggingHand) e.preventDefault();
    }, { passive: false });

    const onMove = (e) => {
      if (!this.draggingHand) return;
      e.preventDefault();
      const pt = this._svgPoint(e.clientX, e.clientY);
      if (Math.hypot(pt.x - CX, pt.y - CY) < 16) return;

      const angle = this._angleFromPoint(pt);
      const deltaDeg = shortestAngleDelta(this.lastPointerAngle, angle);
      this.lastPointerAngle = angle;

      if (this.draggingHand === 'minute') {
        // 360° Minutenzeiger = 60 Minuten (dreht Stundenzeiger realistisch mit!)
        this._advanceMinutes(deltaDeg / 6, false);
      } else {
        // 30° Stundenzeiger = 60 Minuten
        this._advanceMinutes(deltaDeg * 2, true);
      }
    };

    const endDrag = () => {
      if (!this.draggingHand) return;
      this.draggingHand = null;
      this.svg.classList.remove('is-dragging');
      this.hourHandGroup.classList.remove('is-active');
      this.minuteHandGroup.classList.remove('is-active');
      // Synchronisiere kontinuierlichen Winkel sauber auf eingerastete Zeit
      this.totalMinutes = this.snappedMinutes;
      this.render();
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  _jumpHourToAngle(angle) {
    const currentMin = this.config.displayMinutesHand ? (this.snappedMinutes % 60) : 0;
    const adjusted = ((angle - currentMin * 0.5) + 360) % 360;
    const targetH12 = Math.round(adjusted / 30) % 12;
    const currentH24 = Math.floor(this.snappedMinutes / 60) % 24;
    const isPM = currentH24 >= 12;
    let newH24 = targetH12 + (isPM ? 12 : 0);
    // Wähle den kürzesten Weg über Mitternacht/Mittag
    const diff = newH24 - currentH24;
    if (diff > 6) newH24 -= 12;
    if (diff < -6) newH24 += 12;
    newH24 = ((newH24 % 24) + 24) % 24;

    const prevSnapped = this.snappedMinutes;
    this.totalMinutes = newH24 * 60 + currentMin;
    this.snappedMinutes = this.totalMinutes;
    this.render();
    if (this.snappedMinutes !== prevSnapped) {
      this.onTick(true);
    }
    this.onChange(this.getSnappedTime());
  }

  _jumpMinuteToAngle(angle) {
    const step = this.config.minuteStep || 1;
    const rawMin = (angle / 6) % 60;
    let snappedM = Math.round(rawMin / step) * step;
    if (snappedM === 60) snappedM = 0;

    const currentH24 = Math.floor(this.snappedMinutes / 60) % 24;
    const prevSnapped = this.snappedMinutes;
    this.totalMinutes = currentH24 * 60 + snappedM;
    this.snappedMinutes = this.totalMinutes;
    this.render();
    if (this.snappedMinutes !== prevSnapped) {
      this.onTick(false);
    }
    this.onChange(this.getSnappedTime());
  }

  _advanceMinutes(deltaMinutes, isHourDrag) {
    const prevSnapped = this.snappedMinutes;
    this.totalMinutes = ((this.totalMinutes + deltaMinutes) % 1440 + 1440) % 1440;

    if (isHourDrag && this.config.displayMinutesHand) {
      // Beim direkten Ziehen am Stundenzeiger bleiben die eingestellten Minuten erhalten
      const fixedM = prevSnapped % 60;
      const newH24 = Math.round((this.totalMinutes - fixedM) / 60);
      this.snappedMinutes = (((newH24 % 24) + 24) % 24) * 60 + fixedM;
    } else {
      this.snappedMinutes = this._snapMinutes(this.totalMinutes);
    }

    this.render();
    if (this.snappedMinutes !== prevSnapped) {
      this.onTick(isHourDrag);
    }
    this.onChange({
      ...this.getSnappedTime(),
      smoothMinutes24: this.totalMinutes
    });
  }

  render() {
    const displayMins = this.draggingHand ? this.totalMinutes : this.snappedMinutes;
    const snapped = this.getSnappedTime();

    const m = this.config.displayMinutesHand ? (displayMins % 60) : 0;
    const hFloat = this.config.displayMinutesHand
      ? ((displayMins / 60) % 12)
      : ((this.snappedMinutes / 60) % 12);

    const hourDeg = this.draggingHand === 'hour' && !this.config.displayMinutesHand
      ? ((this.totalMinutes / 60) % 12) * 30
      : hFloat * 30;
    const minDeg = m * 6;

    this.hourHandGroup.setAttribute('transform', `rotate(${hourDeg.toFixed(2)} ${CX} ${CY})`);
    this.minuteHandGroup.setAttribute('transform', `rotate(${minDeg.toFixed(2)} ${CX} ${CY})`);

    // Aktive Stundenzone sanft hervorheben (genialer visueller Lernanker!)
    const activeHourIndex = Math.floor(snapped.hours24) % 12;
    this.zonePaths.forEach((p, idx) => {
      p.setAttribute('opacity', idx === activeHourIndex ? '0.92' : '0.34');
    });
  }
}
