// Gestochen scharfe SVG-Illustrationen für Pinguin-Pfad!

// Pingo der Pinguin (Blickrichtung standardmäßig RECHTS / OSTEN = 0°)
// Mit gut sichtbarem orangem Schnabel + kleinem Richtungspfeil davor,
// damit 6-Jährige sofort sehen, wohin Pingo schaut!
export function createPenguinSvg() {
  return `
    <svg class="pingo-svg" viewBox="0 0 100 100" aria-hidden="true">
      <!-- Dezenter Richtungspfeil vor dem Schnabel -->
      <path class="pingo-dir-arrow" d="M84 40 L97 50 L84 60" fill="none" stroke="#F97316" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Kleine orange Watschel-Füßchen -->
      <ellipse cx="42" cy="24" rx="10" ry="6" fill="#FB923C" stroke="#EA580C" stroke-width="2" transform="rotate(-14 42 24)"/>
      <ellipse cx="42" cy="76" rx="10" ry="6" fill="#FB923C" stroke="#EA580C" stroke-width="2" transform="rotate(14 42 76)"/>
      <!-- Flügelchen links/rechts -->
      <ellipse cx="46" cy="21" rx="14" ry="8" fill="#1E293B" transform="rotate(18 46 21)"/>
      <ellipse cx="46" cy="79" rx="14" ry="8" fill="#1E293B" transform="rotate(-18 46 79)"/>
      <!-- Runder kuscheliger Körper -->
      <ellipse cx="47" cy="50" rx="31" ry="29" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
      <!-- Weißer Bauch & Gesichtsmaske -->
      <ellipse cx="53" cy="50" rx="22" ry="21" fill="#F8FAFC"/>
      <!-- Kuscheliger kleiner blauer Schal -->
      <path d="M24 38 Q34 50 24 62" fill="none" stroke="#38BDF8" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="23" cy="61" r="4.2" fill="#0EA5E9"/>
      <!-- Leuchtend oranger Schnabel (zeigt klar nach vorne!) -->
      <path d="M68 41 L87 50 L68 59 Q72 50 68 41 Z" fill="#FB923C" stroke="#C2410C" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Große freundliche Augen -->
      <circle cx="60" cy="39" r="6" fill="#0F172A"/>
      <circle cx="62" cy="37" r="2.2" fill="#FFFFFF"/>
      <circle cx="60" cy="61" r="6" fill="#0F172A"/>
      <circle cx="62" cy="59" r="2.2" fill="#FFFFFF"/>
      <!-- Rosa Bäckchen -->
      <ellipse cx="55" cy="31" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.85"/>
      <ellipse cx="55" cy="69" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.85"/>
    </svg>
  `;
}

// Leckerer goldener Fisch (Ziel)
export function createFishSvg() {
  return `
    <svg class="tile-prop-svg fish-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="fishGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#FDE047" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="fishBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="55%" stop-color="#FB923C"/>
          <stop offset="100%" stop-color="#EA580C"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="52" r="44" fill="url(#fishGlow)"/>
      <!-- Schwanzflosse -->
      <path d="M24 52 L8 34 Q14 52 8 70 Z" fill="#F97316" stroke="#C2410C" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Rücken- und Bauchflosse -->
      <path d="M44 27 Q54 17 62 29 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2"/>
      <path d="M46 75 Q54 84 61 73 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2"/>
      <!-- Körper -->
      <ellipse cx="55" cy="52" rx="31" ry="22" fill="url(#fishBody)" stroke="#C2410C" stroke-width="2.8"/>
      <!-- Glanzstreifen -->
      <path d="M40 42 Q55 34 68 41" fill="none" stroke="#FEF9C3" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <!-- Schuppen-Bögen -->
      <path d="M42 50 Q46 54 42 58 M52 48 Q56 53 52 58" fill="none" stroke="#FFFBEB" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      <!-- Auge & Lächeln -->
      <circle cx="71" cy="47" r="5.4" fill="#FFFFFF"/>
      <circle cx="72.5" cy="47" r="3" fill="#0F172A"/>
      <circle cx="73.5" cy="45.8" r="1.1" fill="#FFFFFF"/>
      <path d="M74 58 Q79 60 83 56" fill="none" stroke="#9A3412" stroke-width="2.4" stroke-linecap="round"/>
    </svg>
  `;
}

// Sammelbarer goldener Stern
export function createStarSvg() {
  return `
    <svg class="tile-prop-svg star-prop-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="starGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="100%" stop-color="#F59E0B"/>
        </linearGradient>
      </defs>
      <path d="M50 10 L61.5 34.5 L88.5 38 L68.8 57 L73.8 84 L50 71 L26.2 84 L31.2 57 L11.5 38 L38.5 34.5 Z"
            fill="url(#starGrad)" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M50 22 L56 36 L44 36 Z" fill="#FFFFFF" opacity="0.55"/>
    </svg>
  `;
}

