// Original-Rätseldaten aus GCompris `traffic` (Levels 1–6, GPL-3.0-or-later)
// Aufbereitet in 6 kindgerechte Stufen mit je 5 Rätseln + Sammel-Stickern.

export const LEVELS = [
  {
    id: 1,
    title: 'Parkplatz-Start',
    subtitle: 'Ganz leicht zum Loslegen',
    badge: '🚗',
    sticker: { id: 'car', emoji: '🚗', name: 'Flitzer-Sticker' },
    tip: 'Schiebe die Autos im Weg zur Seite, damit der rote Flitzer rechts rausfahren kann!',
    cards: [
      'XD3,O2F',
      'XD3,A4C,O2F,PD5',
      'XC3,A2E,BE5,O2F,P4B',
      'XB3,AB1,B2E,C2F,D4C,OD1,PD4',
      'XC3,A3F,BE6,O2E,PD5,Q2B'
    ]
  },
  {
    id: 2,
    title: 'Kleine Kreuzung',
    subtitle: 'Ein paar Autos mehr',
    badge: '🚕',
    sticker: { id: 'taxi', emoji: '🚕', name: 'Taxi-Sticker' },
    tip: 'Manchmal muss ein LKW erst Platz machen, bevor ein anderes Auto durchpasst!',
    cards: [
      'XB3,AE5,O2F,P4D',
      'XB3,A2F,B4C,OD4,PB6,QA1,RD1',
      'XC3,AC2,B3B,C4C,O2F,PD5',
      'XD3,AB2,B4D,CE5,O2F',
      'XC3,A1F,B2E,CD4,DE6,E5D,O3F'
    ]
  },
  {
    id: 3,
    title: 'Stadt-Verkehr',
    subtitle: 'Schlaues Rangieren',
    badge: '🚌',
    sticker: { id: 'bus', emoji: '🚌', name: 'Bus-Sticker' },
    tip: 'Schau, welches Auto den großen LKW blockiert – räum das zuerst weg!',
    cards: [
      'XC3,A2E,BB4,C5B,OA1,PD1,QC5',
      'XC3,AB2,B3B,C4D,DE5,O1E',
      'XD3,AE2,BE6,C5B,O3F,P4D',
      'XD3,AD2,BE5,C4D,OA1,PD1,Q2F',
      'XC3,AB4,CE6,D5B,OC5,P1E'
    ]
  },
  {
    id: 4,
    title: 'Baustellen-Stau',
    subtitle: 'Knifflige Lücken finden',
    badge: '🚜',
    sticker: { id: 'tractor', emoji: '🚜', name: 'Traktor-Sticker' },
    tip: 'Du kannst den roten Flitzer auch mal kurz nach links zurückfahren!',
    cards: [
      'XC3,AA1,BC2,CE5,D2B,E4C,O1E',
      'XA3,AB1,B2C,CD4,E3F,OD1,F4C,QD5',
      'XA3,AE4,BC6,CE6,D2C,E2F,F4C,G4D,OD1,P4A',
      'XC3,AB2,BD2,CC4,D5B,E3E,FC6,GE6,O2F,PD5',
      'XD3,A2C,BD2,C2F,DE4,E4D,F5B,OA1,PD1,QC6'
    ]
  },
  {
    id: 5,
    title: 'Feierabend-Chaos',
    subtitle: 'Voll auf dem Parkplatz!',
    badge: '🚒',
    sticker: { id: 'firetruck', emoji: '🚒', name: 'Feuerwehr-Sticker' },
    tip: 'Wenn es klemmt, hilft dir der 💡 Tipp-Knopf beim nächsten Zug!',
    cards: [
      'XC3,A1C,B2F,C4C,D4D,EE4,FC6,GE6,OD1,P4B',
      'XD3,A2B,B4C,CE6,O2F,P4D,Q1A,R4A',
      'XD3,A1D,BC5,CC6,DE6,E4E,F5B,GE1,O2F,PB4',
      'XB3,AD2,BB4,C3E,DE5,EE6,O2F,P3D',
      'XB3,AD2,B3E,CB4,DE5,EE6,OA1,PD1,Q2F,R3D'
    ]
  },
  {
    id: 6,
    title: 'Stau-Meister',
    subtitle: 'Echte Knobel-Profis!',
    badge: '🏆',
    sticker: { id: 'trophy', emoji: '🏆', name: 'Meister-Pokal' },
    tip: 'Schritt für Schritt – du bist schon ein echter Parkplatz-Profi!',
    cards: [
      'XC3,AC2,BE2,C3E,D3F,EB4,FE5,GE6,HA6,O4D,P3A,QD1',
      'XB3,AA1,B5A,CE5,O1F,P2A,Q2D,RC6',
      'XA3,A1A,B2D,C3E,D5C,EE5,FA6,GD6,OD1,P2F,QA4',
      'XB3,AB4,B5B,CC6,O3D,P4F',
      'XB3,A4C,B5F,O1A,P1D,QD4,RC6'
    ]
  }
];

const COL_MAP = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5 };

/**
 * Parst einen GCompris-Kartenstring (z. B. "XD3,O2F") in Fahrzeug-Objekte.
 */
export function parseCard(cardStr) {
  return cardStr
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const id = token[0];
      const c1 = token[1];
      const c2 = token[2];
      const size = (id === 'O' || id === 'P' || id === 'Q' || id === 'R') ? 3 : 2;
      const isGoal = id === 'X';

      let x, y, horizontal;
      if (c1 in COL_MAP) {
        // Horizontal: Buchstabe = X (Spalte), Zahl = Y (Zeile)
        horizontal = true;
        x = COL_MAP[c1];
        y = Number(c2) - 1;
      } else {
        // Vertikal: Zahl = Y (Zeile), Buchstabe = X (Spalte)
        horizontal = false;
        y = Number(c1) - 1;
        x = COL_MAP[c2];
      }

      return { id, x, y, size, horizontal, isGoal };
    });
}
