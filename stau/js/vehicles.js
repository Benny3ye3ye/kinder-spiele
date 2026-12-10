// Liebevolle Top-Down Spielzeug-Autos & LKW als gestochen scharfes Inline-SVG

const PALETTE = {
  X: { body: '#FF4554', dark: '#D62839', roof: '#FF7582', stripe: '#FFFFFF', kind: 'hero' },
  A: { body: '#FACC15', dark: '#CA8A04', roof: '#FEF08A', stripe: '#1E293B', kind: 'taxi' },
  B: { body: '#3B82F6', dark: '#1D4ED8', roof: '#93C5FD', stripe: '#FFFFFF', kind: 'car' },
  C: { body: '#34D399', dark: '#059669', roof: '#A7F3D0', stripe: '#FFFFFF', kind: 'car' },
  D: { body: '#FB923C', dark: '#EA580C', roof: '#FED7AA', stripe: '#FFFFFF', kind: 'car' },
  E: { body: '#C084FC', dark: '#9333EA', roof: '#E9D5FF', stripe: '#FFFFFF', kind: 'car' },
  F: { body: '#6366F1', dark: '#4338CA', roof: '#C7D2FE', stripe: '#FFFFFF', kind: 'car' },
  G: { body: '#2DD4BF', dark: '#0D9488', roof: '#99F6E4', stripe: '#FFFFFF', kind: 'car' },
  H: { body: '#F472B6', dark: '#DB2777', roof: '#FBCFE8', stripe: '#FFFFFF', kind: 'car' },
  I: { body: '#94A3B8', dark: '#475569', roof: '#E2E8F0', stripe: '#FFFFFF', kind: 'car' },
  J: { body: '#84CC16', dark: '#4D7C0F', roof: '#D9F99D', stripe: '#FFFFFF', kind: 'car' },
  K: { body: '#A855F7', dark: '#7E22CE', roof: '#DDD6FE', stripe: '#FFFFFF', kind: 'car' },
  O: { body: '#38BDF8', dark: '#0284C7', roof: '#BAE6FD', cargo: '#E0F2FE', kind: 'truck' },
  P: { body: '#F59E0B', dark: '#B45309', roof: '#FDE68A', cargo: '#FEF3C7', kind: 'truck' },
  Q: { body: '#EC4899', dark: '#BE185D', roof: '#FBCFE8', cargo: '#FCE7F3', kind: 'truck' },
  R: { body: '#22C55E', dark: '#15803D', roof: '#BBF7D0', cargo: '#DCFCE7', kind: 'truck' }
};

/**
 * Erzeugt das innere SVG für ein Spielzeugfahrzeug (immer horizontal nach rechts gezeichnet
 * und bei vertikalen Fahrzeugen sauber um 90° gedreht).
 */
