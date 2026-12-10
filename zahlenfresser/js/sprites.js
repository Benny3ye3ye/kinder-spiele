// Niedliche SVG-Figuren für Zahlenfresser!: Mampfi, Brummi (Käfer) & Wiesenblumen

/**
 * Mampfi das freundliche grüne/türkise Zahlen-Monster
 * Zustände via CSS-Klassen auf dem Container:
 *  - .is-chomping (fröhliches Kauen)
 *  - .is-puzzled  (lustiges „Bäh / Huch“-Gesicht)
 *  - .is-happy    (Jubel-Gesicht)
 */
export function createMampfiSvg() {
  return `
    <svg class="mampfi-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="mampfi-body-grad" cx="42%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#5EEAD4"/>
          <stop offset="55%" stop-color="#14B8A6"/>
          <stop offset="100%" stop-color="#0F766E"/>
        </radialGradient>
        <radialGradient id="mampfi-belly-grad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#FEF9C3"/>
          <stop offset="100%" stop-color="#D9F99D"/>
        </radialGradient>
      </defs>

      <!-- Schatten -->
      <ellipse class="mampfi-shadow" cx="50" cy="91" rx="30" ry="6.5" fill="rgba(15, 23, 42, 0.22)"/>

      <!-- Kleine Füßchen -->
      <ellipse cx="34" cy="85" rx="10" ry="6.5" fill="#0F766E"/>
      <ellipse cx="66" cy="85" rx="10" ry="6.5" fill="#0F766E"/>

      <!-- Kleine lustige Fühler / Öhrchen -->
      <path d="M27 25 Q18 10 26 9 Q33 8 34 21 Z" fill="#2DD4BF" stroke="#0F766E" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M73 25 Q82 10 74 9 Q67 8 66 21 Z" fill="#2DD4BF" stroke="#0F766E" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="25" cy="11" r="4" fill="#FDE047"/>
      <circle cx="75" cy="11" r="4" fill="#FDE047"/>

      <!-- Kleiner Haarschopf -->
      <path d="M46 16 Q50 5 55 16" fill="#A3E635" stroke="#0F766E" stroke-width="2" stroke-linecap="round"/>

      <!-- Knuffiger Körper -->
      <rect x="16" y="18" width="68" height="67" rx="32" fill="url(#mampfi-body-grad)" stroke="#0F766E" stroke-width="3"/>

      <!-- Helle Bauch-Stelle -->
      <ellipse cx="50" cy="69" rx="21" ry="12" fill="url(#mampfi-belly-grad)" opacity="0.85"/>

      <!-- Winzige Arme -->
      <ellipse cx="14" cy="56" rx="7" ry="10" transform="rotate(-18 14 56)" fill="#2DD4BF" stroke="#0F766E" stroke-width="2.4"/>
      <ellipse cx="86" cy="56" rx="7" ry="10" transform="rotate(18 86 56)" fill="#2DD4BF" stroke="#0F766E" stroke-width="2.4"/>

      <!-- Rosa Bäckchen -->
      <ellipse cx="26" cy="50" rx="6.5" ry="4" fill="#FB7185" opacity="0.55"/>
      <ellipse cx="74" cy="50" rx="6.5" ry="4" fill="#FB7185" opacity="0.55"/>

      <!-- Große ausdrucksstarke Augen (Normal) -->
      <g class="mampfi-eyes-normal">
        <circle cx="37" cy="40" r="10.5" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <circle cx="63" cy="40" r="10.5" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <circle class="mampfi-pupil" cx="39" cy="40" r="5.3" fill="#0F172A"/>
        <circle class="mampfi-pupil" cx="65" cy="40" r="5.3" fill="#0F172A"/>
        <circle cx="41.2" cy="37.5" r="2.2" fill="#FFFFFF"/>
        <circle cx="67.2" cy="37.5" r="2.2" fill="#FFFFFF"/>
      </g>

      <!-- Fröhliche Lach-Augen (beim Mampfen & Siegen) -->
      <g class="mampfi-eyes-happy">
        <path d="M29 42 Q37 32 45 42" fill="none" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M55 42 Q63 32 71 42" fill="none" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round"/>
      </g>

      <!-- Lustige Schiel-/Verwundert-Augen (bei falscher Aufgabe) -->
      <g class="mampfi-eyes-puzzled">
        <circle cx="37" cy="40" r="10.5" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <circle cx="63" cy="40" r="10.5" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <circle cx="35" cy="37" r="4.2" fill="#0F172A"/>
        <circle cx="66" cy="43" r="4.2" fill="#0F172A"/>
        <path d="M28 28 L44 31" stroke="#0F766E" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M72 28 L56 31" stroke="#0F766E" stroke-width="2.8" stroke-linecap="round"/>
      </g>

      <!-- Lächelnder Mund (Normal) -->
      <g class="mampfi-mouth-normal">
        <path d="M35 55 Q50 69 65 55 Z" fill="#991B1B" stroke="#0F766E" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Niedlicher weißer Zahn -->
        <rect x="43" y="55" width="6" height="5" rx="1.6" fill="#FFFFFF"/>
        <rect x="52" y="55" width="5.5" height="4.5" rx="1.5" fill="#FFFFFF"/>
        <!-- Kleine Zunge -->
        <ellipse cx="50" cy="62.5" rx="7" ry="3.2" fill="#FB7185"/>
      </g>

      <!-- Großer Mampf-Mund (beim Kauen!) -->
      <g class="mampfi-mouth-chomp">
        <ellipse cx="50" cy="60" rx="17" ry="13" fill="#991B1B" stroke="#0F766E" stroke-width="2.5"/>
        <rect x="40" y="48.5" width="6.5" height="6" rx="1.8" fill="#FFFFFF"/>
        <rect x="53.5" y="48.5" width="6.5" height="6" rx="1.8" fill="#FFFFFF"/>
        <ellipse cx="50" cy="67" rx="9" ry="4.5" fill="#FB7185"/>
      </g>

      <!-- Lustiger Zickzack-Bäh-Mund -->
      <g class="mampfi-mouth-puzzled">
        <path d="M36 59 Q43 54 50 59 Q57 64 64 58" fill="none" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M51 60 Q54 69 58 62" fill="#FB7185" stroke="#BE123C" stroke-width="1.6"/>
      </g>
    </svg>
  `;
}

