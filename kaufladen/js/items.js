// Liebevolle Inline-SVG Kaufladen-Artikel sowie Euro-Münzen & -Scheine (100 % offline)

export const SHOP_ITEMS = [
  // Obst & Snacks (Stufe 1, 3, 6)
  {
    id: 'brezel',
    name: 'Brezel',
    categories: ['obst', 'baeckerei', 'kombi', 'rueckgeld'],
    defaultPrice: 100,
    minPrice: 100,
    maxPrice: 300,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M22,64 C10,50 14,22 36,22 C48,22 50,36 48,48 C46,36 48,22 60,22 C82,22 86,50 74,64 C64,76 48,74 48,74 C48,74 32,76 22,64 Z"
            fill="none" stroke="#B45309" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22,64 C10,50 14,22 36,22 C48,22 50,36 48,48 C46,36 48,22 60,22 C82,22 86,50 74,64 C64,76 48,74 48,74 C48,74 32,76 22,64 Z"
            fill="none" stroke="#D97706" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M28,50 L68,50" stroke="#B45309" stroke-width="9" stroke-linecap="round"/>
      <path d="M28,50 L68,50" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
      <g fill="#FEF3C7">
        <circle cx="30" cy="28" r="2.6"/><circle cx="66" cy="28" r="2.6"/>
        <circle cx="20" cy="48" r="2.5"/><circle cx="76" cy="48" r="2.5"/>
        <circle cx="48" cy="70" r="2.6"/>
      </g>
    </svg>`
  },
  {
    id: 'apfel',
    name: 'Apfel',
    categories: ['obst', 'kombi', 'rueckgeld'],
    defaultPrice: 200,
    minPrice: 100,
    maxPrice: 400,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M48,26 C67,22 79,38 75,60 C71,78 58,84 48,79 C38,84 25,78 21,60 C17,38 29,22 48,26 Z"
            fill="#EF4444" stroke="#B91C1C" stroke-width="4"/>
      <path d="M48,27 Q52,14 60,12" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
      <path d="M51,21 Q66,10 73,21 Q62,28 51,21 Z" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/>
      <ellipse cx="35" cy="44" rx="5.5" ry="11" fill="#FFFFFF" opacity="0.32" transform="rotate(-16 35 44)"/>
    </svg>`
  },
  {
    id: 'banane',
    name: 'Banane',
    categories: ['obst', 'kombi'],
    defaultPrice: 200,
    minPrice: 100,
    maxPrice: 300,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M20,64 C32,80 68,78 78,42 C82,28 74,20 70,18 C69,36 52,58 24,56 C18,56 16,60 20,64 Z"
            fill="#FACC15" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
      <path d="M70,18 L74,12" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
      <path d="M30,63 Q56,64 70,38" fill="none" stroke="#FEF9C3" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'eis',
    name: 'Eis',
    categories: ['obst', 'baeckerei', 'kombi', 'rueckgeld'],
    defaultPrice: 300,
    minPrice: 200,
    maxPrice: 500,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <polygon points="32,48 64,48 48,86" fill="#F59E0B" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
      <line x1="38" y1="56" x2="56" y2="66" stroke="#B45309" stroke-width="2.2" opacity="0.5"/>
      <line x1="58" y1="56" x2="42" y2="68" stroke="#B45309" stroke-width="2.2" opacity="0.5"/>
      <circle cx="38" cy="40" r="14" fill="#F472B6" stroke="#DB2777" stroke-width="3"/>
      <circle cx="58" cy="40" r="14" fill="#FEF08A" stroke="#CA8A04" stroke-width="3"/>
      <circle cx="48" cy="26" r="15" fill="#60A5FA" stroke="#2563EB" stroke-width="3"/>
      <circle cx="48" cy="12" r="5" fill="#EF4444"/>
    </svg>`
  },
  {
    id: 'erdbeeren',
    name: 'Beeren',
    categories: ['obst', 'kombi'],
    defaultPrice: 400,
    minPrice: 200,
    maxPrice: 500,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M48,24 C68,24 76,44 70,64 C65,79 55,84 48,84 C41,84 31,79 26,64 C20,44 28,24 48,24 Z"
            fill="#EF4444" stroke="#B91C1C" stroke-width="4"/>
      <path d="M31,26 Q48,10 65,26 Q54,34 48,29 Q42,34 31,26 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
      <g fill="#FEF08A">
        <circle cx="38" cy="44" r="2.8"/><circle cx="58" cy="44" r="2.8"/>
        <circle cx="48" cy="56" r="2.8"/><circle cx="39" cy="68" r="2.8"/><circle cx="57" cy="68" r="2.8"/>
      </g>
    </svg>`
  },
  {
    id: 'melone',
    name: 'Melone',
    categories: ['obst', 'kombi', 'rueckgeld'],
    defaultPrice: 500,
    minPrice: 300,
    maxPrice: 500,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M14,56 A36,36 0 0,0 82,56 Z" fill="#16A34A" stroke="#15803D" stroke-width="4" stroke-linejoin="round"/>
      <path d="M21,56 A29,29 0 0,0 75,56 Z" fill="#DCFCE7"/>
      <path d="M25,56 A25,25 0 0,0 71,56 Z" fill="#FB7185"/>
      <g fill="#1E293B">
        <ellipse cx="38" cy="63" rx="2" ry="3.5"/><ellipse cx="48" cy="67" rx="2" ry="3.5"/><ellipse cx="58" cy="63" rx="2" ry="3.5"/>
      </g>
    </svg>`
  },
  // Bäckerei (Stufe 2, 3, 6)
  {
    id: 'croissant',
    name: 'Hörnchen',
    categories: ['baeckerei', 'kombi', 'rueckgeld'],
    defaultPrice: 300,
    minPrice: 300,
    maxPrice: 500,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M16,60 C20,30 40,22 48,22 C56,22 76,30 80,60 C72,68 62,64 56,56 C52,60 44,60 40,56 C34,64 24,68 16,60 Z"
            fill="#F59E0B" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
      <path d="M36,27 Q32,44 37,56" fill="none" stroke="#B45309" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M60,27 Q64,44 59,56" fill="none" stroke="#B45309" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'muffin',
    name: 'Muffin',
    categories: ['baeckerei', 'kombi', 'rueckgeld'],
    defaultPrice: 400,
    minPrice: 300,
    maxPrice: 600,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <polygon points="24,48 72,48 65,82 31,82" fill="#38BDF8" stroke="#0284C7" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18,50 C18,28 32,20 48,20 C64,20 78,28 78,50 Z" fill="#F472B6" stroke="#DB2777" stroke-width="3.5"/>
      <circle cx="48" cy="18" r="6" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
      <g fill="#FEF08A">
        <circle cx="34" cy="36" r="2.8"/><circle cx="48" cy="32" r="2.8"/><circle cx="62" cy="37" r="2.8"/>
      </g>
    </svg>`
  },
  {
    id: 'brot',
    name: 'Brot',
    categories: ['baeckerei', 'kombi', 'rueckgeld'],
    defaultPrice: 500,
    minPrice: 400,
    maxPrice: 700,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M14,62 C14,34 30,24 48,24 C66,24 82,34 82,62 C82,72 74,76 66,76 L30,76 C22,76 14,72 14,62 Z"
            fill="#D97706" stroke="#92400E" stroke-width="4"/>
      <path d="M32,36 L42,50 M48,32 L58,48 M64,38 L71,50" stroke="#FEF3C7" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'kuchen',
    name: 'Torte',
    categories: ['baeckerei', 'rueckgeld'],
    defaultPrice: 800,
    minPrice: 600,
    maxPrice: 1000,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <rect x="18" y="42" width="60" height="36" rx="10" fill="#FDE68A" stroke="#D97706" stroke-width="4"/>
      <path d="M18,52 Q28,62 38,52 Q48,62 58,52 Q68,62 78,52 L78,42 L18,42 Z" fill="#FB7185"/>
      <rect x="45" y="22" width="6" height="20" rx="2" fill="#38BDF8"/>
      <path d="M48,10 Q54,17 48,22 Q42,17 48,10 Z" fill="#FACC15" stroke="#EA580C" stroke-width="2"/>
    </svg>`
  },
  // Spielzeug (Stufe 3, 4, 6)
  {
    id: 'ball',
    name: 'Ball',
    categories: ['kombi', 'spielzeug', 'rueckgeld'],
    defaultPrice: 400,
    minPrice: 400,
    maxPrice: 800,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="32" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
      <polygon points="48,32 61,42 56,57 40,57 35,42" fill="#1E293B"/>
      <path d="M48,32 L48,16 M61,42 L77,38 M56,57 L68,72 M40,57 L28,72 M35,42 L19,38" stroke="#1E293B" stroke-width="3.5"/>
    </svg>`
  },
  {
    id: 'teddy',
    name: 'Teddy',
    categories: ['kombi', 'spielzeug', 'rueckgeld'],
    defaultPrice: 500,
    minPrice: 500,
    maxPrice: 1200,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="28" cy="28" r="12" fill="#B45309" stroke="#78350F" stroke-width="3.5"/>
      <circle cx="68" cy="28" r="12" fill="#B45309" stroke="#78350F" stroke-width="3.5"/>
      <circle cx="28" cy="28" r="6" fill="#FDE68A"/>
      <circle cx="68" cy="28" r="6" fill="#FDE68A"/>
      <circle cx="48" cy="52" r="28" fill="#D97706" stroke="#78350F" stroke-width="4"/>
      <ellipse cx="48" cy="60" rx="14" ry="11" fill="#FEF3C7"/>
      <circle cx="38" cy="46" r="3.5" fill="#1E293B"/>
      <circle cx="58" cy="46" r="3.5" fill="#1E293B"/>
      <ellipse cx="48" cy="56" rx="5" ry="3.6" fill="#78350F"/>
      <path d="M43,63 Q48,68 53,63" fill="none" stroke="#78350F" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'buch',
    name: 'Buch',
    categories: ['kombi', 'spielzeug', 'rueckgeld'],
    defaultPrice: 600,
    minPrice: 500,
    maxPrice: 1100,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <rect x="20" y="16" width="56" height="64" rx="10" fill="#6366F1" stroke="#3730A3" stroke-width="4"/>
      <rect x="26" y="20" width="8" height="56" fill="#4338CA"/>
      <polygon points="53,34 56,42 65,43 58,49 60,57 53,53 46,57 48,49 41,43 50,42" fill="#FACC15"/>
    </svg>`
  },
  {
    id: 'farben',
    name: 'Farben',
    categories: ['spielzeug', 'rueckgeld'],
    defaultPrice: 700,
    minPrice: 600,
    maxPrice: 1200,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M48,18 C70,18 82,32 82,50 C82,66 68,78 52,78 C46,78 44,72 47,68 C50,64 46,58 40,58 C24,58 14,48 14,38 C14,26 28,18 48,18 Z"
            fill="#FEF3C7" stroke="#B45309" stroke-width="4"/>
      <circle cx="32" cy="36" r="7" fill="#EF4444"/>
      <circle cx="48" cy="30" r="7" fill="#FACC15"/>
      <circle cx="64" cy="38" r="7" fill="#3B82F6"/>
      <circle cx="64" cy="56" r="7" fill="#22C55E"/>
    </svg>`
  },
  {
    id: 'zug',
    name: 'Zug',
    categories: ['spielzeug', 'rueckgeld'],
    defaultPrice: 800,
    minPrice: 700,
    maxPrice: 1500,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <rect x="18" y="38" width="58" height="28" rx="8" fill="#EF4444" stroke="#991B1B" stroke-width="3.5"/>
      <rect x="46" y="22" width="26" height="24" rx="6" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.5"/>
      <rect x="52" y="27" width="14" height="11" rx="3" fill="#BAE6FD"/>
      <rect x="24" y="24" width="10" height="16" rx="3" fill="#1E293B"/>
      <circle cx="32" cy="70" r="9" fill="#FACC15" stroke="#92400E" stroke-width="3.5"/>
      <circle cx="62" cy="70" r="9" fill="#FACC15" stroke="#92400E" stroke-width="3.5"/>
    </svg>`
  },
  {
    id: 'drachen',
    name: 'Drachen',
    categories: ['spielzeug'],
    defaultPrice: 900,
    minPrice: 800,
    maxPrice: 1400,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <polygon points="48,12 76,42 48,72 20,42" fill="#A855F7" stroke="#6B21A8" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="48,12 76,42 48,42" fill="#FACC15"/>
      <polygon points="48,42 20,42 48,72" fill="#38BDF8"/>
      <path d="M48,72 Q58,80 46,88" fill="none" stroke="#6B21A8" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'dino',
    name: 'Dino',
    categories: ['spielzeug'],
    defaultPrice: 1000,
    minPrice: 800,
    maxPrice: 1600,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M22,74 L22,52 C22,38 36,34 46,34 L46,24 C46,16 56,14 66,16 C76,18 80,26 76,34 C72,40 62,40 58,42 L58,74 L46,74 L46,60 L34,60 L34,74 Z"
            fill="#22C55E" stroke="#15803D" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="66" cy="24" r="3" fill="#1E293B"/>
      <polygon points="34,34 40,26 44,34" fill="#FACC15"/>
      <polygon points="24,42 28,34 33,39" fill="#FACC15"/>
    </svg>`
  },
  // Süßigkeiten / Cent-Stand (Stufe 5)
  {
    id: 'beere-ct',
    name: 'Beere',
    categories: ['cent'],
    defaultPrice: 20,
    minPrice: 20,
    maxPrice: 30,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="54" r="24" fill="#EC4899" stroke="#BE185D" stroke-width="4"/>
      <path d="M36,32 Q48,18 60,32 Q52,38 48,34 Q44,38 36,32 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
      <circle cx="40" cy="48" r="4" fill="#FFFFFF" opacity="0.38"/>
    </svg>`
  },
  {
    id: 'bonbon',
    name: 'Bonbon',
    categories: ['cent'],
    defaultPrice: 20,
    minPrice: 20,
    maxPrice: 50,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <polygon points="14,34 30,48 14,62" fill="#F472B6" stroke="#DB2777" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="82,34 66,48 82,62" fill="#F472B6" stroke="#DB2777" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="48" cy="48" rx="22" ry="18" fill="#38BDF8" stroke="#0284C7" stroke-width="4"/>
      <path d="M36,36 Q48,48 60,60 M44,31 Q54,43 65,54" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'lutscher',
    name: 'Lutscher',
    categories: ['cent'],
    defaultPrice: 30,
    minPrice: 30,
    maxPrice: 70,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <line x1="48" y1="56" x2="48" y2="86" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>
      <circle cx="48" cy="36" r="24" fill="#FB7185" stroke="#E11D48" stroke-width="4"/>
      <path d="M48,36 m0,-14 a14,14 0 1,1 -10,24 a9,9 0 1,1 14,-12 a4,4 0 1,1 -6,5" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'keks',
    name: 'Keks',
    categories: ['cent'],
    defaultPrice: 50,
    minPrice: 40,
    maxPrice: 80,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="30" fill="#D97706" stroke="#92400E" stroke-width="4"/>
      <circle cx="36" cy="38" r="4.5" fill="#451A03"/>
      <circle cx="58" cy="36" r="4" fill="#451A03"/>
      <circle cx="48" cy="52" r="5" fill="#451A03"/>
      <circle cx="36" cy="60" r="3.8" fill="#451A03"/>
      <circle cx="62" cy="58" r="4.5" fill="#451A03"/>
    </svg>`
  },
  {
    id: 'donut',
    name: 'Donut',
    categories: ['cent'],
    defaultPrice: 70,
    minPrice: 50,
    maxPrice: 100,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="30" fill="#F59E0B" stroke="#B45309" stroke-width="4"/>
      <path d="M22,42 C24,24 38,18 48,18 C64,18 76,30 76,46 C70,52 64,46 58,50 C52,54 44,50 38,52 C30,54 22,50 22,42 Z" fill="#F472B6"/>
      <circle cx="48" cy="48" r="11" fill="#FFFBEB" stroke="#B45309" stroke-width="3.5"/>
      <g stroke-width="3.5" stroke-linecap="round">
        <line x1="34" y1="30" x2="39" y2="33" stroke="#FEF08A"/>
        <line x1="56" y1="28" x2="61" y2="31" stroke="#38BDF8"/>
        <line x1="64" y1="40" x2="68" y2="44" stroke="#4ADE80"/>
      </g>
    </svg>`
  },
  {
    id: 'schoko',
    name: 'Schoki',
    categories: ['cent'],
    defaultPrice: 80,
    minPrice: 60,
    maxPrice: 100,
    svg: `<svg viewBox="0 0 96 96" aria-hidden="true">
      <rect x="20" y="18" width="56" height="60" rx="8" fill="#78350F" stroke="#451A03" stroke-width="4"/>
      <rect x="27" y="25" width="18" height="14" rx="2" fill="#92400E"/>
      <rect x="51" y="25" width="18" height="14" rx="2" fill="#92400E"/>
      <rect x="27" y="45" width="18" height="14" rx="2" fill="#92400E"/>
      <rect x="51" y="45" width="18" height="14" rx="2" fill="#92400E"/>
      <path d="M18,54 L78,54 L78,74 Q78,80 72,80 L24,80 Q18,80 18,74 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5"/>
    </svg>`
  }
];

export const MONEY_DEFS = {
  10: {
    cents: 10,
    kind: 'coin',
    label: '10 ct',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="32" fill="#FDE047" stroke="#CA8A04" stroke-width="5"/>
      <circle cx="40" cy="40" r="24" fill="none" stroke="#EAB308" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="40" y="39" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="22" font-weight="900" fill="#713F12">10</text>
      <text x="40" y="55" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="13" font-weight="900" fill="#854D0E">ct</text>
    </svg>`
  },
  20: {
    cents: 20,
    kind: 'coin',
    label: '20 ct',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="34" fill="#FACC15" stroke="#B45309" stroke-width="5"/>
      <circle cx="40" cy="40" r="26" fill="none" stroke="#FEF08A" stroke-width="2.5"/>
      <text x="40" y="39" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="22" font-weight="900" fill="#713F12">20</text>
      <text x="40" y="56" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="13" font-weight="900" fill="#854D0E">ct</text>
    </svg>`
  },
  50: {
    cents: 50,
    kind: 'coin',
    label: '50 ct',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#F59E0B" stroke="#92400E" stroke-width="5"/>
      <circle cx="40" cy="40" r="28" fill="#FDE047" stroke="#D97706" stroke-width="2"/>
      <text x="40" y="39" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="22" font-weight="900" fill="#78350F">50</text>
      <text x="40" y="56" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="13" font-weight="900" fill="#92400E">ct</text>
    </svg>`
  },
  100: {
    cents: 100,
    kind: 'coin',
    label: '1 €',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="35" fill="#FACC15" stroke="#B45309" stroke-width="4.5"/>
      <circle cx="40" cy="40" r="24" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2.5"/>
      <text x="40" y="48" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="26" font-weight="900" fill="#1E293B">1 €</text>
    </svg>`
  },
  200: {
    cents: 200,
    kind: 'coin',
    label: '2 €',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#E2E8F0" stroke="#64748B" stroke-width="4.5"/>
      <circle cx="40" cy="40" r="25" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/>
      <text x="40" y="48" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="26" font-weight="900" fill="#78350F">2 €</text>
    </svg>`
  },
  500: {
    cents: 500,
    kind: 'bill',
    label: '5 €',
    svg: `<svg viewBox="0 0 120 68" aria-hidden="true">
      <rect x="3" y="3" width="114" height="62" rx="10" fill="#CBD5E1" stroke="#475569" stroke-width="4"/>
      <rect x="9" y="9" width="102" height="50" rx="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.8"/>
      <path d="M68,54 L68,36 Q84,20 100,36 L100,54" fill="none" stroke="#64748B" stroke-width="3" opacity="0.55"/>
      <text x="38" y="44" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="28" font-weight="900" fill="#1E293B">5 €</text>
      <circle cx="96" cy="20" r="6" fill="#38BDF8" opacity="0.65"/>
    </svg>`
  },
  1000: {
    cents: 1000,
    kind: 'bill',
    label: '10 €',
    svg: `<svg viewBox="0 0 120 68" aria-hidden="true">
      <rect x="3" y="3" width="114" height="62" rx="10" fill="#FDA4AF" stroke="#BE123C" stroke-width="4"/>
      <rect x="9" y="9" width="102" height="50" rx="6" fill="#FFE4E6" stroke="#FB7185" stroke-width="1.8"/>
      <path d="M72,54 L72,34 Q86,20 100,34 L100,54" fill="none" stroke="#E11D48" stroke-width="3" opacity="0.48"/>
      <text x="42" y="44" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="27" font-weight="900" fill="#881337">10 €</text>
      <circle cx="96" cy="20" r="6" fill="#F59E0B" opacity="0.7"/>
    </svg>`
  }
};

export function getItemsForCategory(category) {
  return SHOP_ITEMS.filter((item) => item.categories.includes(category));
}
