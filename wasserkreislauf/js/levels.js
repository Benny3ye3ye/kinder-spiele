// 6 liebevolle Stufen für Wasserkreislauf! (1. Klasse / 6 Jahre)

export const STORAGE_KEY = 'wasserkreislauf_progress_v1';

export const STATIONS = [
  {
    id: 'sun',
    name: 'Sonne',
    shortLabel: 'Sonne',
    emoji: '☀️',
    desc: 'Wärmt das Meer – Wasserdampf steigt auf.'
  },
  {
    id: 'cloud',
    name: 'Regenwolke',
    shortLabel: 'Wolke',
    emoji: '🌧️',
    desc: 'Regnet über den Bergen in den Fluss.'
  },
  {
    id: 'pump',
    name: 'Wasserwerk',
    shortLabel: 'Pumpe',
    emoji: '⚙️',
    desc: 'Pumpt sauberes Wasser in den Wasserturm.'
  },
  {
    id: 'house',
    name: 'Pingos Dusche',
    shortLabel: 'Dusche',
    emoji: '🚿',
    desc: 'Pingo duscht – gebrauchtes Wasser fließt ab.'
  },
  {
    id: 'treatment',
    name: 'Kläranlage',
    shortLabel: 'Kläranlage',
    emoji: '♻️',
    desc: 'Reinigt das Wasser und schickt es zurück ins Meer.'
  }
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    prompt: 'Frage 1: Wer wärmt das Meer, damit Wasserdampf in den Himmel steigt? Tippe darauf!',
    target: 'sun',
    successText: 'Richtig! Die warme Sonne lässt das Meerwasser verdunsten!',
    wrongHint: 'Schau hoch an den Himmel: Was strahlt gelb und warm über dem Meer?'
  },
  {
    id: 'q2',
    prompt: 'Frage 2: Wer wandert zu den Bergen und lässt den Regen fallen? Tippe darauf!',
    target: 'cloud',
    successText: 'Genau! Die Regenwolke bringt den Regen über die Berge!',
    wrongHint: 'Schau in den Himmel: Wo sammeln sich all die kleinen Wassertropfen?'
  },
  {
    id: 'q3',
    prompt: 'Frage 3: Wo wird sauberes Flusswasser hoch in den Wasserturm gepumpt? Tippe darauf!',
    target: 'pump',
    successText: 'Klasse! Das Wasserwerk pumpt frisches Trinkwasser in den Turm!',
    wrongHint: 'Suche das kleine Werk mit den Rohren unten am Bergfluss!'
  },
  {
    id: 'q4',
    prompt: 'Frage 4: Wo duscht unser kleiner Pinguin Pingo mit sauberem Wasser? Tippe darauf!',
    target: 'house',
    successText: 'Juhu! Im gemütlichen Haus freut sich Pingo über seine Dusche!',
    wrongHint: 'Schau ins Haus mit dem roten Dach – da wohnt Pingo!'
  },
  {
    id: 'q5',
    prompt: 'Frage 5: Was reinigt das schmutzige Wasser, bevor es zurück ins Meer fließt? Tippe darauf!',
    target: 'treatment',
    successText: 'Perfekt! Die Kläranlage macht das Wasser wieder blitzsauber!',
    wrongHint: 'Suche die Anlage ganz rechts unten mit den Filterbecken!'
  },
  {
    id: 'q6',
    prompt: 'Frage 6: Oh nein, der Wasserturm ist leer! Wer pumpt neues Wasser nach oben?',
    target: 'pump',
    successText: 'Super Detektiv! Die Pumpe im Wasserwerk füllt den Wasserturm!',
    wrongHint: 'Welches Gebäude am Fluss hat ein Zahnrad und ein Rohr zum Turm?'
  }
];

export const LEVELS = [
  {
    id: 1,
    name: 'Regen machen',
    shortName: 'Stufe 1 · Regen machen',
    badge: '☀️',
    sticker: '🌧️',
    stickerName: 'Regen-Zauberer',
    desc: 'Lass die Sonne scheinen und die Wolke über den Bergen regnen!',
    mode: 'rain',
    rounds: 2
  },
  {
    id: 2,
    name: 'Wasser für Pingo',
    shortName: 'Stufe 2 · Wasser für Pingo',
    badge: '🐧',
    sticker: '🛁',
    stickerName: 'Schaumbad-Held',
    desc: 'Sonne, Regen, Pumpe & Dusche – so bekommt Pingo frisches Wasser!',
    mode: 'shower',
    rounds: 2
  },
  {
    id: 3,
    name: 'Der ganze Kreislauf',
    shortName: 'Stufe 3 · Ganzer Kreislauf',
    badge: '♻️',
    sticker: '💧',
    stickerName: 'Wasser-Forscher',
    desc: 'Vom Meer bis zur Kläranlage und blitzsauber zurück ins Meer!',
    mode: 'full',
    rounds: 2
  },
  {
    id: 4,
    name: 'Trockener Sommer',
    shortName: 'Stufe 4 · Trockener Sommer',
    badge: '🏜️',
    sticker: '🌊',
    stickerName: 'Stausee-Retter',
    desc: 'Der Stausee ist leer! Sammle 2× Regen, dann pumpe, dusche & kläre!',
    mode: 'drought',
    rounds: 2
  },
  {
    id: 5,
    name: 'Wasser-Detektiv',
    shortName: 'Stufe 5 · Wasser-Detektiv',
    badge: '🔎',
    sticker: '🔎',
    stickerName: 'Wasser-Detektiv',
    desc: '6 spannende Quiz-Fragen direkt an der Wasserkreislauf-Landschaft!',
    mode: 'quiz',
    rounds: 6
  },
  {
    id: 6,
    name: 'Profi-Kreislauf',
    shortName: 'Stufe 6 · Profi-Kreislauf',
    badge: '👑',
    sticker: '👑',
    stickerName: 'Kreislauf-Meister',
    desc: 'Freies Entdecken ohne Reihenfolge-Sperre – schaffe 2 volle Kreisläufe!',
    mode: 'free',
    rounds: 2
  }
];
