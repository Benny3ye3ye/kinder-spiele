// Reine, testbare Kaufladen-Rechenlogik (alle Beträge strikt als ganze Cent-Werte!)

import { getItemsForCategory } from './items.js';

/**
 * Summiert ein Array von ganzzahligen Cent-Beträgen.
 */
export function sumMoney(coins) {
  if (!Array.isArray(coins)) return 0;
  return coins.reduce((acc, val) => acc + (Number.isInteger(val) && val > 0 ? val : 0), 0);
}

/**
 * Formatiert einen Cent-Betrag kindgerecht auf Deutsch (z. B. 300 -> "3 €", 70 -> "70 ct", 150 -> "1,50 €").
 */
export function formatMoney(cents, preferCents = false) {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  if (safe === 0) return preferCents ? '0 ct' : '0 €';
  if (safe < 100) return `${safe} ct`;
  if (safe % 100 === 0) return `${safe / 100} €`;
  const euros = Math.floor(safe / 100);
  const rest = String(safe % 100).padStart(2, '0');
  return `${euros},${rest} €`;
}

/**
 * Prüft, ob der gelegte Betrag exakt, zu wenig oder zu viel ist.
 */
export function evaluatePayment(trayCoins, targetCents) {
  const currentCents = sumMoney(trayCoins);
  const diffCents = targetCents - currentCents;
  const status = diffCents === 0 ? 'exact' : diffCents > 0 ? 'too_little' : 'too_much';
  return {
    status,
    currentCents,
    targetCents,
    diffCents
  };
}

/**
 * Findet den klügsten nächsten Schritt (Greedy-Münzhilfe oder Hinweis zum Wegnehmen).
 */
export function findBestHint(trayCoins, targetCents, denominations) {
  const currentCents = sumMoney(trayCoins);
  const preferCents = targetCents < 100;

  if (currentCents === targetCents) {
    return {
      action: 'pay',
      coinCents: null,
      remainingCents: 0,
      excessCents: 0,
      message: 'Das stimmt genau! Tippe jetzt auf „Bezahlen!“'
    };
  }

  if (currentCents > targetCents) {
    const excessCents = currentCents - targetCents;
    const sortedTray = [...trayCoins].sort((a, b) => a - b);
    const exactMatch = sortedTray.find((c) => c === excessCents);
    const smallestEnough = sortedTray.find((c) => c >= excessCents);
    const suggested = exactMatch || smallestEnough || sortedTray[sortedTray.length - 1];
    return {
      action: 'remove',
      coinCents: suggested,
      remainingCents: 0,
      excessCents,
      message: `Das sind ${formatMoney(excessCents, preferCents)} zu viel – tippe auf ${formatMoney(suggested, preferCents)} auf dem Teller, um es wegzunehmen!`
    };
  }

  const remainingCents = targetCents - currentCents;
  const sortedDenoms = [...denominations].sort((a, b) => b - a);
  const bestCoin = sortedDenoms.find((d) => d <= remainingCents) || sortedDenoms[sortedDenoms.length - 1];

  return {
    action: 'add',
    coinCents: bestCoin,
    remainingCents,
    excessCents: 0,
    message: `Tipp: Lege als Nächstes ${formatMoney(bestCoin, bestCoin < 100)} auf den Teller!`
  };
}

function randomInt(min, max, rng) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickRandom(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Erzeugt eine kindgerechte Aufgabe für die gewählte Stufe (rein, mit injizierbarem rng).
 */
export function generateTask(level, recentSignatures = [], rng = Math.random) {
  const pool = getItemsForCategory(level.category);
  const recentSet = new Set(Array.isArray(recentSignatures) ? recentSignatures.slice(-4) : []);
  const step = level.category === 'cent' ? 10 : 100;

  let fallbackTask = null;

  for (let attempt = 0; attempt < 40; attempt++) {
    let task = null;

    if (level.mode === 'change') {
      // Stufe 6: Kunde zahlt mit 5 € oder 10 € Schein
      const item = pickRandom(pool, rng);
      const paidCents = rng() < 0.5 ? 500 : 1000;
      const minPrice = paidCents === 500 ? 100 : 300;
      const maxPrice = paidCents - 100;
      const stepsMin = Math.round(minPrice / 100);
      const stepsMax = Math.round(maxPrice / 100);
      const priceCents = randomInt(stepsMin, stepsMax, rng) * 100;
      const targetCents = paidCents - priceCents;

      task = {
        mode: 'change',
        items: [{ id: item.id, name: item.name, svg: item.svg, priceCents }],
        totalPriceCents: priceCents,
        paidCents,
        targetCents,
        denominations: [...level.denominations],
        signature: `chg:${item.id}:${priceCents}:${paidCents}`
      };
    } else {
      const [minCount, maxCount] = level.itemCount || [1, 1];
      const count = minCount === maxCount ? minCount : randomInt(minCount, maxCount, rng);

      if (count === 1) {
        const item = pickRandom(pool, rng);
        const low = Math.max(level.minTotalCents, item.minPrice || level.minTotalCents);
        const high = Math.min(level.maxTotalCents, item.maxPrice || level.maxTotalCents);
        const effectiveLow = low <= high ? low : level.minTotalCents;
        const effectiveHigh = low <= high ? high : level.maxTotalCents;
        const stepsLow = Math.ceil(effectiveLow / step);
        const stepsHigh = Math.floor(effectiveHigh / step);
        const priceCents = randomInt(stepsLow, stepsHigh, rng) * step;

        task = {
          mode: 'pay',
          items: [{ id: item.id, name: item.name, svg: item.svg, priceCents }],
          totalPriceCents: priceCents,
          paidCents: 0,
          targetCents: priceCents,
          denominations: [...level.denominations],
          signature: `1:${item.id}:${priceCents}`
        };
      } else {
        // 2 verschiedene Artikel
        const first = pickRandom(pool, rng);
        const others = pool.filter((p) => p.id !== first.id);
        const second = others.length > 0 ? pickRandom(others, rng) : first;

        const stepsLow = Math.ceil(level.minTotalCents / step);
        const stepsHigh = Math.floor(level.maxTotalCents / step);
        const totalSteps = randomInt(stepsLow, stepsHigh, rng);
        const p1Steps = randomInt(1, Math.max(1, totalSteps - 1), rng);
        const p2Steps = totalSteps - p1Steps;

        const p1 = p1Steps * step;
        const p2 = p2Steps * step;
        const totalPriceCents = p1 + p2;

        task = {
          mode: 'pay',
          items: [
            { id: first.id, name: first.name, svg: first.svg, priceCents: p1 },
            { id: second.id, name: second.name, svg: second.svg, priceCents: p2 }
          ],
          totalPriceCents,
          paidCents: 0,
          targetCents: totalPriceCents,
          denominations: [...level.denominations],
          signature: `2:${first.id}:${p1}:${second.id}:${p2}`
        };
      }
    }

    if (!fallbackTask) fallbackTask = task;
    if (!recentSet.has(task.signature)) {
      return task;
    }
  }

  return fallbackTask;
}
