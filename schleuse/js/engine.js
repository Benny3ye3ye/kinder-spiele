// Reine, physikalisch treue & testbare Schleusen-Engine (keine DOM-Abhängigkeiten)

function buildRoundPlan(levelId, roundIndex, options = {}) {
  switch (levelId) {
    case 1:
      // Bergauf: links -> rechts, Kammer startet niedrig
      return {
        chamberLevel: 'low',
        legs: [
          { startPos: 'left', goal: 'right', boatColor: 'red', label: 'Bergauf nach rechts' }
        ]
      };
    case 2:
      // Bergab: rechts -> links, Kammer startet hoch
      return {
        chamberLevel: 'high',
        legs: [
          { startPos: 'right', goal: 'left', boatColor: 'blue', label: 'Bergab nach links' }
        ]
      };
    case 3:
      // Hin & Zurück: Erst bergauf, dann direkt wieder bergab
      return {
        chamberLevel: 'low',
        legs: [
          { startPos: 'left', goal: 'right', boatColor: 'red', label: '1. Hin: bergauf' },
          { startPos: 'right', goal: 'left', boatColor: 'red', label: '2. Zurück: bergab' }
        ]
      };
    case 4:
      // Frachtschiff: startet mit FALSCHEM Wasserstand in der Kammer!
      if (roundIndex % 2 === 0) {
        return {
          chamberLevel: 'high',
          legs: [
            { startPos: 'left', goal: 'right', boatColor: 'cargo', label: 'Fracht bergauf' }
          ]
        };
      }
      return {
        chamberLevel: 'low',
        legs: [
          { startPos: 'right', goal: 'left', boatColor: 'cargo', label: 'Fracht bergab' }
        ]
      };
    case 5:
      // Zwei Boote: Rotes Boot bergauf, dann Gelbes Boot bergab
      return {
        chamberLevel: 'low',
        legs: [
          { startPos: 'left', goal: 'right', boatColor: 'red', label: 'Rotes Boot bergauf' },
          { startPos: 'right', goal: 'left', boatColor: 'yellow', label: 'Gelbes Boot bergab' }
        ]
      };
    case 6: {
      // Hafen-Kapitän: 3 wechselnde Aufträge mit kleinen Zufalls-Startzuständen
      const randBit = typeof options.randomFn === 'function'
        ? options.randomFn() < 0.5
        : ((roundIndex + (options.seed || 0)) % 2 === 0);

      if (roundIndex === 0) {
        return {
          chamberLevel: randBit ? 'high' : 'low',
          legs: [
            { startPos: 'left', goal: 'right', boatColor: 'cargo', label: 'Auftrag 1: Fracht bergauf' }
          ]
        };
      }
      if (roundIndex === 1) {
        return {
          chamberLevel: randBit ? 'low' : 'high',
          legs: [
            { startPos: 'right', goal: 'left', boatColor: 'yellow', label: 'Auftrag 2: Postboot bergab' }
          ]
        };
      }
      return {
        chamberLevel: 'high',
        legs: [
          { startPos: 'left', goal: 'right', boatColor: 'blue', label: 'Auftrag 3a: Boot bergauf' },
          { startPos: 'right', goal: 'left', boatColor: 'cargo', label: 'Auftrag 3b: Fracht bergab' }
        ]
      };
    }
    default:
      return {
        chamberLevel: 'low',
        legs: [
          { startPos: 'left', goal: 'right', boatColor: 'red', label: 'Bergauf nach rechts' }
        ]
      };
  }
}

export function createState(level, roundIndex = 0, options = {}) {
  const plan = buildRoundPlan(level.id, roundIndex, options);
  const firstLeg = plan.legs[0];

  let intro = firstLeg.goal === 'right'
    ? 'Schleuse das Boot von links (unten) nach rechts ins Oberwasser!'
    : 'Schleuse das Boot von rechts (oben) nach links ins Unterwasser!';

  if (firstLeg.startPos === 'left' && plan.chamberLevel === 'high') {
    intro = 'Achtung! Die Kammer steht noch hoch – lass zuerst Wasser ab!';
  } else if (firstLeg.startPos === 'right' && plan.chamberLevel === 'low') {
    intro = 'Achtung! Die Kammer ist noch niedrig – fülle zuerst Wasser ein!';
  }

  return {
    levelId: level.id,
    roundIndex,
    chamberLevel: plan.chamberLevel, // 'low' | 'high'
    leftGateOpen: false,
    rightGateOpen: false,
    leftValveActive: false,
    rightValveActive: false,
    boatPos: firstLeg.startPos,      // 'left' | 'chamber' | 'right'
    boatColor: firstLeg.boatColor,   // 'red' | 'blue' | 'yellow' | 'cargo'
    goal: firstLeg.goal,             // 'right' | 'left'
    legs: plan.legs,
    legIndex: 0,
    moves: 0,
    roundComplete: false,
    lastEffect: '',
    lastMessage: intro,
    lastTone: ''
  };
}