// Süßes Iglu-Hindernis
export function createIglooSvg() {
  return `
    <svg class="tile-prop-svg" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="82" rx="38" ry="9" fill="#93C5FD" opacity="0.55"/>
      <path d="M14 78 A36 36 0 0 1 86 78 Z" fill="#F0F9FF" stroke="#38BDF8" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- Eisblock-Linien -->
      <path d="M22 60 Q50 56 78 60 M32 45 Q50 42 68 45 M50 42 L50 58 M36 59 L36 77 M64 59 L64 77"
            fill="none" stroke="#BAE6FD" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Eingang -->
      <path d="M38 78 L38 63 A12 12 0 0 1 62 63 L62 78 Z" fill="#0369A1" stroke="#38BDF8" stroke-width="3"/>
      <path d="M41 78 L41 65 A9 9 0 0 1 59 65 L59 78 Z" fill="#0C4A6E"/>
    </svg>
  `;
}

// Freundlicher Schneemann als Hindernis
export function createSnowmanSvg() {
  return `
    <svg class="tile-prop-svg" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="85" rx="28" ry="7" fill="#93C5FD" opacity="0.5"/>
      <!-- Ärmchen -->
      <path d="M28 56 L12 46 M72 56 L88 46" stroke="#92400E" stroke-width="4" stroke-linecap="round"/>
      <!-- Unterer & oberer Schneeball -->
      <circle cx="50" cy="66" r="21" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3"/>
      <circle cx="50" cy="38" r="15" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3"/>
      <!-- Roter Schal -->
      <path d="M37 49 Q50 55 63 49" fill="none" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/>
      <rect x="55" y="49" width="7" height="14" rx="3" fill="#EF4444"/>
      <!-- Zylinder / Mütze -->
      <rect x="36" y="21" width="28" height="5" rx="2.5" fill="#1E293B"/>
      <rect x="41" y="10" width="18" height="13" rx="3" fill="#1E293B"/>
      <rect x="41" y="19" width="18" height="3" fill="#38BDF8"/>
      <!-- Gesicht & Knöpfe -->
      <circle cx="44" cy="35" r="2.3" fill="#0F172A"/>
      <circle cx="56" cy="35" r="2.3" fill="#0F172A"/>
      <path d="M50 38 L61 41 L50 43 Z" fill="#FB923C"/>
      <circle cx="50" cy="63" r="2.5" fill="#334155"/>
      <circle cx="50" cy="72" r="2.5" fill="#334155"/>
    </svg>
  `;
}

// Glitzernder Eisberg-Kristall als Hindernis
export function createIcebergSvg() {
  return `
    <svg class="tile-prop-svg" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="83" rx="34" ry="8" fill="#7DD3FC" opacity="0.55"/>
      <polygon points="18,80 34,36 52,16 70,38 84,80" fill="#7DD3FC" stroke="#0284C7" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="34,36 52,16 56,80 18,80" fill="#E0F2FE" opacity="0.88"/>
      <polygon points="52,16 70,38 56,80" fill="#38BDF8" opacity="0.72"/>
      <path d="M48 28 L42 52" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>
    </svg>
  `;
}

// Gestochen scharfe SVG-Befehlssymbole (einheitlich auf iOS & Desktop)
export function getCommandIconSvg(cmd) {
  if (cmd === 'F') {
    return `
      <svg class="cmd-svg" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M14 23V6M7 12.5L14 5.5L21 12.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }
  if (cmd === 'L') {
    return `
      <svg class="cmd-svg" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M20 22V14a6 6 0 0 0-6-6H7M11.5 3.5L6.5 8L11.5 12.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }
  if (cmd === 'R') {
    return `
      <svg class="cmd-svg" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M8 22V14a6 6 0 0 1 6-6h7M16.5 3.5L21.5 8L16.5 12.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }
  // 'F2' = 2× Vorwärts
  return `
    <svg class="cmd-svg" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M7 13L14 6L21 13M7 22L14 15L21 22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

export const COMMAND_META = {
  F: { label: 'Vor', fullLabel: 'Vorwärts', cls: 'cmd-forward' },
  L: { label: 'Links', fullLabel: 'Links drehen', cls: 'cmd-left' },
  R: { label: 'Rechts', fullLabel: 'Rechts drehen', cls: 'cmd-right' },
  F2: { label: '2× Vor', fullLabel: '2× Vorwärts', cls: 'cmd-double' }
};
