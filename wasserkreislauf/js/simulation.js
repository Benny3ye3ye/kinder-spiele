// Reine, testbare Zustandsmaschine für den Wasserkreislauf (keine DOM-Abhängigkeiten)
import { QUIZ_QUESTIONS } from './levels.js';

export const STATIONS_ORDER = ['sun', 'cloud', 'pump', 'house', 'treatment'];

export function createState(level, roundIndex = 0) {
  const mode = level.mode;
  const isQuiz = mode === 'quiz';
  const isDrought = mode === 'drought';
  const isFree = mode === 'free';
  const quizQuestion = isQuiz
    ? QUIZ_QUESTIONS[roundIndex % QUIZ_QUESTIONS.length]
    : null;

  let introMessage = 'Tippe auf die Sonne, damit Wasser aus dem Meer verdunstet!';
  if (mode === 'drought') {
    introMessage = 'Es ist ein trockener Sommer – der Stausee ist leer! Sammle 2× Regen!';
  } else if (mode === 'quiz' && quizQuestion) {
    introMessage = quizQuestion.prompt;
  } else if (mode === 'free') {
    introMessage = 'Freies Entdecken! Aktiviere alle 5 Stationen in beliebiger Reihenfolge!';
  }

  return {
    levelId: level.id,
    mode,
    roundIndex,
    sunActive: false,
    cloudLevel: 0,           // 0..100
    cloudOverMountain: false,
    riverLevel: isDrought ? 0 : isFree ? 60 : 25, // 0..100
    rainCount: 0,
    requiredRains: isDrought ? 2 : 1,
    towerLevel: 0,           // 0..100
    showerActive: false,
    showerDone: false,
    wastewaterLevel: 0,      // 0..100
    treatmentDone: false,
    cleanReturn: false,
    completedSteps: [],
    quizQuestion,
    quizSolved: false,
    lastAction: null,
    lastEffect: '',
    lastMessage: introMessage,
    lastTone: ''
  };
}

export function isMissionComplete(state) {
  switch (state.mode) {
    case 'rain':
      return state.rainCount >= 1 && state.riverLevel >= 75;
    case 'shower':
      return state.showerDone === true;
    case 'full':
      return state.treatmentDone === true && state.cleanReturn === true;
    case 'drought':
      return (
        state.rainCount >= state.requiredRains &&
        state.treatmentDone === true &&
        state.cleanReturn === true
      );
    case 'quiz':
      return state.quizSolved === true;
    case 'free':
      return STATIONS_ORDER.every((step) => state.completedSteps.includes(step));
    default:
      return false;
  }
}

export function getNextHint(state) {
  if (isMissionComplete(state)) return null;

  if (state.mode === 'quiz' && state.quizQuestion) {
    return {
      action: state.quizQuestion.target,
      text: `Tipp: ${state.quizQuestion.wrongHint}`
    };
  }

  if (state.mode === 'free') {
    const nextMissing = STATIONS_ORDER.find((step) => !state.completedSteps.includes(step));
    if (!nextMissing) return null;
    const hints = {
      sun: 'Tipp: Tippe auf die Sonne, damit Wasserdampf aufsteigt!',
      cloud: 'Tipp: Tippe auf die Regenwolke, damit es über den Bergen regnet!',
      pump: 'Tipp: Tippe auf das Wasserwerk (Pumpe), um den Wasserturm zu füllen!',
      house: 'Tipp: Tippe auf Pingos Haus, damit die Dusche läuft!',
      treatment: 'Tipp: Tippe auf die Kläranlage, um das Wasser sauber zurück ins Meer zu schicken!'
    };
    return { action: nextMissing, text: hints[nextMissing] };
  }

  // Geführte Stufen (rain, shower, full, drought)
  if (state.rainCount < state.requiredRains) {
    if (state.cloudLevel < 100) {
      return {
        action: 'sun',
        text: state.rainCount > 0
          ? 'Tipp: Tippe nochmal auf die Sonne, damit die Wolke wieder voll wird!'
          : 'Tipp: Tippe zuerst auf die Sonne über dem Meer!'
      };
    }
    return {
      action: 'cloud',
      text: 'Tipp: Die Wolke ist voll! Tippe auf die Regenwolke, damit es regnet!'
    };
  }

  if (state.mode === 'rain') return null;

  if (state.towerLevel < 100 && !state.showerDone) {
    return {
      action: 'pump',
      text: 'Tipp: Tippe auf das Wasserwerk (Pumpe), um Wasser in den Turm zu pumpen!'
    };
  }

  if (!state.showerDone) {
    return {
      action: 'house',
      text: 'Tipp: Tippe auf das Haus, damit Pingo duschen kann!'
    };
  }

  if (state.mode === 'shower') return null;

  if (!state.treatmentDone) {
    return {
      action: 'treatment',
      text: 'Tipp: Tippe auf die Kläranlage, damit das Wasser sauber zurück ins Meer fließt!'
    };
  }

  return null;
}

function addStep(list, step) {
  return list.includes(step) ? [...list] : [...list, step];
}