export function isRoundComplete(state) {
  return Boolean(state && state.roundComplete);
}

export function canDoAction(state, action) {
  if (!state || state.roundComplete) return false;
  switch (action) {
    case 'openLeftGate':
      return !state.leftGateOpen && !state.rightGateOpen && state.chamberLevel === 'low';
    case 'closeLeftGate':
      return state.leftGateOpen;
    case 'openRightGate':
      return !state.rightGateOpen && !state.leftGateOpen && state.chamberLevel === 'high';
    case 'closeRightGate':
      return state.rightGateOpen;
    case 'toggleLeftGate':
      return state.leftGateOpen ? true : canDoAction(state, 'openLeftGate');
    case 'toggleRightGate':
      return state.rightGateOpen ? true : canDoAction(state, 'openRightGate');
    case 'emptyChamber':
      return !state.leftGateOpen && !state.rightGateOpen && state.chamberLevel === 'high';
    case 'fillChamber':
      return !state.leftGateOpen && !state.rightGateOpen && state.chamberLevel === 'low';
    case 'moveBoat':
      if (state.boatPos === 'left') return state.leftGateOpen;
      if (state.boatPos === 'right') return state.rightGateOpen;
      if (state.boatPos === 'chamber') {
        return state.goal === 'right' ? state.rightGateOpen : state.leftGateOpen;
      }
      return false;
    default:
      return false;
  }
}

export function getNextHint(state) {
  if (!state || state.roundComplete) return null;

  // Boot links -> will in die Kammer (braucht linkes Tor offen -> chamberLevel 'low')
  if (state.boatPos === 'left') {
    if (state.leftGateOpen) {
      return { action: 'moveBoat', text: 'Tipp: Das linke Tor ist offen – tippe auf „Fahren“, damit das Boot in die Kammer fährt!' };
    }
    if (state.rightGateOpen) {
      return { action: 'closeRightGate', text: 'Tipp: Schließe zuerst das rechte Tor!' };
    }
    if (state.chamberLevel === 'high') {
      return { action: 'emptyChamber', text: 'Tipp: Lass zuerst Wasser ab, bis die Kammer so tief ist wie das Unterwasser!' };
    }
    return { action: 'openLeftGate', text: 'Tipp: Öffne jetzt das linke Tor, damit das Boot einfahren kann!' };
  }

  // Boot rechts -> will in die Kammer (braucht rechtes Tor offen -> chamberLevel 'high')
  if (state.boatPos === 'right') {
    if (state.rightGateOpen) {
      return { action: 'moveBoat', text: 'Tipp: Das rechte Tor ist offen – tippe auf „Fahren“, damit das Boot in die Kammer fährt!' };
    }
    if (state.leftGateOpen) {
      return { action: 'closeLeftGate', text: 'Tipp: Schließe zuerst das linke Tor!' };
    }
    if (state.chamberLevel === 'low') {
      return { action: 'fillChamber', text: 'Tipp: Fülle zuerst Wasser ein, bis die Kammer so hoch ist wie das Oberwasser!' };
    }
    return { action: 'openRightGate', text: 'Tipp: Öffne jetzt das rechte Tor, damit das Boot einfahren kann!' };
  }

  // Boot in der Kammer -> Ziel rechts (Oberwasser)
  if (state.boatPos === 'chamber' && state.goal === 'right') {
    if (state.rightGateOpen) {
      return { action: 'moveBoat', text: 'Tipp: Freie Fahrt! Tippe auf „Fahren“, um nach rechts ins Oberwasser zu segeln!' };
    }
    if (state.leftGateOpen) {
      return { action: 'closeLeftGate', text: 'Tipp: Schließe zuerst das linke Tor hinter dem Boot!' };
    }
    if (state.chamberLevel === 'low') {
      return { action: 'fillChamber', text: 'Tipp: Fülle jetzt Wasser ein, damit das Boot nach oben schwimmt!' };
    }
    return { action: 'openRightGate', text: 'Tipp: Öffne jetzt das rechte Tor für die Ausfahrt!' };
  }

  // Boot in der Kammer -> Ziel links (Unterwasser)
  if (state.boatPos === 'chamber' && state.goal === 'left') {
    if (state.leftGateOpen) {
      return { action: 'moveBoat', text: 'Tipp: Freie Fahrt! Tippe auf „Fahren“, um nach links ins Unterwasser zu segeln!' };
    }
    if (state.rightGateOpen) {
      return { action: 'closeRightGate', text: 'Tipp: Schließe zuerst das rechte Tor hinter dem Boot!' };
    }
    if (state.chamberLevel === 'high') {
      return { action: 'emptyChamber', text: 'Tipp: Lass jetzt Wasser ab, damit das Boot sanft nach unten sinkt!' };
    }
    return { action: 'openLeftGate', text: 'Tipp: Öffne jetzt das linke Tor für die Ausfahrt!' };
  }

  return null;
}

