// 6 liebevolle Stufen für Kanalschleuse! (1. Klasse / 6 Jahre)

export const STORAGE_KEY = 'schleuse_progress_v1';

export const LEVELS = [
  {
    id: 1,
    name: 'Bergauf!',
    shortName: 'Stufe 1 · Bergauf!',
    badge: '⬆️',
    sticker: '⛵',
    stickerName: 'Bergauf-Matrose',
    desc: 'Schleuse das Boot von links (unten) nach rechts ins Oberwasser!',
    rounds: 2
  },
  {
    id: 2,
    name: 'Bergab!',
    shortName: 'Stufe 2 · Bergab!',
    badge: '⬇️',
    sticker: '🚤',
    stickerName: 'Bergab-Steuermann',
    desc: 'Bringe das Boot sicher von rechts (oben) nach links ins Unterwasser!',
    rounds: 2
  },
  {
    id: 3,
    name: 'Hin & Zurück',
    shortName: 'Stufe 3 · Hin & Zurück',
    badge: '🔁',
    sticker: '⚓',
    stickerName: 'Kanal-Pendler',
    desc: 'Erst bergauf liefern, dann sofort wieder bergab zurückfahren!',
    rounds: 2
  },
  {
    id: 4,
    name: 'Frachtschiff',
    shortName: 'Stufe 4 · Frachtschiff',
    badge: '📦',
    sticker: '🚢',
    stickerName: 'Fracht-Kapitän',
    desc: 'Der Wasserstand in der Kammer passt erst nicht – stelle ihn richtig ein!',
    rounds: 2
  },
  {
    id: 5,
    name: 'Zwei Boote',
    shortName: 'Stufe 5 · Zwei Boote',
    badge: '🚦',
    sticker: '🧭',
    stickerName: 'Schleusen-Meister',
    desc: 'Erst fährt das rote Boot bergauf, danach das gelbe Boot bergab!',
    rounds: 2
  },
  {
    id: 6,
    name: 'Hafen-Kapitän',
    shortName: 'Stufe 6 · Hafen-Kapitän',
    badge: '👑',
    sticker: '👑',
    stickerName: 'Hafen-Kapitän',
    desc: '3 abwechslungsreiche Schleusen-Aufträge mit wechselnden Startständen!',
    rounds: 3
  }
];
