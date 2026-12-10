// Kindgerechte, hochkontrastige Inline-SVG-Symbole für 4×4 Bilder-Sudoku (100 % offline)

export const SYMBOL_THEMES = {
  obst: {
    id: 'obst',
    title: 'Obstgarten',
    items: [
      {
        id: 1,
        name: 'Erdbeere',
        article: 'die Erdbeere',
        accent: '#EF4444',
        bg: '#FEE2E2',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50,24 C71,24 80,44 74,66 C69,83 58,90 50,90 C42,90 31,83 26,66 C20,44 29,24 50,24 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="4.5"/>
          <path d="M32,27 Q50,10 68,27 Q57,36 50,29 Q43,36 32,27 Z" fill="#22C55E" stroke="#15803D" stroke-width="4" stroke-linejoin="round"/>
          <path d="M50,12 L50,22" stroke="#15803D" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="40" cy="48" r="3.4" fill="#FEF08A"/>
          <circle cx="60" cy="48" r="3.4" fill="#FEF08A"/>
          <circle cx="50" cy="60" r="3.4" fill="#FEF08A"/>
          <circle cx="40" cy="72" r="3.4" fill="#FEF08A"/>
          <circle cx="60" cy="72" r="3.4" fill="#FEF08A"/>
        </svg>`
      },
      {
        id: 2,
        name: 'Banane',
        article: 'die Banane',
        accent: '#EAB308',
        bg: '#FEF9C3',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M22,74 C44,86 76,68 82,30 C83,24 78,19 72,22 C66,44 48,60 26,62 C18,63 16,71 22,74 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M75,21 L80,14" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
          <path d="M34,67 C50,65 64,54 72,38" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 3,
        name: 'Apfel',
        article: 'der Apfel',
        accent: '#22C55E',
        bg: '#DCFCE7',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50,32 C34,26 20,38 22,58 C24,78 36,88 46,86 C49,85 51,85 54,86 C64,88 76,78 78,58 C80,38 66,26 50,32 Z" fill="#4ADE80" stroke="#15803D" stroke-width="4.5"/>
          <path d="M50,32 Q52,18 59,13" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
          <path d="M52,22 Q68,12 72,26 Q60,31 52,22 Z" fill="#22C55E" stroke="#15803D" stroke-width="3.5" stroke-linejoin="round"/>
          <ellipse cx="36" cy="50" rx="5.5" ry="9" transform="rotate(-18 36 50)" fill="#FFFFFF" opacity="0.55"/>
        </svg>`
      },
      {
        id: 4,
        name: 'Blaubeere',
        article: 'die Blaubeere',
        accent: '#6366F1',
        bg: '#E0E7FF',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="38" cy="58" r="21" fill="#6366F1" stroke="#3730A3" stroke-width="4.2"/>
          <circle cx="64" cy="56" r="20" fill="#818CF8" stroke="#3730A3" stroke-width="4.2"/>
          <circle cx="50" cy="40" r="21" fill="#4F46E5" stroke="#312E81" stroke-width="4.2"/>
          <path d="M44,20 L50,26 L56,20" fill="none" stroke="#312E81" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="42" cy="36" r="4.5" fill="#C7D2FE" opacity="0.8"/>
          <circle cx="32" cy="54" r="3.8" fill="#C7D2FE" opacity="0.75"/>
          <circle cx="60" cy="52" r="3.8" fill="#E0E7FF" opacity="0.75"/>
        </svg>`
      }
    ]
  },

  tiere: {
    id: 'tiere',
    title: 'Tierfreunde',
    items: [
      {
        id: 1,
        name: 'Fuchs',
        article: 'der Fuchs',
        accent: '#F97316',
        bg: '#FFEDD5',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points="22,42 26,14 44,32" fill="#F97316" stroke="#C2410C" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="78,42 74,14 56,32" fill="#F97316" stroke="#C2410C" stroke-width="4" stroke-linejoin="round"/>
          <path d="M20,46 C20,30 80,30 80,46 C80,68 62,84 50,86 C38,84 20,68 20,46 Z" fill="#FB923C" stroke="#C2410C" stroke-width="4.2"/>
          <path d="M24,56 Q38,60 50,84 Q62,60 76,56 C74,70 60,84 50,86 C40,84 26,70 24,56 Z" fill="#FFF7ED"/>
          <circle cx="38" cy="52" r="4.2" fill="#1E293B"/>
          <circle cx="62" cy="52" r="4.2" fill="#1E293B"/>
          <ellipse cx="50" cy="70" rx="6" ry="4.5" fill="#1E293B"/>
        </svg>`
      },
      {
        id: 2,
        name: 'Frosch',
        article: 'der Frosch',
        accent: '#22C55E',
        bg: '#DCFCE7',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="33" cy="34" r="14" fill="#4ADE80" stroke="#15803D" stroke-width="4"/>
          <circle cx="67" cy="34" r="14" fill="#4ADE80" stroke="#15803D" stroke-width="4"/>
          <ellipse cx="50" cy="60" rx="33" ry="25" fill="#4ADE80" stroke="#15803D" stroke-width="4.2"/>
          <circle cx="33" cy="34" r="7.5" fill="#FFFFFF"/>
          <circle cx="67" cy="34" r="7.5" fill="#FFFFFF"/>
          <circle cx="34" cy="34" r="4" fill="#1E293B"/>
          <circle cx="66" cy="34" r="4" fill="#1E293B"/>
          <circle cx="29" cy="62" r="5" fill="#FCA5A5" opacity="0.75"/>
          <circle cx="71" cy="62" r="5" fill="#FCA5A5" opacity="0.75"/>
          <path d="M35,64 Q50,76 65,64" fill="none" stroke="#14532D" stroke-width="4.2" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 3,
        name: 'Wal',
        article: 'der Wal',
        accent: '#0EA5E9',
        bg: '#E0F2FE',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M46,24 Q42,12 34,16 M50,24 Q54,10 62,16" fill="none" stroke="#38BDF8" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M16,60 C16,38 34,28 54,28 C72,28 84,42 84,58 C84,74 70,80 50,80 C30,80 16,74 16,60 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="4.2"/>
          <path d="M24,72 Q50,82 74,70 L74,78 Q50,84 24,76 Z" fill="#E0F2FE"/>
          <circle cx="35" cy="54" r="4.2" fill="#0C4A6E"/>
          <path d="M24,65 Q34,71 46,66" fill="none" stroke="#0C4A6E" stroke-width="3.8" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 4,
        name: 'Küken',
        article: 'das Küken',
        accent: '#EAB308',
        bg: '#FEF9C3',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M45,20 Q50,10 56,19" fill="none" stroke="#CA8A04" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="50" cy="54" r="30" fill="#FDE047" stroke="#CA8A04" stroke-width="4.2"/>
          <circle cx="38" cy="48" r="4.2" fill="#1E293B"/>
          <circle cx="62" cy="48" r="4.2" fill="#1E293B"/>
          <polygon points="43,56 57,56 50,67" fill="#F97316" stroke="#C2410C" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="29" cy="58" r="4.8" fill="#FDA4AF" opacity="0.75"/>
          <circle cx="71" cy="58" r="4.8" fill="#FDA4AF" opacity="0.75"/>
        </svg>`
      }
    ]
  },

  wetter: {
    id: 'wetter',
    title: 'Wetterwelt',
    items: [
      {
        id: 1,
        name: 'Sonne',
        article: 'die Sonne',
        accent: '#F59E0B',
        bg: '#FEF3C7',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <g stroke="#F59E0B" stroke-width="6" stroke-linecap="round">
            <line x1="50" y1="10" x2="50" y2="21"/>
            <line x1="50" y1="79" x2="50" y2="90"/>
            <line x1="10" y1="50" x2="21" y2="50"/>
            <line x1="79" y1="50" x2="90" y2="50"/>
            <line x1="22" y1="22" x2="30" y2="30"/>
            <line x1="70" y1="70" x2="78" y2="78"/>
            <line x1="78" y1="22" x2="70" y2="30"/>
            <line x1="30" y1="70" x2="22" y2="78"/>
          </g>
          <circle cx="50" cy="50" r="22" fill="#FACC15" stroke="#D97706" stroke-width="4.2"/>
          <circle cx="43" cy="47" r="3.2" fill="#78350F"/>
          <circle cx="57" cy="47" r="3.2" fill="#78350F"/>
          <path d="M43,56 Q50,62 57,56" fill="none" stroke="#78350F" stroke-width="3.4" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 2,
        name: 'Wolke',
        article: 'die Wolke',
        accent: '#64748B',
        bg: '#F1F5F9',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M24,72 C14,72 10,60 17,52 C19,40 31,34 42,38 C48,26 67,26 73,40 C84,41 90,52 86,62 C83,69 77,72 70,72 Z" fill="#E2E8F0" stroke="#475569" stroke-width="4.4" stroke-linejoin="round"/>
          <circle cx="42" cy="54" r="3.4" fill="#334155"/>
          <circle cx="58" cy="54" r="3.4" fill="#334155"/>
          <path d="M45,62 Q50,66 55,62" fill="none" stroke="#334155" stroke-width="3.2" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 3,
        name: 'Regentropfen',
        article: 'der Regentropfen',
        accent: '#0284C7',
        bg: '#E0F2FE',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50,14 C50,14 78,48 78,65 C78,80 65,90 50,90 C35,90 22,80 22,65 C22,48 50,14 50,14 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="4.5" stroke-linejoin="round"/>
          <ellipse cx="38" cy="60" rx="5" ry="10" transform="rotate(-14 38 60)" fill="#FFFFFF" opacity="0.6"/>
        </svg>`
      },
      {
        id: 4,
        name: 'Regenbogen',
        article: 'der Regenbogen',
        accent: '#EC4899',
        bg: '#FCE7F3',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M14,74 A36,36 0 0,1 86,74" fill="none" stroke="#EF4444" stroke-width="9" stroke-linecap="round"/>
          <path d="M23,74 A27,27 0 0,1 77,74" fill="none" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/>
          <path d="M32,74 A18,18 0 0,1 68,74" fill="none" stroke="#22C55E" stroke-width="9" stroke-linecap="round"/>
          <path d="M41,74 A9,9 0 0,1 59,74" fill="none" stroke="#3B82F6" stroke-width="8" stroke-linecap="round"/>
        </svg>`
      }
    ]
  },

  weltraum: {
    id: 'weltraum',
    title: 'Weltraum',
    items: [
      {
        id: 1,
        name: 'Rakete',
        article: 'die Rakete',
        accent: '#EF4444',
        bg: '#FEE2E2',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M40,74 L50,92 L60,74 Z" fill="#F97316"/>
          <path d="M32,58 L20,72 L34,70 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M68,58 L80,72 L66,70 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M50,12 C64,24 68,46 65,72 L35,72 C32,46 36,24 50,12 Z" fill="#F8FAFC" stroke="#334155" stroke-width="4"/>
          <path d="M50,12 C57,19 61,27 63,34 L37,34 C39,27 43,19 50,12 Z" fill="#EF4444"/>
          <circle cx="50" cy="49" r="9.5" fill="#38BDF8" stroke="#0369A1" stroke-width="3.5"/>
        </svg>`
      },
      {
        id: 2,
        name: 'Stern',
        article: 'der Stern',
        accent: '#EAB308',
        bg: '#FEF9C3',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points="50,12 61,37 88,40 67,58 73,85 50,71 27,85 33,58 12,40 39,37" fill="#FACC15" stroke="#CA8A04" stroke-width="4.4" stroke-linejoin="round"/>
          <circle cx="42" cy="49" r="3.4" fill="#78350F"/>
          <circle cx="58" cy="49" r="3.4" fill="#78350F"/>
          <path d="M43,58 Q50,64 57,58" fill="none" stroke="#78350F" stroke-width="3.4" stroke-linecap="round"/>
        </svg>`
      },
      {
        id: 3,
        name: 'Planet',
        article: 'der Planet',
        accent: '#8B5CF6',
        bg: '#EDE9FE',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <ellipse cx="50" cy="52" rx="40" ry="13" transform="rotate(-18 50 52)" fill="none" stroke="#F59E0B" stroke-width="7"/>
          <circle cx="50" cy="50" r="24" fill="#8B5CF6" stroke="#5B21B6" stroke-width="4.2"/>
          <path d="M12,64 Q50,50 88,38" fill="none" stroke="#FBBF24" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="42" cy="43" r="4" fill="#DDD6FE" opacity="0.7"/>
        </svg>`
      },
      {
        id: 4,
        name: 'UFO',
        article: 'das UFO',
        accent: '#14B8A6',
        bg: '#CCFBF1',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M32,48 C32,28 68,28 68,48 Z" fill="#BAE6FD" stroke="#0F766E" stroke-width="4"/>
          <ellipse cx="50" cy="54" rx="36" ry="15" fill="#2DD4BF" stroke="#0F766E" stroke-width="4.2"/>
          <circle cx="30" cy="55" r="4" fill="#FEF08A"/>
          <circle cx="50" cy="58" r="4" fill="#F472B6"/>
          <circle cx="70" cy="55" r="4" fill="#FEF08A"/>
        </svg>`
      }
    ]
  },

  zahlen: {
    id: 'zahlen',
    title: 'Zahlen 1–4',
    items: [
      {
        id: 1,
        name: 'Eins',
        article: 'die 1',
        accent: '#EF4444',
        bg: '#FEE2E2',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="#EF4444" stroke="#B91C1C" stroke-width="5"/>
          <text x="50" y="68" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="56" font-weight="900" fill="#FFFFFF">1</text>
        </svg>`
      },
      {
        id: 2,
        name: 'Zwei',
        article: 'die 2',
        accent: '#F59E0B',
        bg: '#FEF3C7',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="#F59E0B" stroke="#B45309" stroke-width="5"/>
          <text x="50" y="68" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="56" font-weight="900" fill="#FFFFFF">2</text>
        </svg>`
      },
      {
        id: 3,
        name: 'Drei',
        article: 'die 3',
        accent: '#22C55E',
        bg: '#DCFCE7',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="#22C55E" stroke="#15803D" stroke-width="5"/>
          <text x="50" y="68" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="56" font-weight="900" fill="#FFFFFF">3</text>
        </svg>`
      },
      {
        id: 4,
        name: 'Vier',
        article: 'die 4',
        accent: '#3B82F6',
        bg: '#DBEAFE',
        svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="#3B82F6" stroke="#1D4ED8" stroke-width="5"/>
          <text x="50" y="68" text-anchor="middle" font-family="Nunito, Quicksand, sans-serif" font-size="56" font-weight="900" fill="#FFFFFF">4</text>
        </svg>`
      }
    ]
  }
};