export function applyAction(state, rawAction) {
  if (!state || state.roundComplete) {
    return {
      state,
      ok: true,
      message: state ? state.lastMessage : '',
      tone: 'good',
      effect: '',
      legComplete: false,
      roundComplete: Boolean(state && state.roundComplete)
    };
  }

  let action = rawAction;
  if (action === 'toggleLeftGate') {
    action = state.leftGateOpen ? 'closeLeftGate' : 'openLeftGate';
  } else if (action === 'toggleRightGate') {
    action = state.rightGateOpen ? 'closeRightGate' : 'openRightGate';
  }

  const next = {
    ...state,
    leftValveActive: false,
    rightValveActive: false
  };

  // 1. Linkes Tor öffnen
  if (action === 'openLeftGate') {
    if (state.leftGateOpen) {
      return fail(next, 'Das linke Tor ist schon offen!');
    }
    if (state.rightGateOpen) {
      return fail(next, 'Schließe erst das rechte Tor! Beide Tore dürfen nie gleichzeitig offen sein.');
    }
    if (state.chamberLevel !== 'low') {
      return fail(next, 'Das Wasser ist noch zu hoch für das linke Tor – lass erst Wasser ab!');
    }
    next.leftGateOpen = true;
    next.moves += 1;
    return succeed(next, 'gateOpen', 'Das linke Tor öffnet sich! Grüne Ampel für das Boot.');
  }

  // 2. Linkes Tor schließen
  if (action === 'closeLeftGate') {
    if (!state.leftGateOpen) {
      return fail(next, 'Das linke Tor ist schon geschlossen!');
    }
    next.leftGateOpen = false;
    next.moves += 1;
    return succeed(next, 'gateClose', 'Linkes Tor zu! Jetzt ist die Schleusenkammer sicher dicht.');
  }

  // 3. Rechtes Tor öffnen
  if (action === 'openRightGate') {
    if (state.rightGateOpen) {
      return fail(next, 'Das rechte Tor ist schon offen!');
    }
    if (state.leftGateOpen) {
      return fail(next, 'Schließe erst das linke Tor! Beide Tore dürfen nie gleichzeitig offen sein.');
    }
    if (state.chamberLevel !== 'high') {
      return fail(next, 'Das Wasser ist noch zu niedrig für das rechte Tor – fülle erst Wasser ein!');
    }
    next.rightGateOpen = true;
    next.moves += 1;
    return succeed(next, 'gateOpen', 'Das rechte Tor öffnet sich! Grüne Ampel zum Oberwasser.');
  }

  // 4. Rechtes Tor schließen
  if (action === 'closeRightGate') {
    if (!state.rightGateOpen) {
      return fail(next, 'Das rechte Tor ist schon geschlossen!');
    }
    next.rightGateOpen = false;
    next.moves += 1;
    return succeed(next, 'gateClose', 'Rechtes Tor zu! Jetzt kannst du das Wasser in der Kammer regeln.');
  }

  // 5. Linkes Ventil (Wasser ablassen)
  if (action === 'emptyChamber') {
    if (state.rightGateOpen) {
      return fail(next, 'Schließe erst das rechte Tor, bevor du das Wasser ablässt!');
    }
    if (state.leftGateOpen) {
      return fail(next, 'Schließe erst das linke Tor, bevor du das Ventil benutzt!');
    }
    if (state.chamberLevel === 'low') {
      return fail(next, 'Das Wasser in der Kammer ist schon ganz unten!');
    }
    next.chamberLevel = 'low';
    next.leftValveActive = true;
    next.moves += 1;
    const msg = state.boatPos === 'chamber'
      ? 'Gluck, gluck! Das Wasser fließt ab – das Boot sinkt sanft ins Unterwasser!'
      : 'Gluck, gluck! Das Wasser in der Kammer sinkt auf Unterwasser-Höhe!';
    return succeed(next, 'waterDown', msg);
  }

  // 6. Rechtes Ventil (Wasser füllen)
  if (action === 'fillChamber') {
    if (state.leftGateOpen) {
      return fail(next, 'Schließe erst das linke Tor, bevor du Wasser einfüllst!');
    }
    if (state.rightGateOpen) {
      return fail(next, 'Schließe erst das rechte Tor, bevor du das Ventil benutzt!');
    }
    if (state.chamberLevel === 'high') {
      return fail(next, 'Die Schleusenkammer ist schon bis oben gefüllt!');
    }
    next.chamberLevel = 'high';
    next.rightValveActive = true;
    next.moves += 1;
    const msg = state.boatPos === 'chamber'
      ? 'Rausch! Wasser strömt ein – das Boot steigt hoch ins Oberwasser!'
      : 'Rausch! Die Schleusenkammer füllt sich bis auf Oberwasser-Höhe!';
    return succeed(next, 'waterUp', msg);
  }

  // 7. Boot fahren
  if (action === 'moveBoat') {
    if (state.boatPos === 'left') {
      if (!state.leftGateOpen) {
        return fail(
          next,
          state.chamberLevel === 'high'
            ? 'Das linke Tor ist zu und die Kammer steht noch hoch – lass zuerst Wasser ab!'
            : 'Das linke Tor ist noch zu! Öffne es zuerst, damit das Boot einfahren kann.'
        );
      }
      next.boatPos = 'chamber';
      next.moves += 1;
      return succeed(next, 'boatMove', 'Tuuut! Das Boot fährt sicher in die Schleusenkammer!');
    }

    if (state.boatPos === 'right') {
      if (!state.rightGateOpen) {
        return fail(
          next,
          state.chamberLevel === 'low'
            ? 'Das rechte Tor ist zu und die Kammer ist noch niedrig – fülle zuerst Wasser ein!'
            : 'Das rechte Tor ist noch zu! Öffne es zuerst, damit das Boot einfahren kann.'
        );
      }
      next.boatPos = 'chamber';
      next.moves += 1;
      return succeed(next, 'boatMove', 'Tuuut! Das Boot fährt vorsichtig in die Schleusenkammer!');
    }

    // Boot ist in der Kammer
    if (state.goal === 'right') {
      if (!state.rightGateOpen) {
        if (state.leftGateOpen) {
          return fail(next, 'Wir wollen nach rechts! Schließe erst das linke Tor hinter dem Boot.');
        }
        if (state.chamberLevel === 'low') {
          return fail(next, 'Das Boot ist noch zu tief! Fülle erst Wasser ein, bevor das rechte Tor aufgeht.');
        }
        return fail(next, 'Das rechte Tor ist noch zu! Öffne es für die Ausfahrt ins Oberwasser.');
      }
      next.boatPos = 'right';
      next.moves += 1;
      return finishLeg(next);
    }

    // state.goal === 'left'
    if (!state.leftGateOpen) {
      if (state.rightGateOpen) {
        return fail(next, 'Wir wollen nach links! Schließe erst das rechte Tor hinter dem Boot.');
      }
      if (state.chamberLevel === 'high') {
        return fail(next, 'Das Boot ist noch zu hoch! Lass erst Wasser ab, bevor das linke Tor aufgeht.');
      }
      return fail(next, 'Das linke Tor ist noch zu! Öffne es für die Ausfahrt ins Unterwasser.');
    }
    next.boatPos = 'left';
    next.moves += 1;
    return finishLeg(next);
  }

  return fail(next, 'Unbekannte Aktion.');
}

