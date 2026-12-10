// Schneller Breitensuche-Löser (BFS) für den intelligenten „💡 Tipp“-Button

const GRID = 6;

function stateKey(positions) {
  return positions.join(',');
}

function buildGrid(cars, positions) {
  const grid = new Int8Array(GRID * GRID).fill(-1);
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const pos = positions[i];
    if (car.horizontal) {
      const row = car.y * GRID;
      for (let d = 0; d < car.size; d++) {
        grid[row + pos + d] = i;
      }
    } else {
      for (let d = 0; d < car.size; d++) {
        grid[(pos + d) * GRID + car.x] = i;
      }
    }
  }
  return grid;
}

/**
 * Berechnet den optimalen nächsten Zug vom aktuellen Brettzustand.
 * Rückgabe: { carIndex, carId, targetPos, delta, totalMoves } oder null.
 */
export function findNextOptimalMove(cars, maxStates = 18000) {
  const goalIdx = cars.findIndex((c) => c.isGoal);
  if (goalIdx < 0) return null;

  const startPos = cars.map((c) => (c.horizontal ? c.x : c.y));
  const startGrid = buildGrid(cars, startPos);

  // Prüfe, ob der Weg für das rote Auto schon komplett frei ist!
  const goalCar = cars[goalIdx];
  const gx = startPos[goalIdx];
  let directClear = true;
  for (let col = gx + goalCar.size; col < GRID; col++) {
    if (startGrid[goalCar.y * GRID + col] !== -1) {
      directClear = false;
      break;
    }
  }
  if (directClear) {
    return {
      carIndex: goalIdx,
      carId: goalCar.id,
      targetPos: GRID - goalCar.size + 1,
      delta: 1,
      totalMoves: 1
    };
  }

  const visited = new Set([stateKey(startPos)]);
  // Queue speichert: { pos, firstMove, depth }
  const queue = [{ pos: startPos, firstMove: null, depth: 0 }];
  let head = 0;

  while (head < queue.length && visited.size < maxStates) {
    const { pos, firstMove, depth } = queue[head++];
    const grid = buildGrid(cars, pos);

    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      const cur = pos[i];

      // Rückwärts (links / hoch)
      for (let next = cur - 1; next >= 0; next--) {
        const cell = car.horizontal ? car.y * GRID + next : next * GRID + car.x;
        if (grid[cell] !== -1) break;
        const nextPos = pos.slice();
        nextPos[i] = next;
        const key = stateKey(nextPos);
        if (!visited.has(key)) {
          visited.add(key);
          const fm = firstMove || { carIndex: i, carId: car.id, targetPos: next, delta: next - cur };
          queue.push({ pos: nextPos, firstMove: fm, depth: depth + 1 });
        }
      }

      // Vorwärts (rechts / runter)
      const maxStart = GRID - car.size;
      for (let next = cur + 1; next <= maxStart; next++) {
        const lead = next + car.size - 1;
        const cell = car.horizontal ? car.y * GRID + lead : lead * GRID + car.x;
        if (grid[cell] !== -1) break;
        const nextPos = pos.slice();
        nextPos[i] = next;

        // Ziel erreicht? (rotes Auto berührt den rechten Rand)
        if (i === goalIdx && next === maxStart) {
          const fm = firstMove || { carIndex: i, carId: car.id, targetPos: next, delta: next - cur };
          return { ...fm, totalMoves: depth + 1 };
        }

        const key = stateKey(nextPos);
        if (!visited.has(key)) {
          visited.add(key);
          const fm = firstMove || { carIndex: i, carId: car.id, targetPos: next, delta: next - cur };
          queue.push({ pos: nextPos, firstMove: fm, depth: depth + 1 });
        }
      }
    }
  }

  return null;
}
