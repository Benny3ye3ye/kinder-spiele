// Fröhliche Inline-SVG Heißluftballons & Fallschirm-Wolken für Buchstaben-Regen!

export const BALLOON_PALETTES = [
  { id: 'coral', top: '#FB7185', bottom: '#E11D48', stripe: '#FDA4AF', text: '#FFFFFF', basket: '#D97706' },
  { id: 'sky', top: '#38BDF8', bottom: '#2563EB', stripe: '#93C5FD', text: '#FFFFFF', basket: '#B45309' },
  { id: 'sun', top: '#FDE047', bottom: '#F59E0B', stripe: '#FEF08A', text: '#78350F', basket: '#92400E' },
  { id: 'mint', top: '#4ADE80', bottom: '#059669', stripe: '#86EFAC', text: '#FFFFFF', basket: '#B45309' },
  { id: 'violet', top: '#A78BFA', bottom: '#7C3AED', stripe: '#DDD6FE', text: '#FFFFFF', basket: '#D97706' },
  { id: 'peach', top: '#FB923C', bottom: '#EA580C', stripe: '#FED7AA', text: '#FFFFFF', basket: '#92400E' }
];

export function renderBalloonGraphic(balloon) {
  const palette = BALLOON_PALETTES[balloon.colorIndex % BALLOON_PALETTES.length];
  const isMulti = balloon.text.length > 1;
  const uid = `b-${balloon.id}`;

  const lettersHtml = [...balloon.text].map((ch, idx) => {
    const isTyped = idx < balloon.typedCount;
    const isNext = idx === balloon.typedCount;
    const cls = isTyped
      ? 'balloon-char typed'
      : (isNext && isMulti ? 'balloon-char next' : 'balloon-char');
    return `<span class="${cls}">${ch}</span>`;
  }).join('');

  if (!isMulti) {
    // Einzelbuchstabe: Klassischer bunter Heißluftballon
    return `
      <div class="balloon-visual single">
        <svg class="balloon-svg" viewBox="0 0 120 156" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${palette.top}"/>
              <stop offset="100%" stop-color="${palette.bottom}"/>
            </linearGradient>
          </defs>
          <!-- Seile -->
          <line x1="42" y1="104" x2="48" y2="128" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
          <line x1="78" y1="104" x2="72" y2="128" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
          <!-- Korb -->
          <rect x="43" y="126" width="34" height="22" rx="6" fill="${palette.basket}" stroke="#78350F" stroke-width="3"/>
          <line x1="45" y1="135" x2="75" y2="135" stroke="#FEF3C7" stroke-width="2" opacity="0.55"/>
          <!-- Ballonhülle -->
          <path d="M60,8 C94,8 112,34 112,62 C112,86 92,104 75,112 L45,112 C28,104 8,86 8,62 C8,34 26,8 60,8 Z"
                fill="url(#${uid})" stroke="#FFFFFF" stroke-width="5"/>
          <!-- Deko-Streifen & Glanz -->
          <path d="M60,11 C76,20 82,42 80,68 C78,88 72,102 66,109" fill="none" stroke="${palette.stripe}" stroke-width="4" opacity="0.45"/>
          <path d="M60,11 C44,20 38,42 40,68 C42,88 48,102 54,109" fill="none" stroke="${palette.stripe}" stroke-width="4" opacity="0.45"/>
          <ellipse cx="36" cy="40" rx="10" ry="19" fill="#FFFFFF" opacity="0.28" transform="rotate(-18 36 40)"/>
          <!-- Kleiner Knoten -->
          <rect x="47" y="109" width="26" height="6" rx="3" fill="#FFFFFF" opacity="0.9"/>
        </svg>
        <div class="balloon-label single-label" style="color: ${palette.text};">
          ${lettersHtml}
        </div>
      </div>
    `;
  }

  // Silben & Wörter: Fröhlicher Fallschirm mit weißer Wolken-Tafel
  return `
    <div class="balloon-visual multi">
      <svg class="parachute-svg" viewBox="0 0 180 82" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${palette.top}"/>
            <stop offset="100%" stop-color="${palette.bottom}"/>
          </linearGradient>
        </defs>
        <!-- Seile zur Wortwolke -->
        <line x1="28" y1="48" x2="54" y2="80" stroke="#64748B" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="65" y1="46" x2="76" y2="80" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="115" y1="46" x2="104" y2="80" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="152" y1="48" x2="126" y2="80" stroke="#64748B" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Fallschirmkappe -->
        <path d="M16,52 C22,12 58,4 90,4 C122,4 158,12 164,52 Q144,41 124,52 Q107,41 90,52 Q73,41 56,52 Q36,41 16,52 Z"
              fill="url(#${uid})" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M56,50 C60,20 74,7 90,7 C106,7 120,20 124,50" fill="${palette.stripe}" opacity="0.35"/>
      </svg>
      <div class="word-cloud-pill">
        ${lettersHtml}
      </div>
    </div>
  `;
}
