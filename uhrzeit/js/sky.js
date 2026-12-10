// Lebendiger 24-Stunden-Himmel: Sonne, Mond, Sterne, Wolken & kleines Dorf

const SKY_KEYFRAMES = [
  { h: 0.0,  top: [16, 25, 53],    mid: [29, 45, 92],    bot: [47, 69, 119],   hill1: [42, 78, 72],   hill2: [31, 61, 58],   night: 1.0 },
  { h: 5.0,  top: [26, 36, 76],    mid: [63, 56, 107],   bot: [135, 86, 120],  hill1: [56, 98, 82],   hill2: [41, 78, 66],   night: 0.8 },
  { h: 6.5,  top: [64, 108, 184],  mid: [188, 134, 158], bot: [255, 186, 142], hill1: [94, 166, 106], hill2: [68, 138, 86],  night: 0.2 },
  { h: 8.5,  top: [62, 164, 248],  mid: [135, 208, 255], bot: [255, 232, 174], hill1: [110, 203, 118],hill2: [79, 181, 98],  night: 0.0 },
  { h: 12.5, top: [46, 154, 252],  mid: [118, 204, 255], bot: [215, 244, 255], hill1: [111, 208, 119],hill2: [78, 185, 99],  night: 0.0 },
  { h: 16.5, top: [58, 152, 244],  mid: [134, 200, 252], bot: [255, 224, 166], hill1: [108, 198, 112],hill2: [78, 176, 92],  night: 0.0 },
  { h: 18.8, top: [74, 72, 142],   mid: [204, 108, 134], bot: [255, 173, 112], hill1: [84, 138, 92],  hill2: [60, 112, 74],  night: 0.35 },
  { h: 20.5, top: [26, 36, 76],    mid: [45, 58, 108],   bot: [84, 82, 132],   hill1: [48, 88, 76],   hill2: [36, 68, 62],   night: 0.9 },
  { h: 24.0, top: [16, 25, 53],    mid: [29, 45, 92],    bot: [47, 69, 119],   hill1: [42, 78, 72],   hill2: [31, 61, 58],   night: 1.0 }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

export class LivingSky {
  constructor(svgEl) {
    this.svg = svgEl;
    this.stopTop = svgEl.querySelector('#sky-stop-top');
    this.stopMid = svgEl.querySelector('#sky-stop-mid');
    this.stopBot = svgEl.querySelector('#sky-stop-bot');
    this.sunGroup = svgEl.querySelector('#sky-sun');
    this.moonGroup = svgEl.querySelector('#sky-moon');
    this.starsGroup = svgEl.querySelector('#sky-stars');
    this.cloudsGroup = svgEl.querySelector('#sky-clouds');
    this.hillBack = svgEl.querySelector('#hill-back');
    this.hillFront = svgEl.querySelector('#hill-front');
    this.houseWindows = svgEl.querySelectorAll('.house-window');
    this.themeMeta = document.querySelector('meta[name="theme-color"]');

    this.update(9 * 60); // freundlicher Morgenstart
  }

  update(totalMinutes24) {
    const mins = ((totalMinutes24 % 1440) + 1440) % 1440;
    const h = mins / 60;

    // Finde umgebende Keyframes
    let k1 = SKY_KEYFRAMES[0];
    let k2 = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1];
    for (let i = 0; i < SKY_KEYFRAMES.length - 1; i++) {
      if (h >= SKY_KEYFRAMES[i].h && h <= SKY_KEYFRAMES[i + 1].h) {
        k1 = SKY_KEYFRAMES[i];
        k2 = SKY_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, k2.h - k1.h);
    const t = (h - k1.h) / span;

    const topCol = lerpRGB(k1.top, k2.top, t);
    const midCol = lerpRGB(k1.mid, k2.mid, t);
    const botCol = lerpRGB(k1.bot, k2.bot, t);
    const hill1Col = lerpRGB(k1.hill1, k2.hill1, t);
    const hill2Col = lerpRGB(k1.hill2, k2.hill2, t);
    const night = lerp(k1.night, k2.night, t);

    this.stopTop.setAttribute('stop-color', topCol);
    this.stopMid.setAttribute('stop-color', midCol);
    this.stopBot.setAttribute('stop-color', botCol);
    this.hillBack.setAttribute('fill', hill1Col);
    this.hillFront.setAttribute('fill', hill2Col);

    if (this.themeMeta) {
      this.themeMeta.setAttribute('content', topCol);
    }
    document.documentElement.style.backgroundColor = topCol;

    // Sonnenbogen: 05:45 bis 19:45 (14 Stunden)
    const sunProgress = (h - 5.75) / 14.0;
    if (sunProgress >= -0.08 && sunProgress <= 1.08) {
      const clamped = Math.max(0, Math.min(1, sunProgress));
      const sx = lerp(110, 1090, clamped);
      const sy = 560 - Math.sin(clamped * Math.PI) * 440;
      const opacity = sunProgress < 0
        ? 1 + sunProgress / 0.08
        : sunProgress > 1
          ? 1 - (sunProgress - 1) / 0.08
          : 1;
      this.sunGroup.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);
      this.sunGroup.setAttribute('opacity', Math.max(0, Math.min(1, opacity)).toFixed(2));
    } else {
      this.sunGroup.setAttribute('opacity', '0');
    }

    // Mondbogen: 19:30 bis 06:15 (10.75 Stunden)
    let moonH = h >= 19.5 ? h - 19.5 : (h <= 6.25 ? h + 4.5 : -1);
    const moonProgress = moonH >= 0 ? moonH / 10.75 : -1;
    if (moonProgress >= 0 && moonProgress <= 1) {
      const mx = lerp(140, 1060, moonProgress);
      const my = 540 - Math.sin(moonProgress * Math.PI) * 410;
      const mOp = Math.sin(moonProgress * Math.PI) * 1.6;
      this.moonGroup.setAttribute('transform', `translate(${mx.toFixed(1)}, ${my.toFixed(1)})`);
      this.moonGroup.setAttribute('opacity', Math.max(0, Math.min(1, mOp)).toFixed(2));
    } else {
      this.moonGroup.setAttribute('opacity', '0');
    }

    // Sterne & Wolken
    this.starsGroup.setAttribute('opacity', Math.max(0, (night - 0.25) / 0.75).toFixed(2));
    this.cloudsGroup.setAttribute('opacity', lerp(0.88, 0.22, night).toFixed(2));

    // Gemütliche beleuchtete Hausfenster abends/nachts
    const winLit = night > 0.3;
    this.houseWindows.forEach((w) => {
      w.setAttribute('fill', winLit ? '#FFE27A' : '#BEE9FF');
      w.setAttribute('opacity', winLit ? '0.98' : '0.78');
    });

    document.body.classList.toggle('is-night', night > 0.45);
  }
}
