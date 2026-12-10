// 36 liebevolle, kindgerechte Bilderbuch-Illustrationen (Inline-SVG, viewBox 0 0 200 200)
// Ohne globale Gradient-ID-Kollisionen – gestochen scharf auf iOS WebKit & Desktop.

function wrapSvg(bg, inner, label) {
  return `<svg class="word-picture-svg" viewBox="0 0 200 200" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="184" height="184" rx="32" fill="${bg}"/>
  <circle cx="152" cy="46" r="34" fill="#FFFFFF" opacity="0.22"/>
  <circle cx="44" cy="158" r="24" fill="#FFFFFF" opacity="0.16"/>
  ${inner}
</svg>`;
}

export const PICTURES = {
  HUND: wrapSvg('#E6F6FF', `
    <ellipse cx="100" cy="168" rx="52" ry="12" fill="#93C5FD" opacity="0.45"/>
    <!-- Schwanz -->
    <path d="M144 132 Q170 116 164 96" fill="none" stroke="#C67D3B" stroke-width="11" stroke-linecap="round"/>
    <!-- Körper -->
    <ellipse cx="106" cy="134" rx="44" ry="30" fill="#D98E45" stroke="#8C4E1B" stroke-width="3.5"/>
    <ellipse cx="104" cy="140" rx="26" ry="17" fill="#F8DEC0"/>
    <!-- Pfoten -->
    <rect x="74" y="148" width="18" height="20" rx="9" fill="#D98E45" stroke="#8C4E1B" stroke-width="3"/>
    <rect x="116" y="148" width="18" height="20" rx="9" fill="#D98E45" stroke="#8C4E1B" stroke-width="3"/>
    <!-- Halsband -->
    <path d="M72 108 Q96 120 122 108" fill="none" stroke="#EF4444" stroke-width="9" stroke-linecap="round"/>
    <circle cx="96" cy="119" r="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    <!-- Schlappohren -->
    <ellipse cx="58" cy="84" rx="16" ry="30" transform="rotate(14 58 84)" fill="#9E5A20" stroke="#783D12" stroke-width="3.5"/>
    <ellipse cx="134" cy="84" rx="16" ry="30" transform="rotate(-14 134 84)" fill="#9E5A20" stroke="#783D12" stroke-width="3.5"/>
    <!-- Kopf -->
    <circle cx="96" cy="80" r="36" fill="#E59B52" stroke="#8C4E1B" stroke-width="3.5"/>
    <!-- Augenfleck -->
    <ellipse cx="81" cy="74" rx="14" ry="13" fill="#B66B2A" opacity="0.65"/>
    <!-- Schnauze -->
    <ellipse cx="96" cy="92" rx="18" ry="14" fill="#FFF3E0"/>
    <ellipse cx="96" cy="86" rx="8" ry="5.5" fill="#2D1B12"/>
    <!-- Lächeln & Zunge -->
    <path d="M88 96 Q96 104 104 96" fill="none" stroke="#5C3218" stroke-width="3" stroke-linecap="round"/>
    <path d="M92 99 Q96 112 100 99 Z" fill="#FB7185"/>
    <!-- Augen -->
    <circle cx="82" cy="74" r="5.5" fill="#1E293B"/>
    <circle cx="80" cy="72" r="2" fill="#FFFFFF"/>
    <circle cx="110" cy="74" r="5.5" fill="#1E293B"/>
    <circle cx="108" cy="72" r="2" fill="#FFFFFF"/>
  `, 'Hund'),

  KATZE: wrapSvg('#FFF1F2', `
    <ellipse cx="100" cy="168" rx="50" ry="12" fill="#FDA4AF" opacity="0.35"/>
    <!-- Schwanz -->
    <path d="M138 148 Q174 140 166 104 Q162 90 150 96" fill="none" stroke="#FB923C" stroke-width="11" stroke-linecap="round"/>
    <!-- Körper -->
    <ellipse cx="100" cy="136" rx="38" ry="30" fill="#FB923C" stroke="#C2410C" stroke-width="3.5"/>
    <ellipse cx="100" cy="142" rx="21" ry="18" fill="#FFEDD5"/>
    <!-- Pfötchen -->
    <ellipse cx="82" cy="162" rx="12" ry="8" fill="#FFF7ED" stroke="#C2410C" stroke-width="3"/>
    <ellipse cx="118" cy="162" rx="12" ry="8" fill="#FFF7ED" stroke="#C2410C" stroke-width="3"/>
    <!-- Spitze Ohren -->
    <polygon points="64,74 56,34 90,56" fill="#FB923C" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="66,68 62,44 83,58" fill="#FDA4AF"/>
    <polygon points="136,74 144,34 110,56" fill="#FB923C" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="134,68 138,44 117,58" fill="#FDA4AF"/>
    <!-- Kopf -->
    <ellipse cx="100" cy="84" rx="40" ry="34" fill="#FB923C" stroke="#C2410C" stroke-width="3.5"/>
    <!-- Stirnstreifen -->
    <path d="M92 52 L92 64 M100 50 L100 66 M108 52 L108 64" stroke="#C2410C" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Augen -->
    <circle cx="84" cy="82" r="6" fill="#1E293B"/>
    <circle cx="82" cy="80" r="2.2" fill="#FFFFFF"/>
    <circle cx="116" cy="82" r="6" fill="#1E293B"/>
    <circle cx="114" cy="80" r="2.2" fill="#FFFFFF"/>
    <!-- Rosa Nase & Schnurrhaare -->
    <polygon points="95,91 105,91 100,97" fill="#F43F5E"/>
    <path d="M91 101 Q96 106 100 100 Q104 106 109 101" fill="none" stroke="#7C2D12" stroke-width="2.6" stroke-linecap="round"/>
    <g stroke="#7C2D12" stroke-width="2.4" stroke-linecap="round">
      <line x1="52" y1="88" x2="74" y2="92"/>
      <line x1="50" y1="98" x2="73" y2="98"/>
      <line x1="148" y1="88" x2="126" y2="92"/>
      <line x1="150" y1="98" x2="127" y2="98"/>
    </g>
  `, 'Katze'),

  MAUS: wrapSvg('#F5F3FF', `
    <ellipse cx="102" cy="166" rx="54" ry="11" fill="#C4B5FD" opacity="0.4"/>
    <!-- Langer rosa Schwanz -->
    <path d="M144 146 Q178 148 176 122 Q174 102 156 108" fill="none" stroke="#F472B6" stroke-width="5.5" stroke-linecap="round"/>
    <!-- Große runde Ohren -->
    <circle cx="64" cy="64" r="26" fill="#94A3B8" stroke="#475569" stroke-width="3.5"/>
    <circle cx="64" cy="64" r="16" fill="#FBCFE8"/>
    <circle cx="122" cy="64" r="26" fill="#94A3B8" stroke="#475569" stroke-width="3.5"/>
    <circle cx="122" cy="64" r="16" fill="#FBCFE8"/>
    <!-- Körper -->
    <ellipse cx="112" cy="136" rx="40" ry="28" fill="#94A3B8" stroke="#475569" stroke-width="3.5"/>
    <ellipse cx="106" cy="142" rx="22" ry="15" fill="#E2E8F0"/>
    <!-- Kopf spitz nach links -->
    <path d="M52 108 Q64 74 98 76 Q132 78 130 112 Q128 136 94 134 Q60 132 52 108 Z" fill="#CBD5E1" stroke="#475569" stroke-width="3.5"/>
    <!-- Rosa Nase -->
    <circle cx="52" cy="108" r="8" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/>
    <!-- Augen -->
    <circle cx="80" cy="98" r="5.5" fill="#1E293B"/>
    <circle cx="78" cy="96" r="2" fill="#FFFFFF"/>
    <circle cx="104" cy="98" r="5.5" fill="#1E293B"/>
    <circle cx="102" cy="96" r="2" fill="#FFFFFF"/>
    <!-- Schnurrhaare -->
    <g stroke="#475569" stroke-width="2.2" stroke-linecap="round">
      <line x1="34" y1="100" x2="50" y2="105"/>
      <line x1="32" y1="112" x2="49" y2="112"/>
      <line x1="38" y1="122" x2="52" y2="116"/>
    </g>
    <!-- Pfoten -->
    <ellipse cx="86" cy="160" rx="11" ry="6" fill="#F472B6"/>
    <ellipse cx="124" cy="160" rx="11" ry="6" fill="#F472B6"/>
  `, 'Maus'),

  ENTE: wrapSvg('#E0F2FE', `
    <!-- Wasser -->
    <path d="M20 152 Q50 142 80 152 T140 152 T184 152 L184 182 Q184 190 174 190 L26 190 Q16 190 16 182 Z" fill="#38BDF8" opacity="0.55"/>
    <!-- Körper -->
    <path d="M52 126 Q54 158 106 158 Q154 158 164 124 Q166 106 150 112 Q136 118 124 114 Q86 102 52 126 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Flügel -->
    <path d="M88 124 Q122 118 136 138 Q112 150 86 138 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="3"/>
    <!-- Kopf -->
    <circle cx="76" cy="82" r="29" fill="#FACC15" stroke="#CA8A04" stroke-width="3.5"/>
    <!-- Schnabel -->
    <path d="M36 84 Q48 76 58 84 Q56 98 38 94 Q32 91 36 84 Z" fill="#F97316" stroke="#C2410C" stroke-width="3"/>
    <!-- Auge & Bäckchen -->
    <circle cx="70" cy="76" r="5.5" fill="#1E293B"/>
    <circle cx="68" cy="74" r="2" fill="#FFFFFF"/>
    <circle cx="80" cy="88" r="5" fill="#FB7185" opacity="0.55"/>
    <!-- Schopf -->
    <path d="M74 52 Q80 40 88 48" fill="none" stroke="#CA8A04" stroke-width="3.5" stroke-linecap="round"/>
  `, 'Ente'),

  FISCH: wrapSvg('#E0F7FA', `
    <!-- Luftblasen -->
    <circle cx="44" cy="64" r="8" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.5"/>
    <circle cx="58" cy="46" r="5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.2"/>
    <circle cx="38" cy="82" r="4.5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
    <!-- Schwanzflosse -->
    <polygon points="134,104 176,68 172,140" fill="#FB923C" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Rücken- & Bauchflosse -->
    <path d="M74 68 Q98 42 122 72 Z" fill="#F97316" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M84 138 Q104 162 120 134 Z" fill="#F97316" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Körper -->
    <ellipse cx="94" cy="104" rx="52" ry="38" fill="#38BDF8" stroke="#0284C7" stroke-width="3.5"/>
    <!-- Bunte Streifen -->
    <path d="M96 68 Q106 104 96 140" fill="none" stroke="#FACC15" stroke-width="11" stroke-linecap="round"/>
    <path d="M118 74 Q126 104 118 134" fill="none" stroke="#FB923C" stroke-width="9" stroke-linecap="round"/>
    <!-- Seitenflosse -->
    <path d="M84 106 Q104 96 106 116 Q92 122 84 106 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/>
    <!-- Auge & Lächeln -->
    <circle cx="66" cy="96" r="9.5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
    <circle cx="64" cy="96" r="5" fill="#1E293B"/>
    <circle cx="62" cy="94" r="2" fill="#FFFFFF"/>
    <path d="M46 112 Q56 120 66 114" fill="none" stroke="#0369A1" stroke-width="3" stroke-linecap="round"/>
  `, 'Fisch'),

  'BÄR': wrapSvg('#FEF3C7', `
    <ellipse cx="100" cy="170" rx="52" ry="11" fill="#D97706" opacity="0.22"/>
    <!-- Ohren -->
    <circle cx="60" cy="54" r="18" fill="#8B5A2B" stroke="#5C3A1B" stroke-width="3.5"/>
    <circle cx="60" cy="54" r="10" fill="#D4A373"/>
    <circle cx="140" cy="54" r="18" fill="#8B5A2B" stroke="#5C3A1B" stroke-width="3.5"/>
    <circle cx="140" cy="54" r="10" fill="#D4A373"/>
    <!-- Körper -->
    <ellipse cx="100" cy="138" rx="44" ry="32" fill="#8B5A2B" stroke="#5C3A1B" stroke-width="3.5"/>
    <ellipse cx="100" cy="142" rx="25" ry="20" fill="#D4A373"/>
    <!-- Tatzen -->
    <ellipse cx="64" cy="154" rx="16" ry="12" fill="#7A4D24" stroke="#5C3A1B" stroke-width="3"/>
    <ellipse cx="136" cy="154" rx="16" ry="12" fill="#7A4D24" stroke="#5C3A1B" stroke-width="3"/>
    <!-- Kopf -->
    <circle cx="100" cy="84" r="42" fill="#9C6635" stroke="#5C3A1B" stroke-width="3.5"/>
    <!-- Schnauze -->
    <ellipse cx="100" cy="96" rx="20" ry="15" fill="#F3D5B5"/>
    <ellipse cx="100" cy="90" rx="9" ry="6" fill="#2D1B12"/>
    <path d="M92 101 Q100 108 108 101" fill="none" stroke="#4A2C14" stroke-width="3" stroke-linecap="round"/>
    <!-- Augen -->
    <circle cx="83" cy="78" r="5.5" fill="#1E293B"/>
    <circle cx="81" cy="76" r="2" fill="#FFFFFF"/>
    <circle cx="117" cy="78" r="5.5" fill="#1E293B"/>
    <circle cx="115" cy="76" r="2" fill="#FFFFFF"/>
  `, 'Bär'),

  'LÖWE': wrapSvg('#FEF9C3', `
    <ellipse cx="100" cy="170" rx="50" ry="11" fill="#CA8A04" opacity="0.22"/>
    <!-- Schwanz -->
    <path d="M138 144 Q168 134 166 106" fill="none" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="166" cy="100" rx="9" ry="11" fill="#B45309"/>
    <!-- Körper -->
    <ellipse cx="100" cy="140" rx="38" ry="28" fill="#FBBF24" stroke="#B45309" stroke-width="3.5"/>
    <ellipse cx="82" cy="162" rx="12" ry="8" fill="#F59E0B" stroke="#B45309" stroke-width="3"/>
    <ellipse cx="118" cy="162" rx="12" ry="8" fill="#F59E0B" stroke="#B45309" stroke-width="3"/>
    <!-- Mähne (Sonnenblumen-Kranz) -->
    <g fill="#C2410C" stroke="#9A3412" stroke-width="2.5">
      <circle cx="100" cy="40" r="16"/>
      <circle cx="128" cy="48" r="16"/>
      <circle cx="144" cy="72" r="16"/>
      <circle cx="142" cy="100" r="16"/>
      <circle cx="124" cy="120" r="16"/>
      <circle cx="100" cy="126" r="16"/>
      <circle cx="76" cy="120" r="16"/>
      <circle cx="58" cy="100" r="16"/>
      <circle cx="56" cy="72" r="16"/>
      <circle cx="72" cy="48" r="16"/>
    </g>
    <!-- Ohren -->
    <circle cx="72" cy="58" r="11" fill="#FBBF24" stroke="#B45309" stroke-width="3"/>
    <circle cx="128" cy="58" r="11" fill="#FBBF24" stroke="#B45309" stroke-width="3"/>
    <!-- Kopf -->
    <circle cx="100" cy="84" r="35" fill="#FCD34D" stroke="#B45309" stroke-width="3.5"/>
    <!-- Nase & Lächeln -->
    <polygon points="92,88 108,88 100,97" fill="#9A3412"/>
    <path d="M90 101 Q95 107 100 100 Q105 107 110 101" fill="none" stroke="#78350F" stroke-width="2.8" stroke-linecap="round"/>
    <!-- Augen -->
    <circle cx="86" cy="78" r="5.5" fill="#1E293B"/>
    <circle cx="84" cy="76" r="2" fill="#FFFFFF"/>
    <circle cx="114" cy="78" r="5.5" fill="#1E293B"/>
    <circle cx="112" cy="76" r="2" fill="#FFFFFF"/>
  `, 'Löwe'),

  FROSCH: wrapSvg('#ECFCCB', `
    <!-- Seerosenblatt -->
    <ellipse cx="100" cy="162" rx="68" ry="18" fill="#4ADE80" stroke="#16A34A" stroke-width="3.5"/>
    <polygon points="154,162 174,154 170,170" fill="#ECFCCB"/>
    <!-- Hinterbeine -->
    <ellipse cx="58" cy="144" rx="22" ry="14" transform="rotate(-18 58 144)" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <ellipse cx="142" cy="144" rx="22" ry="14" transform="rotate(18 142 144)" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <!-- Körper -->
    <ellipse cx="100" cy="134" rx="42" ry="30" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/>
    <ellipse cx="100" cy="140" rx="26" ry="19" fill="#DCFCE7"/>
    <!-- Kopf -->
    <ellipse cx="100" cy="96" rx="44" ry="30" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/>
    <!-- Große Froschaugen oben -->
    <circle cx="74" cy="64" r="18" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/>
    <circle cx="74" cy="64" r="12" fill="#FFFFFF"/>
    <circle cx="75" cy="64" r="6" fill="#1E293B"/>
    <circle cx="73" cy="61" r="2.2" fill="#FFFFFF"/>
    <circle cx="126" cy="64" r="18" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/>
    <circle cx="126" cy="64" r="12" fill="#FFFFFF"/>
    <circle cx="125" cy="64" r="6" fill="#1E293B"/>
    <circle cx="123" cy="61" r="2.2" fill="#FFFFFF"/>
    <!-- Breites Lächeln & Bäckchen -->
    <path d="M70 100 Q100 120 130 100" fill="none" stroke="#14532D" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="68" cy="94" r="6" fill="#FB7185" opacity="0.5"/>
    <circle cx="132" cy="94" r="6" fill="#FB7185" opacity="0.5"/>
  `, 'Frosch'),

  SONNE: wrapSvg('#E0F2FE', `
    <!-- Strahlen -->
    <g stroke="#F59E0B" stroke-width="9" stroke-linecap="round">
      <line x1="100" y1="22" x2="100" y2="42"/>
      <line x1="100" y1="158" x2="100" y2="178"/>
      <line x1="22" y1="100" x2="42" y2="100"/>
      <line x1="158" y1="100" x2="178" y2="100"/>
      <line x1="45" y1="45" x2="59" y2="59"/>
      <line x1="141" y1="141" x2="155" y2="155"/>
      <line x1="155" y1="45" x2="141" y2="59"/>
      <line x1="59" y1="141" x2="45" y2="155"/>
    </g>
    <!-- Sonnenkugel -->
    <circle cx="100" cy="100" r="46" fill="#FACC15" stroke="#EA580C" stroke-width="4"/>
    <circle cx="88" cy="84" r="32" fill="#FDE047" opacity="0.65"/>
    <!-- Freundliches Gesicht -->
    <circle cx="84" cy="94" r="5.5" fill="#7C2D12"/>
    <circle cx="82" cy="92" r="2" fill="#FFFFFF"/>
    <circle cx="116" cy="94" r="5.5" fill="#7C2D12"/>
    <circle cx="114" cy="92" r="2" fill="#FFFFFF"/>
    <circle cx="72" cy="106" r="6" fill="#FB923C" opacity="0.55"/>
    <circle cx="128" cy="106" r="6" fill="#FB923C" opacity="0.55"/>
    <path d="M84 110 Q100 126 116 110" fill="none" stroke="#7C2D12" stroke-width="4" stroke-linecap="round"/>
  `, 'Sonne'),

  MOND: wrapSvg('#1E2952', `
    <!-- Kleine Sterne am Nachthimmel -->
    <circle cx="44" cy="48" r="4" fill="#FDE047"/>
    <circle cx="152" cy="52" r="5" fill="#FDE047"/>
    <circle cx="162" cy="134" r="4" fill="#FEF08A"/>
    <circle cx="46" cy="148" r="3.5" fill="#FEF08A"/>
    <path d="M144 82 L147 90 L155 93 L147 96 L144 104 L141 96 L133 93 L141 90 Z" fill="#FDE047"/>
    <!-- Mondsichel -->
    <path d="M126 42 A58 58 0 1 0 126 158 A44 44 0 1 1 126 42 Z" fill="#FDE047" stroke="#EAB308" stroke-width="4" stroke-linejoin="round"/>
    <!-- Schlafendes Gesicht -->
    <path d="M68 96 Q76 102 84 96" fill="none" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M72 114 Q80 120 88 114" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>
    <circle cx="64" cy="106" r="5" fill="#FB923C" opacity="0.5"/>
  `, 'Mond'),

  STERN: wrapSvg('#EEF2FF', `
    <!-- Funkelpunkte -->
    <circle cx="42" cy="46" r="5" fill="#60A5FA"/>
    <circle cx="160" cy="50" r="6" fill="#F472B6"/>
    <circle cx="156" cy="154" r="5" fill="#34D399"/>
    <circle cx="44" cy="150" r="4.5" fill="#FBBF24"/>
    <!-- Großer goldener Stern -->
    <polygon points="100,26 121,72 172,78 134,112 144,162 100,137 56,162 66,112 28,78 79,72"
      fill="#FACC15" stroke="#D97706" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Glanz -->
    <polygon points="100,40 112,72 86,84" fill="#FEF08A" opacity="0.65"/>
    <!-- Fröhliches Gesicht -->
    <circle cx="87" cy="96" r="5" fill="#78350F"/>
    <circle cx="85" cy="94" r="1.8" fill="#FFFFFF"/>
    <circle cx="113" cy="96" r="5" fill="#78350F"/>
    <circle cx="111" cy="94" r="1.8" fill="#FFFFFF"/>
    <path d="M89 110 Q100 120 111 110" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
  `, 'Stern'),

  BAUM: wrapSvg('#E0F2FE', `
    <!-- Wiese -->
    <ellipse cx="100" cy="172" rx="68" ry="15" fill="#86EFAC"/>
    <!-- Stamm -->
    <path d="M84 106 L80 170 L120 170 L116 106 Z" fill="#92400E" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M96 124 L94 166" stroke="#78350F" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
    <!-- Baumkrone -->
    <circle cx="68" cy="94" r="34" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <circle cx="132" cy="94" r="34" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <circle cx="100" cy="62" r="38" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/>
    <circle cx="100" cy="92" r="36" fill="#22C55E"/>
    <!-- Rote Äpfelchen -->
    <circle cx="74" cy="92" r="7.5" fill="#EF4444" stroke="#B91C1C" stroke-width="2"/>
    <circle cx="122" cy="86" r="7.5" fill="#EF4444" stroke="#B91C1C" stroke-width="2"/>
    <circle cx="100" cy="58" r="7.5" fill="#EF4444" stroke="#B91C1C" stroke-width="2"/>
  `, 'Baum'),

  BLUME: wrapSvg('#F0FDF4', `
    <!-- Stiel & Blätter -->
    <path d="M100 100 L100 174" stroke="#16A34A" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 144 Q64 134 56 156 Q80 166 100 148 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3"/>
    <path d="M100 136 Q136 126 144 148 Q120 158 100 140 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3"/>
    <!-- Blütenblätter -->
    <g fill="#F472B6" stroke="#DB2777" stroke-width="3.5">
      <circle cx="100" cy="48" r="22"/>
      <circle cx="134" cy="68" r="22"/>
      <circle cx="128" cy="106" r="22"/>
      <circle cx="72" cy="106" r="22"/>
      <circle cx="66" cy="68" r="22"/>
    </g>
    <!-- Gelbe Blütenmitte -->
    <circle cx="100" cy="84" r="24" fill="#FACC15" stroke="#CA8A04" stroke-width="3.5"/>
    <circle cx="92" cy="81" r="3.8" fill="#78350F"/>
    <circle cx="108" cy="81" r="3.8" fill="#78350F"/>
    <path d="M92 91 Q100 98 108 91" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
  `, 'Blume'),

  TULPE: wrapSvg('#FEF9C3', `
    <!-- Stiel & lange Tulpenblätter -->
    <path d="M100 106 L100 176" stroke="#16A34A" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 170 Q60 154 54 114 Q76 130 98 160 Z" fill="#22C55E" stroke="#15803D" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M100 170 Q140 154 146 114 Q124 130 102 160 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Tulpenkelch (3 spitze Blätter) -->
    <path d="M100 32 Q122 64 116 110 L84 110 Q78 64 100 32 Z" fill="#FB7185" stroke="#BE123C" stroke-width="3.5"/>
    <path d="M62 46 Q58 108 100 112 Q86 80 62 46 Z" fill="#F43F5E" stroke="#BE123C" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M138 46 Q142 108 100 112 Q114 80 138 46 Z" fill="#F43F5E" stroke="#BE123C" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="94" cy="76" rx="6" ry="16" fill="#FDA4AF" opacity="0.55"/>
  `, 'Tulpe'),

  WOLKE: wrapSvg('#BAE6FD', `
    <!-- Kleine Sonne hinter der Wolke -->
    <circle cx="144" cy="64" r="24" fill="#FACC15" stroke="#F59E0B" stroke-width="3"/>
    <!-- Regen-Tröpfchen -->
    <g fill="#38BDF8">
      <path d="M68 144 Q74 156 68 162 Q62 156 68 144 Z"/>
      <path d="M100 150 Q106 162 100 168 Q94 162 100 150 Z"/>
      <path d="M132 144 Q138 156 132 162 Q126 156 132 144 Z"/>
    </g>
    <!-- Flauschige weiße Wolke -->
    <path d="M54 134 C34 134 26 116 34 100 C40 88 54 84 64 88 C68 62 94 50 118 60 C130 65 138 76 140 88 C156 86 170 98 168 114 C166 126 156 134 142 134 Z"
      fill="#FFFFFF" stroke="#60A5FA" stroke-width="4" stroke-linejoin="round"/>
    <!-- Süßes Gesicht -->
    <circle cx="86" cy="106" r="4.5" fill="#334155"/>
    <circle cx="114" cy="106" r="4.5" fill="#334155"/>
    <path d="M92 116 Q100 123 108 116" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
  `, 'Wolke'),

  APFEL: wrapSvg('#FEF2F2', `
    <ellipse cx="100" cy="170" rx="44" ry="10" fill="#FCA5A5" opacity="0.4"/>
    <!-- Stiel & Blatt -->
    <path d="M100 62 Q102 40 110 34" fill="none" stroke="#78350F" stroke-width="7" stroke-linecap="round"/>
    <path d="M104 50 Q134 32 144 50 Q124 66 104 50 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
    <!-- Apfelkörper -->
    <path d="M100 66 C76 50 42 68 46 112 C49 148 76 168 100 158 C124 168 151 148 154 112 C158 68 124 50 100 66 Z"
      fill="#EF4444" stroke="#B91C1C" stroke-width="4"/>
    <!-- Glanzlicht -->
    <ellipse cx="72" cy="94" rx="10" ry="20" transform="rotate(-18 72 94)" fill="#FFFFFF" opacity="0.45"/>
    <circle cx="67" cy="120" r="4.5" fill="#FFFFFF" opacity="0.45"/>
  `, 'Apfel'),

  EIS: wrapSvg('#FFF1F2', `
    <ellipse cx="100" cy="176" rx="34" ry="9" fill="#FDBA74" opacity="0.45"/>
    <!-- Waffelhörnchen -->
    <polygon points="70,104 130,104 100,174" fill="#F59E0B" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
    <line x1="82" y1="118" x2="112" y2="146" stroke="#B45309" stroke-width="2.5" opacity="0.6"/>
    <line x1="118" y1="118" x2="88" y2="146" stroke="#B45309" stroke-width="2.5" opacity="0.6"/>
    <!-- Untere Kugeln (Schoko & Vanille) -->
    <circle cx="82" cy="92" r="24" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
    <circle cx="118" cy="92" r="24" fill="#93C5FD" stroke="#2563EB" stroke-width="3"/>
    <!-- Obere Kugel (Erdbeere) -->
    <circle cx="100" cy="60" r="26" fill="#F472B6" stroke="#DB2777" stroke-width="3.5"/>
    <!-- Bunte Streusel -->
    <line x1="88" y1="54" x2="94" y2="50" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>
    <line x1="108" y1="52" x2="114" y2="58" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
    <line x1="96" y1="68" x2="104" y2="66" stroke="#4ADE80" stroke-width="4" stroke-linecap="round"/>
    <!-- Kirsche oben -->
    <circle cx="100" cy="30" r="9" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
    <path d="M104 22 Q112 14 118 20" fill="none" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/>
  `, 'Eis'),

  BALL: wrapSvg('#ECFDF5', `
    <ellipse cx="100" cy="168" rx="48" ry="11" fill="#6EE7B7" opacity="0.5"/>
    <!-- Strand- / Spielball -->
    <circle cx="100" cy="98" r="58" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
    <!-- Bunte Segmente -->
    <path d="M100 40 A58 58 0 0 1 154 78 Q128 96 100 98 Z" fill="#EF4444"/>
    <path d="M100 40 A58 58 0 0 0 46 78 Q72 96 100 98 Z" fill="#3B82F6"/>
    <path d="M154 78 A58 58 0 0 1 134 146 Q116 122 100 98 Z" fill="#FACC15"/>
    <path d="M46 78 A58 58 0 0 0 66 146 Q84 122 100 98 Z" fill="#22C55E"/>
    <path d="M66 146 A58 58 0 0 0 134 146 Q116 122 100 98 Q84 122 66 146 Z" fill="#FB923C"/>
    <!-- Mittelknopf & Rand -->
    <circle cx="100" cy="98" r="13" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
    <circle cx="100" cy="98" r="58" fill="none" stroke="#1E293B" stroke-width="4"/>
    <ellipse cx="76" cy="68" rx="14" ry="8" transform="rotate(-30 76 68)" fill="#FFFFFF" opacity="0.45"/>
  `, 'Ball'),

  HAUS: wrapSvg('#E0F2FE', `
    <!-- Wiese -->
    <rect x="18" y="158" width="164" height="24" rx="12" fill="#4ADE80"/>
    <!-- Schornstein -->
    <rect x="128" y="42" width="18" height="36" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="3"/>
    <!-- Hauswand -->
    <rect x="46" y="92" width="108" height="74" rx="6" fill="#FEF3C7" stroke="#B45309" stroke-width="3.5"/>
    <!-- Rotes Dach -->
    <polygon points="32,96 100,34 168,96" fill="#EF4444" stroke="#B91C1C" stroke-width="4" stroke-linejoin="round"/>
    <!-- Tür -->
    <rect x="86" y="122" width="28" height="44" rx="6" fill="#92400E" stroke="#78350F" stroke-width="3"/>
    <circle cx="107" cy="145" r="3.5" fill="#FACC15"/>
    <!-- Fenster -->
    <rect x="56" y="106" width="22" height="22" rx="4" fill="#7DD3FC" stroke="#0284C7" stroke-width="3"/>
    <line x1="67" y1="106" x2="67" y2="128" stroke="#0284C7" stroke-width="2.5"/>
    <line x1="56" y1="117" x2="78" y2="117" stroke="#0284C7" stroke-width="2.5"/>
    <rect x="122" y="106" width="22" height="22" rx="4" fill="#7DD3FC" stroke="#0284C7" stroke-width="3"/>
    <line x1="133" y1="106" x2="133" y2="128" stroke="#0284C7" stroke-width="2.5"/>
    <line x1="122" y1="117" x2="144" y2="117" stroke="#0284C7" stroke-width="2.5"/>
  `, 'Haus'),

  BOOT: wrapSvg('#E0F2FE', `
    <!-- Mast -->
    <line x1="98" y1="34" x2="98" y2="124" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
    <!-- Fähnchen -->
    <polygon points="98,34 124,42 98,50" fill="#EF4444"/>
    <!-- Segel -->
    <polygon points="94,44 94,116 44,116" fill="#FFFFFF" stroke="#0284C7" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="104,56 104,116 148,116" fill="#FACC15" stroke="#CA8A04" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Rumpf -->
    <polygon points="36,124 164,124 146,154 54,154" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5" stroke-linejoin="round"/>
    <line x1="46" y1="138" x2="154" y2="138" stroke="#FFFFFF" stroke-width="4"/>
    <!-- Wellen -->
    <path d="M22 154 Q46 142 70 154 T118 154 T178 154 L178 178 Q178 184 170 184 L30 184 Q22 184 22 178 Z" fill="#38BDF8"/>
  `, 'Boot'),

  SCHIFF: wrapSvg('#E0F2FE', `
    <!-- Rauchwölkchen -->
    <circle cx="88" cy="34" r="10" fill="#FFFFFF" opacity="0.85"/>
    <circle cx="106" cy="28" r="12" fill="#FFFFFF" opacity="0.8"/>
    <!-- Schornsteine -->
    <rect x="74" y="48" width="18" height="32" rx="4" fill="#EF4444" stroke="#B91C1C" stroke-width="3"/>
    <rect x="74" y="54" width="18" height="7" fill="#1E293B"/>
    <rect x="104" y="52" width="18" height="28" rx="4" fill="#EF4444" stroke="#B91C1C" stroke-width="3"/>
    <rect x="104" y="58" width="18" height="7" fill="#1E293B"/>
    <!-- Brücke / Kabine -->
    <rect x="56" y="76" width="88" height="36" rx="8" fill="#FFFFFF" stroke="#475569" stroke-width="3.5"/>
    <circle cx="76" cy="94" r="7" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.5"/>
    <circle cx="100" cy="94" r="7" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.5"/>
    <circle cx="124" cy="94" r="7" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.5"/>
    <!-- Großer Schiffsrumpf -->
    <polygon points="26,112 174,112 156,154 44,154" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="3.5" stroke-linejoin="round"/>
    <line x1="36" y1="128" x2="164" y2="128" stroke="#FACC15" stroke-width="5"/>
    <!-- Wellen -->
    <path d="M18 152 Q46 140 74 152 T130 152 T182 152 L182 180 Q182 186 174 186 L26 186 Q18 186 18 180 Z" fill="#38BDF8"/>
  `, 'Schiff'),

  AUTO: wrapSvg('#F0FDF4', `
    <!-- Straße -->
    <rect x="20" y="152" width="160" height="16" rx="8" fill="#94A3B8" opacity="0.5"/>
    <!-- Dach / Kabine -->
    <path d="M58 96 L74 60 Q80 54 90 54 L120 54 Q130 54 136 60 L150 96 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Fenster -->
    <polygon points="78,64 100,64 100,92 66,92" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
    <polygon points="108,64 128,64 140,92 108,92" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
    <!-- Karosserie -->
    <rect x="28" y="92" width="144" height="46" rx="16" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5"/>
    <!-- Scheinwerfer & Rücklicht -->
    <rect x="160" y="104" width="12" height="14" rx="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
    <rect x="28" y="106" width="10" height="12" rx="3" fill="#FCA5A5"/>
    <!-- Räder -->
    <circle cx="64" cy="140" r="20" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <circle cx="64" cy="140" r="9" fill="#CBD5E1"/>
    <circle cx="136" cy="140" r="20" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <circle cx="136" cy="140" r="9" fill="#CBD5E1"/>
  `, 'Auto'),

  BUS: wrapSvg('#FFFBEB', `
    <rect x="18" y="154" width="164" height="14" rx="7" fill="#94A3B8" opacity="0.45"/>
    <!-- Bus-Körper -->
    <rect x="26" y="58" width="148" height="84" rx="16" fill="#FACC15" stroke="#CA8A04" stroke-width="4"/>
    <!-- Streifen -->
    <rect x="28" y="108" width="144" height="10" fill="#EF4444"/>
    <!-- Fensterreihe -->
    <rect x="38" y="70" width="26" height="30" rx="5" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
    <rect x="72" y="70" width="26" height="30" rx="5" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
    <rect x="106" y="70" width="26" height="30" rx="5" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
    <rect x="140" y="70" width="24" height="36" rx="5" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.5"/>
    <!-- Scheinwerfer -->
    <circle cx="166" cy="126" r="6" fill="#FEF9C3" stroke="#CA8A04" stroke-width="2"/>
    <!-- Räder -->
    <circle cx="62" cy="144" r="18" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <circle cx="62" cy="144" r="8" fill="#E2E8F0"/>
    <circle cx="138" cy="144" r="18" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <circle cx="138" cy="144" r="8" fill="#E2E8F0"/>
  `, 'Bus'),

  ZUG: wrapSvg('#EFF6FF', `
    <!-- Schiene -->
    <rect x="18" y="156" width="164" height="10" rx="5" fill="#64748B"/>
    <!-- Dampfwolken -->
    <circle cx="144" cy="40" r="10" fill="#FFFFFF"/>
    <circle cx="126" cy="34" r="12" fill="#FFFFFF"/>
    <circle cx="108" cy="42" r="8" fill="#FFFFFF"/>
    <!-- Schornstein -->
    <rect x="134" y="54" width="18" height="34" rx="4" fill="#1E293B"/>
    <rect x="130" y="50" width="26" height="9" rx="4" fill="#EF4444"/>
    <!-- Führerhaus -->
    <rect x="34" y="56" width="54" height="84" rx="8" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.5"/>
    <rect x="28" y="48" width="66" height="12" rx="5" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
    <rect x="44" y="68" width="34" height="28" rx="5" fill="#BAE6FD" stroke="#1D4ED8" stroke-width="2.5"/>
    <!-- Kessel -->
    <rect x="86" y="84" width="76" height="56" rx="10" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <!-- Kuhfänger -->
    <polygon points="162,116 180,140 162,140" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- Räder -->
    <circle cx="62" cy="144" r="18" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
    <circle cx="62" cy="144" r="7" fill="#FACC15"/>
    <circle cx="106" cy="146" r="14" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
    <circle cx="106" cy="146" r="5" fill="#FACC15"/>
    <circle cx="142" cy="146" r="14" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
    <circle cx="142" cy="146" r="5" fill="#FACC15"/>
  `, 'Zug'),

  BUCH: wrapSvg('#FFF7ED', `
    <ellipse cx="100" cy="168" rx="58" ry="11" fill="#FDBA74" opacity="0.4"/>
    <!-- Buchdeckel -->
    <rect x="28" y="54" width="144" height="102" rx="12" fill="#3B82F6" stroke="#1D4ED8" stroke-width="4"/>
    <!-- Linke Seite -->
    <path d="M38 48 Q72 42 100 58 L100 148 Q72 134 38 142 Z" fill="#FFFDF7" stroke="#CBD5E1" stroke-width="3"/>
    <!-- Rechte Seite -->
    <path d="M162 48 Q128 42 100 58 L100 148 Q128 134 162 142 Z" fill="#FFFDF7" stroke="#CBD5E1" stroke-width="3"/>
    <!-- Textzeilen & Sternbildchen -->
    <g stroke="#94A3B8" stroke-width="4" stroke-linecap="round">
      <line x1="50" y1="74" x2="86" y2="76"/>
      <line x1="50" y1="90" x2="86" y2="92"/>
      <line x1="50" y1="106" x2="80" y2="108"/>
      <line x1="114" y1="106" x2="150" y2="104"/>
      <line x1="114" y1="122" x2="144" y2="120"/>
    </g>
    <polygon points="132,64 136,74 147,75 139,82 141,92 132,87 123,92 125,82 117,75 128,74" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    <!-- Lesezeichen -->
    <polygon points="96,144 108,144 108,174 102,166 96,174" fill="#EF4444"/>
  `, 'Buch'),

  BROT: wrapSvg('#FEF3C7', `
    <ellipse cx="100" cy="158" rx="64" ry="13" fill="#D97706" opacity="0.25"/>
    <!-- Brotlaib -->
    <path d="M32 136 C28 84 62 54 100 54 C138 54 172 84 168 136 C167 148 156 154 142 154 L58 154 C44 154 33 148 32 136 Z"
      fill="#D97706" stroke="#92400E" stroke-width="4"/>
    <!-- Knusprige Einschnitte -->
    <path d="M62 74 Q74 90 66 106" fill="none" stroke="#FDE68A" stroke-width="7" stroke-linecap="round"/>
    <path d="M98 68 Q110 86 102 104" fill="none" stroke="#FDE68A" stroke-width="7" stroke-linecap="round"/>
    <path d="M132 76 Q142 92 134 108" fill="none" stroke="#FDE68A" stroke-width="7" stroke-linecap="round"/>
    <!-- Scheibe vorne -->
    <path d="M114 144 C112 112 130 98 150 98 C168 98 180 112 178 144 C177 152 170 156 160 156 L130 156 C120 156 115 152 114 144 Z"
      fill="#FEF3C7" stroke="#B45309" stroke-width="4"/>
  `, 'Brot'),

  HERZ: wrapSvg('#FFF1F2', `
    <!-- Funken -->
    <circle cx="44" cy="54" r="6" fill="#F472B6" opacity="0.6"/>
    <circle cx="158" cy="58" r="5" fill="#FBBF24" opacity="0.7"/>
    <circle cx="152" cy="148" r="5" fill="#FB7185" opacity="0.5"/>
    <!-- Großes rotes Herz -->
    <path d="M100 164 C100 164 34 122 34 78 C34 50 56 36 78 40 C90 42 97 50 100 58 C103 50 110 42 122 40 C144 36 166 50 166 78 C166 122 100 164 100 164 Z"
      fill="#F43F5E" stroke="#BE123C" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Glanz -->
    <ellipse cx="68" cy="70" rx="14" ry="8" transform="rotate(-35 68 70)" fill="#FFFFFF" opacity="0.45"/>
  `, 'Herz'),

  KRONE: wrapSvg('#FEFCE8', `
    <ellipse cx="100" cy="162" rx="58" ry="11" fill="#F59E0B" opacity="0.24"/>
    <!-- Krone -->
    <polygon points="34,142 26,64 68,96 100,44 132,96 174,64 166,142"
      fill="#FACC15" stroke="#B45309" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Kronenband -->
    <rect x="34" y="130" width="132" height="22" rx="8" fill="#EAB308" stroke="#B45309" stroke-width="4"/>
    <!-- Perlen oben -->
    <circle cx="26" cy="58" r="9" fill="#FDE047" stroke="#B45309" stroke-width="3"/>
    <circle cx="100" cy="38" r="11" fill="#FDE047" stroke="#B45309" stroke-width="3"/>
    <circle cx="174" cy="58" r="9" fill="#FDE047" stroke="#B45309" stroke-width="3"/>
    <!-- Edelsteine -->
    <polygon points="100,100 110,112 100,124 90,112" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>
    <circle cx="62" cy="141" r="6" fill="#3B82F6"/>
    <circle cx="100" cy="141" r="6" fill="#22C55E"/>
    <circle cx="138" cy="141" r="6" fill="#3B82F6"/>
  `, 'Krone'),

  RAKETE: wrapSvg('#1E1B4B', `
    <!-- Sterne -->
    <circle cx="42" cy="46" r="4" fill="#FDE047"/>
    <circle cx="158" cy="44" r="5" fill="#FDE047"/>
    <circle cx="156" cy="138" r="3.5" fill="#93C5FD"/>
    <circle cx="44" cy="144" r="4" fill="#F9A8D4"/>
    <!-- Flamme -->
    <path d="M84 144 Q100 184 116 144 Z" fill="#F97316"/>
    <path d="M90 144 Q100 170 110 144 Z" fill="#FDE047"/>
    <!-- Flügel -->
    <path d="M72 110 L44 142 L74 138 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3" stroke-linejoin="round"/>
    <path d="M128 110 L156 142 L126 138 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3" stroke-linejoin="round"/>
    <!-- Raketenkörper -->
    <path d="M100 26 C128 52 134 94 126 144 L74 144 C66 94 72 52 100 26 Z" fill="#F8FAFC" stroke="#475569" stroke-width="3.5"/>
    <!-- Rote Spitze -->
    <path d="M100 26 C114 40 121 54 124 64 L76 64 C79 54 86 40 100 26 Z" fill="#EF4444"/>
    <!-- Bullauge -->
    <circle cx="100" cy="94" r="18" fill="#38BDF8" stroke="#1D4ED8" stroke-width="4.5"/>
    <circle cx="94" cy="88" r="5" fill="#FFFFFF" opacity="0.7"/>
  `, 'Rakete'),

  DRACHE: wrapSvg('#ECFDF5', `
    <ellipse cx="100" cy="170" rx="54" ry="10" fill="#86EFAC" opacity="0.5"/>
    <!-- Feuerflämmchen -->
    <path d="M24 88 Q36 74 48 88 Q36 100 24 88 Z" fill="#F97316"/>
    <path d="M32 88 Q40 80 46 88 Q40 94 32 88 Z" fill="#FDE047"/>
    <!-- Flügel -->
    <path d="M114 96 Q158 58 172 94 Q154 102 146 116 Q132 108 118 114 Z" fill="#FB923C" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Schwanz -->
    <path d="M132 146 Q168 148 170 124" fill="none" stroke="#16A34A" stroke-width="11" stroke-linecap="round"/>
    <!-- Rückenzacken -->
    <polygon points="104,54 118,52 114,68" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    <polygon points="116,74 130,74 124,88" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    <!-- Körper -->
    <ellipse cx="106" cy="134" rx="38" ry="30" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <ellipse cx="96" cy="138" rx="20" ry="22" fill="#FEF08A"/>
    <!-- Beine -->
    <rect x="78" y="152" width="18" height="16" rx="7" fill="#16A34A" stroke="#14532D" stroke-width="3"/>
    <rect x="114" y="152" width="18" height="16" rx="7" fill="#16A34A" stroke="#14532D" stroke-width="3"/>
    <!-- Kopf -->
    <path d="M48 86 Q50 56 86 58 Q116 60 114 92 Q112 114 80 112 Q50 110 48 86 Z" fill="#22C55E" stroke="#15803D" stroke-width="3.5"/>
    <!-- Hörnchen -->
    <polygon points="88,60 94,42 102,60" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/>
    <!-- Auge & Nasenloch -->
    <circle cx="76" cy="80" r="6" fill="#FFFFFF"/>
    <circle cx="74" cy="80" r="3.5" fill="#1E293B"/>
    <circle cx="58" cy="84" r="3" fill="#14532D"/>
  `, 'Drache'),

  'KÄSE': wrapSvg('#FFFBEB', `
    <ellipse cx="100" cy="160" rx="64" ry="12" fill="#F59E0B" opacity="0.25"/>
    <!-- Oberseite -->
    <polygon points="32,102 126,52 170,96 32,102" fill="#FDE047" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
    <!-- Vorderseite -->
    <polygon points="32,102 170,96 170,152 32,152" fill="#FACC15" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
    <!-- Käselöcher -->
    <circle cx="64" cy="128" r="13" fill="#EAB308" stroke="#CA8A04" stroke-width="2.5"/>
    <circle cx="108" cy="118" r="10" fill="#EAB308" stroke="#CA8A04" stroke-width="2.5"/>
    <circle cx="144" cy="134" r="11" fill="#EAB308" stroke="#CA8A04" stroke-width="2.5"/>
    <circle cx="94" cy="142" r="6" fill="#EAB308"/>
    <ellipse cx="116" cy="78" rx="9" ry="5" fill="#F59E0B" opacity="0.6"/>
  `, 'Käse'),

  UHR: wrapSvg('#EFF6FF', `
    <!-- Wecker-Füßchen & Glocken -->
    <line x1="64" y1="152" x2="52" y2="170" stroke="#1E293B" stroke-width="8" stroke-linecap="round"/>
    <line x1="136" y1="152" x2="148" y2="170" stroke="#1E293B" stroke-width="8" stroke-linecap="round"/>
    <circle cx="56" cy="52" r="20" fill="#FACC15" stroke="#CA8A04" stroke-width="4"/>
    <circle cx="144" cy="52" r="20" fill="#FACC15" stroke="#CA8A04" stroke-width="4"/>
    <!-- Gehäuse -->
    <circle cx="100" cy="106" r="58" fill="#EF4444" stroke="#B91C1C" stroke-width="4.5"/>
    <!-- Zifferblatt -->
    <circle cx="100" cy="106" r="46" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <!-- Stundenpunkte -->
    <circle cx="100" cy="68" r="4" fill="#334155"/>
    <circle cx="138" cy="106" r="4" fill="#334155"/>
    <circle cx="100" cy="144" r="4" fill="#334155"/>
    <circle cx="62" cy="106" r="4" fill="#334155"/>
    <!-- Zeiger (10 vor 2 / 3 Uhr klar erkennbar) -->
    <line x1="100" y1="106" x2="100" y2="76" stroke="#1E293B" stroke-width="6" stroke-linecap="round"/>
    <line x1="100" y1="106" x2="126" y2="106" stroke="#EF4444" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="100" cy="106" r="6" fill="#1E293B"/>
  `, 'Uhr'),

  VOGEL: wrapSvg('#E0F2FE', `
    <!-- Ast -->
    <path d="M26 154 Q100 144 174 156" fill="none" stroke="#92400E" stroke-width="9" stroke-linecap="round"/>
    <!-- Füßchen -->
    <line x1="88" y1="138" x2="86" y2="152" stroke="#F97316" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="108" y1="138" x2="110" y2="152" stroke="#F97316" stroke-width="4.5" stroke-linecap="round"/>
    <!-- Schwanzfedern -->
    <polygon points="130,118 172,102 164,134" fill="#0284C7" stroke="#0369A1" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Körper -->
    <ellipse cx="100" cy="112" rx="42" ry="32" fill="#38BDF8" stroke="#0284C7" stroke-width="3.5"/>
    <!-- Flügel -->
    <path d="M84 102 Q122 96 132 120 Q106 132 82 118 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="3"/>
    <!-- Kopf -->
    <circle cx="72" cy="78" r="28" fill="#38BDF8" stroke="#0284C7" stroke-width="3.5"/>
    <!-- Schnabel -->
    <polygon points="46,74 28,82 48,88" fill="#FACC15" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/>
    <!-- Auge & Bäckchen -->
    <circle cx="64" cy="74" r="5.5" fill="#1E293B"/>
    <circle cx="62" cy="72" r="2" fill="#FFFFFF"/>
    <circle cx="74" cy="84" r="5" fill="#FB7185" opacity="0.5"/>
    <!-- Federchen -->
    <path d="M72 48 Q78 36 86 46" fill="none" stroke="#0284C7" stroke-width="3.5" stroke-linecap="round"/>
  `, 'Vogel'),

  PFERD: wrapSvg('#ECFDF5', `
    <ellipse cx="100" cy="170" rx="58" ry="10" fill="#86EFAC" opacity="0.55"/>
    <!-- Schweif -->
    <path d="M148 112 Q174 118 168 150" fill="none" stroke="#451A03" stroke-width="11" stroke-linecap="round"/>
    <!-- Beine -->
    <rect x="66" y="130" width="14" height="38" rx="6" fill="#A16207" stroke="#713F12" stroke-width="3"/>
    <rect x="86" y="130" width="14" height="38" rx="6" fill="#B45309" stroke="#713F12" stroke-width="3"/>
    <rect x="122" y="130" width="14" height="38" rx="6" fill="#A16207" stroke="#713F12" stroke-width="3"/>
    <rect x="138" y="130" width="14" height="38" rx="6" fill="#B45309" stroke="#713F12" stroke-width="3"/>
    <!-- Körper -->
    <ellipse cx="108" cy="118" rx="46" ry="26" fill="#B45309" stroke="#713F12" stroke-width="3.5"/>
    <!-- Mähne -->
    <path d="M76 58 Q90 74 84 96" fill="none" stroke="#451A03" stroke-width="12" stroke-linecap="round"/>
    <!-- Hals & Kopf -->
    <path d="M64 112 L60 66 Q60 52 74 52 L82 64 L82 108 Z" fill="#B45309" stroke="#713F12" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Ohren -->
    <polygon points="64,54 62,36 74,50" fill="#B45309" stroke="#713F12" stroke-width="3"/>
    <!-- Pferdekopf nach links -->
    <path d="M30 78 Q34 56 68 54 Q86 58 84 82 Q70 90 42 92 Q28 92 30 78 Z" fill="#C2641A" stroke="#713F12" stroke-width="3.5"/>
    <!-- Schnauze & Auge -->
    <ellipse cx="38" cy="82" rx="10" ry="9" fill="#FDE68A"/>
    <circle cx="36" cy="80" r="2.5" fill="#451A03"/>
    <circle cx="62" cy="68" r="5" fill="#1E293B"/>
    <circle cx="60" cy="66" r="1.8" fill="#FFFFFF"/>
  `, 'Pferd'),

  GARTEN: wrapSvg('#E0F2FE', `
    <!-- Sonne -->
    <circle cx="154" cy="46" r="18" fill="#FACC15"/>
    <!-- Wiese -->
    <rect x="14" y="128" width="172" height="58" rx="22" fill="#4ADE80"/>
    <!-- Gartenzaun -->
    <g fill="#FEF3C7" stroke="#B45309" stroke-width="2.5">
      <rect x="28" y="96" width="16" height="50" rx="4"/>
      <rect x="54" y="96" width="16" height="50" rx="4"/>
      <rect x="80" y="96" width="16" height="50" rx="4"/>
      <rect x="106" y="96" width="16" height="50" rx="4"/>
      <rect x="132" y="96" width="16" height="50" rx="4"/>
      <rect x="158" y="96" width="16" height="50" rx="4"/>
      <rect x="24" y="114" width="154" height="10" rx="3"/>
    </g>
    <!-- Bunte Gartenblumen & Baum -->
    <circle cx="52" cy="148" r="10" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
    <circle cx="52" cy="148" r="4" fill="#FACC15"/>
    <circle cx="100" cy="156" r="11" fill="#FB923C" stroke="#EA580C" stroke-width="2.5"/>
    <circle cx="100" cy="156" r="4.5" fill="#FEF08A"/>
    <circle cx="148" cy="148" r="10" fill="#A78BFA" stroke="#7C3AED" stroke-width="2.5"/>
    <circle cx="148" cy="148" r="4" fill="#FACC15"/>
    <!-- Kleiner Busch links -->
    <circle cx="52" cy="76" r="24" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
    <circle cx="74" cy="82" r="18" fill="#4ADE80" stroke="#15803D" stroke-width="3"/>
  `, 'Garten'),

  KOFFER: wrapSvg('#FFF7ED', `
    <ellipse cx="100" cy="166" rx="64" ry="10" fill="#FDBA74" opacity="0.45"/>
    <!-- Griff -->
    <path d="M76 68 L76 50 Q76 42 86 42 L114 42 Q124 42 124 50 L124 68" fill="none" stroke="#78350F" stroke-width="9" stroke-linecap="round"/>
    <!-- Koffer-Körper -->
    <rect x="32" y="66" width="136" height="92" rx="16" fill="#EA580C" stroke="#9A3412" stroke-width="4"/>
    <!-- Gurte -->
    <rect x="58" y="66" width="14" height="92" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
    <rect x="128" y="66" width="14" height="92" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
    <!-- Metallschnallen -->
    <rect x="56" y="106" width="18" height="14" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>
    <rect x="126" y="106" width="18" height="14" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>
    <!-- Reise-Aufkleber -->
    <circle cx="100" cy="96" r="13" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2.5"/>
    <polygon points="100,87 103,94 110,95 105,100 106,107 100,103 94,107 95,100 90,95 97,94" fill="#FDE047"/>
    <rect x="86" y="122" width="28" height="16" rx="4" fill="#4ADE80" stroke="#FFFFFF" stroke-width="2.5"/>
  `, 'Koffer')
};

export function getPictureSvg(key) {
  return PICTURES[key] || '';
}
