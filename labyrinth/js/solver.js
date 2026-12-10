// BFS-Löser & Simulator für Pinguin-Pfad!
// Befehle: 'F' (Vorwärts), 'L' (Links drehen), 'R' (Rechts drehen), 'F2' (2× Vorwärts)

import { isWalkable } from './levels.js';

// Richtungs-Vektoren: 0=Ost, 1=Süd, 2=West, 3=Nord
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

export function stepTile(parsed, state, cmd) {
  const { x, y, dir, starMask } = state;

  if (cmd === 'L') {
    return { ok: true, state: { x, y, dir: (dir + 3) % 4, starMask }, subSteps: [{ kind: 'turn', dir: (dir + 3) % 4, delta: -90 }] };
  }
  if (cmd === 'R') {
    return { ok: true, state: { x, y, dir: (dir + 1) % 4, starMask }, subSteps: [{ kind: 'turn', dir: (dir + 1) % 4, delta: 90 }] };
  }

  const repeat = cmd === 'F2' ? 2 : 1;
  let cx = x;
  let cy = y;
  let mask = starMask;
  const subSteps = [];

  for (let i = 0; i < repeat; i++) {
    const nx = cx + DX[dir];
    const ny = cy + DY[dir];
    if (!isWalkable(parsed, nx, ny)) {
      let reason = 'water';
      if (nx >= 0 && ny >= 0 && nx < parsed.cols && ny < parsed.rows) {
        const t = parsed.tiles[ny][nx].type;
        if (t === 'igloo' || t === 'snowman' || t === 'iceberg') reason = t;
      }
      subSteps.push({ kind: 'bump', x: cx, y: cy, targetX: nx, targetY: ny, reason });
      return {
        ok: false,
        reason,
        state: { x: cx, y: cy, dir, starMask: mask },
        subSteps
      };
    }

    cx = nx;
    cy = ny;
    const tile = parsed.tiles[cy][cx];
    let collectedStar = -1;
    if (tile.starIndex >= 0 && !(mask & (1 << tile.starIndex))) {
      mask |= 1 << tile.starIndex;
      collectedStar = tile.starIndex;
    }
    subSteps.push({ kind: 'move', x: cx, y: cy, collectedStar });
  }

  return {
    ok: true,
    state: { x: cx, y: cy, dir, starMask: mask },
    subSteps
  };
}

export function isGoalState(parsed, state) {
  const allStarsMask = (1 << parsed.stars.length) - 1;
  return state.x === parsed.fish.x && state.y === parsed.fish.y && state.starMask === allStarsMask;
}

export function simulateProgram(parsed, commands) {
  let state = {
    x: parsed.start.x,
    y: parsed.start.y,
    dir: parsed.start.dir,
    starMask: 0
  };

  for (let i = 0; i < commands.length; i++) {
    const res = stepTile(parsed, state, commands[i]);
    state = res.state;
    if (!res.ok) {
      return {
        status: 'bump',
        failIndex: i,
        reason: res.reason,
        state
      };
    }
  }

  const allStarsMask = (1 << parsed.stars.length) - 1;
  const onFish = state.x === parsed.fish.x && state.y === parsed.fish.y;
  if (onFish && state.starMask === allStarsMask) {
    return { status: 'win', failIndex: -1, state };
  }
  if (onFish && state.starMask !== allStarsMask) {
    return { status: 'missing_star', failIndex: -1, state };
  }
  return { status: 'short', failIndex: -1, state };
}

export function solveBFS(parsed, startState = null, allowDouble = false) {
  const init = startState || {
    x: parsed.start.x,
    y: parsed.start.y,
    dir: parsed.start.dir,
    starMask: 0
  };

  if (isGoalState(parsed, init)) return [];

  const actions = allowDouble ? ['F2', 'F', 'L', 'R'] : ['F', 'L', 'R'];
  const keyOf = (s) => `${s.x},${s.y},${s.dir},${s.starMask}`;

  const visited = new Set([keyOf(init)]);
  const queue = [{ state: init, path: [] }];
  let head = 0;

  while (head < queue.length) {
    const { state, path } = queue[head++];

    for (const cmd of actions) {
      const res = stepTile(parsed, state, cmd);
      if (!res.ok) continue;
      const next = res.state;
      const k = keyOf(next);
      if (visited.has(k)) continue;
      visited.add(k);
      const nextPath = [...path, cmd];
      if (isGoalState(parsed, next)) {
        return nextPath;
      }
      queue.push({ state: next, path: nextPath });
    }
  }

  return null;
}

// Intelligenter Tipp für ein 6-jähriges Kind:
// Analysiert das aktuelle Programm und liefert entweder:
//  - { type: 'run' } wenn der Plan schon zum Fisch führt
//  - { type: 'fix', failIndex, reason } wenn ein Baustein ins Wasser/Hindernis führt
//  - { type: 'add', cmd } für den nächsten optimalen Schritt
//  - { type: 'trim', trimIndex } wenn der Plan zu lang/verirrt ist
export function getSmartHint(parsed, program, allowDouble) {
  const sim = simulateProgram(parsed, program);

  if (sim.status === 'win') {
    return { type: 'run' };
  }

  if (sim.status === 'bump') {
    return { type: 'fix', failIndex: sim.failIndex, reason: sim.reason };
  }

  const remainingBudget = parsed.maxSteps - program.length;
  const fromHere = solveBFS(parsed, sim.state, allowDouble);

  if (fromHere && fromHere.length > 0 && fromHere.length <= remainingBudget) {
    // Prüfe auch, ob der letzte Befehl nicht gerade unnötig im Kreis gedreht hat
    // (z.B. L dann R wäre rückgängig machen -> besser den letzten falschen Schritt zeigen)
    const last = program[program.length - 1];
    const next = fromHere[0];
    if ((last === 'L' && next === 'R') || (last === 'R' && next === 'L')) {
      return { type: 'trim', trimIndex: program.length - 1 };
    }
    return { type: 'add', cmd: next };
  }

  // Sonst rückwärts suchen, bis zu welchem Präfix noch ein optimaler Weg ins Budget passt
  for (let cut = program.length - 1; cut >= 0; cut--) {
    const subSim = simulateProgram(parsed, program.slice(0, cut));
    if (subSim.status === 'bump') continue;
    const sol = solveBFS(parsed, subSim.state, allowDouble);
    if (sol && sol.length <= parsed.maxSteps - cut) {
      return { type: 'trim', trimIndex: cut };
    }
  }

  const full = solveBFS(parsed, null, allowDouble);
  if (full && full.length > 0) {
    return { type: 'add', cmd: full[0] };
  }
  return null;
}