/**
 * Brummi der freundliche, tollpatschige rote Marienkäfer (für den Käfer-Modus)
 */
export function createBrummiSvg() {
  return `
    <svg class="brummi-svg" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="89" rx="28" ry="6" fill="rgba(15, 23, 42, 0.22)"/>

      <!-- Beinchen -->
      <g stroke="#1E293B" stroke-width="4" stroke-linecap="round">
        <line x1="25" y1="45" x2="12" y2="39"/>
        <line x1="23" y1="59" x2="10" y2="60"/>
        <line x1="27" y1="73" x2="15" y2="79"/>
        <line x1="75" y1="45" x2="88" y2="39"/>
        <line x1="77" y1="59" x2="90" y2="60"/>
        <line x1="73" y1="73" x2="85" y2="79"/>
      </g>

      <!-- Fühler -->
      <path d="M40 24 Q33 10 26 12" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M60 24 Q67 10 74 12" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="25" cy="12" r="4" fill="#FDE047" stroke="#1E293B" stroke-width="2"/>
      <circle cx="75" cy="12" r="4" fill="#FDE047" stroke="#1E293B" stroke-width="2"/>

      <!-- Kopf -->
      <ellipse cx="50" cy="31" rx="18" ry="14" fill="#1E293B"/>

      <!-- Roter Panzer -->
      <ellipse cx="50" cy="59" rx="28" ry="27" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
      <path d="M50 32 L50 86" stroke="#1E293B" stroke-width="3"/>

      <!-- Punkte -->
      <circle cx="35" cy="50" r="5.5" fill="#1E293B"/>
      <circle cx="65" cy="50" r="5.5" fill="#1E293B"/>
      <circle cx="33" cy="68" r="5" fill="#1E293B"/>
      <circle cx="67" cy="68" r="5" fill="#1E293B"/>
      <circle cx="43" cy="76" r="3.8" fill="#1E293B"/>
      <circle cx="57" cy="76" r="3.8" fill="#1E293B"/>

      <!-- Glanz -->
      <ellipse cx="38" cy="41" rx="6" ry="3.2" transform="rotate(-25 38 41)" fill="rgba(255,255,255,0.4)"/>

      <!-- Kulleraugen -->
      <circle cx="42" cy="28" r="6.8" fill="#FFFFFF"/>
      <circle cx="58" cy="28" r="6.8" fill="#FFFFFF"/>
      <circle cx="43.5" cy="27.5" r="3.2" fill="#0F172A"/>
      <circle cx="56.5" cy="28.5" r="3.2" fill="#0F172A"/>
      <circle cx="44.5" cy="26.2" r="1.2" fill="#FFFFFF"/>
      <circle cx="57.5" cy="27.2" r="1.2" fill="#FFFFFF"/>
    </svg>
  `;
}