export function renderVehicleSvg(car) {
  const style = PALETTE[car.id] || PALETTE.B;
  const isTruck = car.size === 3;
  const w = isTruck ? 276 : 180;
  const h = 84;

  // Bei vertikalen Fahrzeugen drehen wir das 276x84 / 180x84 Motiv in eine 84x276 / 84x180 ViewBox
  const vbW = car.horizontal ? w : h;
  const vbH = car.horizontal ? h : w;
  const rotTransform = car.horizontal ? '' : `transform="translate(${h}, 0) rotate(90)"`;

  let bodySvg = '';

  if (isTruck) {
    // Großer, knuffiger Spielzeug-LKW (Größe 3)
    bodySvg = `
      <!-- Reifen -->
      <rect x="24" y="2" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="24" y="72" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="122" y="2" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="122" y="72" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="210" y="2" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="210" y="72" width="32" height="10" rx="4" fill="#1E293B"/>
      <!-- Ladefläche -->
      <rect x="8" y="9" width="184" height="66" rx="14" fill="${style.body}" stroke="#FFFFFF" stroke-width="3.5"/>
      <rect x="18" y="17" width="164" height="50" rx="10" fill="${style.cargo}"/>
      <line x1="28" y1="30" x2="172" y2="30" stroke="${style.body}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
      <line x1="28" y1="42" x2="172" y2="42" stroke="${style.body}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
      <line x1="28" y1="54" x2="172" y2="54" stroke="${style.body}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
      <!-- Führerhaus -->
      <rect x="194" y="11" width="74" height="62" rx="16" fill="${style.body}" stroke="#FFFFFF" stroke-width="3.5"/>
      <rect x="204" y="19" width="28" height="46" rx="8" fill="${style.roof}"/>
      <!-- Windschutzscheibe -->
      <path d="M236 18 L254 22 Q259 42 254 62 L236 66 Z" fill="#1E293B" opacity="0.72"/>
      <path d="M240 23 L250 26 Q253 42 250 58 L240 61 Z" fill="#BAE6FD" opacity="0.55"/>
      <!-- Scheinwerfer -->
      <circle cx="264" cy="23" r="4.5" fill="#FEF08A"/>
      <circle cx="264" cy="61" r="4.5" fill="#FEF08A"/>
    `;
  } else if (car.isGoal) {
    // Der rote Star-Flitzer!
    bodySvg = `
      <!-- Reifen -->
      <rect x="26" y="2" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="26" y="72" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="120" y="2" width="32" height="10" rx="4" fill="#1E293B"/>
      <rect x="120" y="72" width="32" height="10" rx="4" fill="#1E293B"/>
      <!-- Karosserie -->
      <rect x="8" y="9" width="164" height="66" rx="24" fill="${style.body}" stroke="#FFFFFF" stroke-width="4"/>
      <!-- Doppelter weißer Rennstreifen -->
      <rect x="14" y="34" width="152" height="6" rx="3" fill="#FFFFFF" opacity="0.9"/>
      <rect x="14" y="44" width="152" height="6" rx="3" fill="#FFFFFF" opacity="0.9"/>
      <!-- Heck- & Windschutzscheibe -->
      <rect x="44" y="19" width="84" height="46" rx="14" fill="#1E293B" opacity="0.76"/>
      <rect x="58" y="22" width="46" height="40" rx="10" fill="${style.roof}"/>
      <!-- Kleiner gelber Stern auf dem Dach -->
      <polygon points="81,31 84,38 91,39 86,44 87,51 81,47 75,51 76,44 71,39 78,38" fill="#FFD166"/>
      <!-- Leuchtende Scheinwerfer -->
      <ellipse cx="165" cy="23" rx="5" ry="6.5" fill="#FFF3B0"/>
      <ellipse cx="165" cy="61" rx="5" ry="6.5" fill="#FFF3B0"/>
      <!-- Rücklichter -->
      <rect x="10" y="20" width="5" height="12" rx="2.5" fill="#FCA5A5"/>
      <rect x="10" y="52" width="5" height="12" rx="2.5" fill="#FCA5A5"/>
    `;
  } else {
    // Freundliches buntes Spielzeug-Auto (Größe 2)
    const roofDetail = style.kind === 'taxi'
      ? `<rect x="74" y="32" width="16" height="20" rx="4" fill="#1E293B"/><rect x="77" y="35" width="10" height="14" rx="2" fill="#FACC15"/>`
      : `<rect x="64" y="26" width="38" height="32" rx="8" fill="#FFFFFF" opacity="0.28"/>`;

    bodySvg = `
      <!-- Reifen -->
      <rect x="26" y="2" width="30" height="10" rx="4" fill="#1E293B"/>
      <rect x="26" y="72" width="30" height="10" rx="4" fill="#1E293B"/>
      <rect x="122" y="2" width="30" height="10" rx="4" fill="#1E293B"/>
      <rect x="122" y="72" width="30" height="10" rx="4" fill="#1E293B"/>
      <!-- Karosserie -->
      <rect x="10" y="10" width="160" height="64" rx="22" fill="${style.body}" stroke="#FFFFFF" stroke-width="3.5"/>
      <!-- Fenster -->
      <rect x="44" y="19" width="84" height="46" rx="13" fill="#1E293B" opacity="0.68"/>
      <!-- Dach -->
      <rect x="58" y="22" width="48" height="40" rx="10" fill="${style.roof}"/>
      ${roofDetail}
      <!-- Scheinwerfer -->
      <circle cx="164" cy="24" r="4.5" fill="#FEF08A"/>
      <circle cx="164" cy="60" r="4.5" fill="#FEF08A"/>
      <!-- Rücklichter -->
      <rect x="12" y="21" width="4.5" height="11" rx="2" fill="#FDA4AF"/>
      <rect x="12" y="52" width="4.5" height="11" rx="2" fill="#FDA4AF"/>
    `;
  }

  return `
    <svg class="vehicle-svg" viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="none" aria-hidden="true">
      <g ${rotTransform}>
        ${bodySvg}
      </g>
    </svg>
  `;
}