function fail(next, message) {
  next.lastEffect = 'oops';
  next.lastMessage = message;
  next.lastTone = 'warn';
  return {
    state: next,
    ok: false,
    message,
    tone: 'warn',
    effect: 'oops',
    legComplete: false,
    roundComplete: false
  };
}

function succeed(next, effect, message) {
  next.lastEffect = effect;
  next.lastMessage = message;
  next.lastTone = 'good';
  return {
    state: next,
    ok: true,
    message,
    tone: 'good',
    effect,
    legComplete: false,
    roundComplete: false
  };
}

function finishLeg(next) {
  if (next.legIndex < next.legs.length - 1) {
    next.legIndex += 1;
    const nextLeg = next.legs[next.legIndex];
    next.boatPos = nextLeg.startPos;
    next.goal = nextLeg.goal;
    next.boatColor = nextLeg.boatColor;
    const msg = nextLeg.boatColor === 'yellow'
      ? 'Super geschleust! Jetzt wartet das gelbe Boot oben für die Fahrt bergab!'
      : 'Geschafft! Jetzt geht es direkt wieder bergab zurück nach links!';
    next.lastEffect = 'legDone';
    next.lastMessage = msg;
    next.lastTone = 'good';
    return {
      state: next,
      ok: true,
      message: msg,
      tone: 'good',
      effect: 'legDone',
      legComplete: true,
      roundComplete: false
    };
  }

  next.roundComplete = true;
  const msg = 'Ahoi! Das Boot ist sicher durch die Schleuse gefahren!';
  next.lastEffect = 'win';
  next.lastMessage = msg;
  next.lastTone = 'good';
  return {
    state: next,
    ok: true,
    message: msg,
    tone: 'good',
    effect: 'win',
    legComplete: true,
    roundComplete: true
  };
}