export function triggerAction(state, action) {
  if (!STATIONS_ORDER.includes(action)) {
    return {
      state,
      ok: false,
      message: 'Unbekannte Station.',
      tone: 'warn',
      effect: '',
      missionComplete: isMissionComplete(state)
    };
  }

  if (isMissionComplete(state)) {
    return {
      state,
      ok: true,
      message: state.lastMessage,
      tone: 'good',
      effect: '',
      missionComplete: true
    };
  }

  const next = {
    ...state,
    completedSteps: [...state.completedSteps],
    lastAction: action
  };

  // Quiz-Modus (Stufe 5)
  if (state.mode === 'quiz' && state.quizQuestion) {
    if (action === state.quizQuestion.target) {
      next.quizSolved = true;
      next.completedSteps = addStep(next.completedSteps, action);
      if (action === 'sun') {
        next.sunActive = true;
        next.cloudLevel = 100;
      } else if (action === 'cloud') {
        next.cloudOverMountain = true;
        next.riverLevel = 100;
        next.rainCount = 1;
      } else if (action === 'pump') {
        next.riverLevel = 100;
        next.towerLevel = 100;
      } else if (action === 'house') {
        next.towerLevel = 65;
        next.showerActive = true;
        next.showerDone = true;
      } else if (action === 'treatment') {
        next.treatmentDone = true;
        next.cleanReturn = true;
      }
      next.lastEffect = action;
      next.lastMessage = state.quizQuestion.successText;
      next.lastTone = 'good';
      return {
        state: next,
        ok: true,
        message: next.lastMessage,
        tone: 'good',
        effect: action,
        missionComplete: true
      };
    }

    next.lastEffect = 'oops';
    next.lastMessage = `Noch nicht ganz! ${state.quizQuestion.wrongHint}`;
    next.lastTone = 'warn';
    return {
      state: next,
      ok: false,
      message: next.lastMessage,
      tone: 'warn',
      effect: 'oops',
      missionComplete: false
    };
  }

  // Freier Modus (Stufe 6): Jede Station funktioniert ohne Reihenfolge-Sperre!
  if (state.mode === 'free') {
    if (action === 'sun') {
      next.sunActive = true;
      next.cloudLevel = 100;
      next.cloudOverMountain = false;
      next.completedSteps = addStep(next.completedSteps, 'sun');
      next.lastEffect = 'evaporate';
      next.lastMessage = 'Die Sonne strahlt aufs Meer – Wasserdampf steigt hoch in die Wolke!';
    } else if (action === 'cloud') {
      next.cloudOverMountain = true;
      next.cloudLevel = 0;
      next.sunActive = false;
      next.rainCount += 1;
      next.riverLevel = 100;
      next.completedSteps = addStep(next.completedSteps, 'cloud');
      next.lastEffect = 'rain';
      next.lastMessage = 'Platsch! Die Regenwolke gießt frischen Regen in den Bergfluss!';
    } else if (action === 'pump') {
      next.riverLevel = Math.max(next.riverLevel, 65);
      next.towerLevel = 100;
      next.completedSteps = addStep(next.completedSteps, 'pump');
      next.lastEffect = 'pump';
      next.lastMessage = 'Gluck, gluck! Das Wasserwerk pumpt frisches Wasser in den Wasserturm!';
    } else if (action === 'house') {
      next.towerLevel = Math.max(35, next.towerLevel);
      next.showerActive = true;
      next.showerDone = true;
      next.wastewaterLevel = 100;
      next.completedSteps = addStep(next.completedSteps, 'house');
      next.lastEffect = 'shower';
      next.lastMessage = 'Splish-Splash! Pingo genießt seine Schaumdusche im Haus!';
    } else if (action === 'treatment') {
      next.wastewaterLevel = 0;
      next.treatmentDone = true;
      next.cleanReturn = true;
      next.showerActive = false;
      next.completedSteps = addStep(next.completedSteps, 'treatment');
      next.lastEffect = 'clean';
      next.lastMessage = 'Blitzsauber! Die Kläranlage schickt das gereinigte Wasser zurück ins Meer!';
    }

    const done = isMissionComplete(next);
    if (done) {
      next.lastMessage = 'Juhu! Alle 5 Stationen geschafft – der Wasserkreislauf ist komplett!';
    }
    next.lastTone = 'good';
    return {
      state: next,
      ok: true,
      message: next.lastMessage,
      tone: 'good',
      effect: next.lastEffect,
      missionComplete: done
    };
  }

  // Geführte Modi: rain, shower, full, drought
  if (action === 'sun') {
    if (state.cloudLevel >= 100) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Die Wolke ist schon prall gefüllt! Tippe jetzt auf die Regenwolke!';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.rainCount >= state.requiredRains) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Der Stausee ist schon schön voll! Schau, was als Nächstes dran ist.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    next.sunActive = true;
    next.cloudLevel = 100;
    next.cloudOverMountain = false;
    next.completedSteps = addStep(next.completedSteps, 'sun');
    next.lastEffect = 'evaporate';
    next.lastMessage = 'Die Sonne wärmt das Meer – Wasserdampf steigt hoch und füllt die Wolke!';
    next.lastTone = 'good';
    return { state: next, ok: true, message: next.lastMessage, tone: 'good', effect: 'evaporate', missionComplete: isMissionComplete(next) };
  }

  if (action === 'cloud') {
    if (state.cloudLevel < 100) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Die Wolke ist noch leer! Tippe erst auf die Sonne, damit Wasser verdunstet.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    next.cloudOverMountain = true;
    next.cloudLevel = 0;
    next.sunActive = false;
    next.rainCount += 1;
    next.riverLevel = state.mode === 'drought'
      ? Math.min(100, state.riverLevel + 50)
      : 100;
    next.completedSteps = addStep(next.completedSteps, 'cloud');
    next.lastEffect = 'rain';

    if (state.mode === 'drought' && next.rainCount < state.requiredRains) {
      next.lastMessage = 'Prima! Der trockene Stausee ist halb voll – lass die Sonne nochmal scheinen für mehr Regen!';
    } else if (state.mode === 'rain') {
      next.lastMessage = 'Platsch! Die Wolke regnet über den Bergen – der Fluss ist randvoll!';
    } else {
      next.lastMessage = 'Platsch! Regen füllt Bergfluss & Stausee! Jetzt kann das Wasserwerk pumpen!';
    }
    next.lastTone = 'good';
    return { state: next, ok: true, message: next.lastMessage, tone: 'good', effect: 'rain', missionComplete: isMissionComplete(next) };
  }

  if (action === 'pump') {
    if (state.mode === 'rain') {
      next.lastEffect = 'oops';
      next.lastMessage = 'In Stufe 1 machen wir nur Regen – tippe auf die Sonne oder die Wolke!';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.rainCount < state.requiredRains) {
      next.lastEffect = 'oops';
      next.lastMessage = state.mode === 'drought'
        ? 'Der Stausee braucht noch mehr Regen! Lass es insgesamt 2× regnen.'
        : 'Im Fluss ist noch zu wenig Wasser! Lass es erst über den Bergen regnen.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.towerLevel >= 100 || state.showerDone) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Der Wasserturm wurde schon gefüllt! Jetzt geht es weiter zu Pingos Haus.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    next.towerLevel = 100;
    next.completedSteps = addStep(next.completedSteps, 'pump');
    next.lastEffect = 'pump';
    next.lastMessage = 'Gluck, gluck! Das Wasserwerk pumpt frisches Wasser hoch in den Wasserturm!';
    next.lastTone = 'good';
    return { state: next, ok: true, message: next.lastMessage, tone: 'good', effect: 'pump', missionComplete: isMissionComplete(next) };
  }

  if (action === 'house') {
    if (state.mode === 'rain') {
      next.lastEffect = 'oops';
      next.lastMessage = 'In Stufe 1 machen wir erst mal Regen – Pingo duscht ab Stufe 2!';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.towerLevel < 50 && !state.showerDone) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Im Wasserturm ist noch kein Wasser! Schalte zuerst das Wasserwerk (Pumpe) ein.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.showerDone) {
      next.lastEffect = 'oops';
      next.lastMessage = 'Pingo ist schon blitzsauber geduscht! Jetzt reinigt die Kläranlage das Wasser.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    next.showerActive = true;
    next.showerDone = true;
    next.towerLevel = 35;
    next.wastewaterLevel = 100;
    next.completedSteps = addStep(next.completedSteps, 'house');
    next.lastEffect = 'shower';
    next.lastMessage = state.mode === 'shower'
      ? 'Splish-Splash! Pingo freut sich riesig über seine warme Dusche!'
      : 'Splish-Splash! Pingo ist sauber – jetzt fließt das benutzte Wasser zur Kläranlage!';
    next.lastTone = 'good';
    return { state: next, ok: true, message: next.lastMessage, tone: 'good', effect: 'shower', missionComplete: isMissionComplete(next) };
  }

  if (action === 'treatment') {
    if (state.mode === 'rain' || state.mode === 'shower') {
      next.lastEffect = 'oops';
      next.lastMessage = 'Die Kläranlage kommt ab Stufe 3 dran – schau auf den Tipp!';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    if (state.wastewaterLevel < 50) {
      next.lastEffect = 'oops';
      next.lastMessage = 'In der Kläranlage ist noch kein Wasser! Dreh zuerst Pingos Dusche im Haus auf.';
      next.lastTone = 'warn';
      return { state: next, ok: false, message: next.lastMessage, tone: 'warn', effect: 'oops', missionComplete: false };
    }
    next.wastewaterLevel = 0;
    next.treatmentDone = true;
    next.cleanReturn = true;
    next.showerActive = false;
    next.completedSteps = addStep(next.completedSteps, 'treatment');
    next.lastEffect = 'clean';
    next.lastMessage = 'Blitzsauber! Die Kläranlage reinigt das Wasser und schickt es zurück ins Meer!';
    next.lastTone = 'good';
    return { state: next, ok: true, message: next.lastMessage, tone: 'good', effect: 'clean', missionComplete: isMissionComplete(next) };
  }

  return { state: next, ok: false, message: '', tone: '', effect: '', missionComplete: false };
}