/**
 * Blühende Gartenblumen & Kleeblätter für gemampfte Felder
 */
export function createFlowerSvg(variant = 0) {
  if (variant === 0) {
    // Glückskleeblatt
    return `
      <svg class="flower-svg" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 34 L32 54" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="10.5" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
        <circle cx="40" cy="24" r="10.5" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
        <circle cx="24" cy="39" r="10.5" fill="#22C55E" stroke="#16A34A" stroke-width="2"/>
        <circle cx="40" cy="39" r="10.5" fill="#22C55E" stroke="#16A34A" stroke-width="2"/>
        <circle cx="32" cy="31.5" r="4.5" fill="#BBF7D0"/>
      </svg>
    `;
  }
  if (variant === 1) {
    // Sonniges Gänseblümchen
    return `
      <svg class="flower-svg" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5">
          <ellipse cx="32" cy="15" rx="6.5" ry="10"/>
          <ellipse cx="32" cy="49" rx="6.5" ry="10"/>
          <ellipse cx="15" cy="32" rx="10" ry="6.5"/>
          <ellipse cx="49" cy="32" rx="10" ry="6.5"/>
          <ellipse cx="20" cy="20" rx="6.5" ry="9.5" transform="rotate(-45 20 20)"/>
          <ellipse cx="44" cy="44" rx="6.5" ry="9.5" transform="rotate(-45 44 44)"/>
          <ellipse cx="44" cy="20" rx="6.5" ry="9.5" transform="rotate(45 44 20)"/>
          <ellipse cx="20" cy="44" rx="6.5" ry="9.5" transform="rotate(45 20 44)"/>
        </g>
        <circle cx="32" cy="32" r="10.5" fill="#FACC15" stroke="#EAB308" stroke-width="2"/>
        <circle cx="29" cy="29" r="2.8" fill="#FEF08A"/>
      </svg>
    `;
  }
  // Rosa Wiesenblüte
  return `
    <svg class="flower-svg" viewBox="0 0 64 64" aria-hidden="true">
      <g fill="#F472B6" stroke="#DB2777" stroke-width="1.6">
        <circle cx="32" cy="18" r="9.5"/>
        <circle cx="45" cy="27" r="9.5"/>
        <circle cx="40" cy="43" r="9.5"/>
        <circle cx="24" cy="43" r="9.5"/>
        <circle cx="19" cy="27" r="9.5"/>
      </g>
      <circle cx="32" cy="31" r="9.5" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/>
    </svg>
  `;
}
