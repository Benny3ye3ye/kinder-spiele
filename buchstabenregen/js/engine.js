// Reine, testbare Spiellogik für Buchstaben-Regen! (Buchstaben, Umlaute, Silben & Wörter)

export const QWERTZ_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P', 'Ü'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä'],
  ['Y', 'X', 'C', 'V', 'B', 'N', 'M']
];

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Ä', 'Ö', 'Ü']);

export const VALID_KEYS = new Set(QWERTZ_ROWS.flat());

const UMLAUTS = ['Ä', 'Ö', 'Ü'];

/**
 * Normalisiert eine Tastatureingabe auf einen gültigen deutschen Großbuchstaben (A-Z, Ä, Ö, Ü).
 * Gibt null zurück, falls es kein spielbarer Buchstabe ist.
 */
export function normalizeKey(rawKey) {
  if (typeof rawKey !== 'string') return null;
  const trimmed = rawKey.trim();
  if (trimmed.length !== 1) return null;
  const upper = trimmed.toLocaleUpperCase('de-DE');
  return VALID_KEYS.has(upper) ? upper : null;
}

/**
 * Bestimmt das nächste erwartete Zeichen (für Tipp-Leuchten und Status-Hilfe).
 * Bevorzugt einen bereits an-getippten Ballon (typedCount > 0) oder die activeId,
 * sonst den am weitesten unten schwebenden Ballon.
 */
export function getNextExpectedChar(balloons, activeId = null) {
  if (!Array.isArray(balloons) || balloons.length === 0) return null;

  const activeBalloons = balloons.filter((b) => b && !b.popped && b.typedCount < b.text.length);
  if (activeBalloons.length === 0) return null;

  const locked = activeBalloons.find((b) => b.typedCount > 0)
    || (activeId != null ? activeBalloons.find((b) => b.id === activeId) : null);

  const chosen = locked || activeBalloons.reduce((lowest, b) => (b.y > lowest.y ? b : lowest), activeBalloons[0]);
  return {
    balloonId: chosen.id,
    balloon: chosen,
    char: chosen.text[chosen.typedCount] || null
  };
}

/**
 * Prüft eine Tasteneingabe gegen alle aktiven Ballons (rein/ohne Mutation).
 * - Wenn bereits eine Silbe/ein Wort begonnen wurde (typedCount > 0), muss dessen nächster Buchstabe passen.
 * - Sonst wird unter allen Ballons mit passendem Anfangsbuchstaben der tiefste (höchstes y) getroffen.
 */
export function matchInput(balloons, rawKey, activeId = null) {
  const char = normalizeKey(rawKey);
  if (!char) {
    return {
      matched: false,
      completed: false,
      char: null,
      balloonId: null,
      nextTypedCount: 0,
      expectedChar: getNextExpectedChar(balloons, activeId)?.char || null,
      reason: 'invalid'
    };
  }

  const activeBalloons = (Array.isArray(balloons) ? balloons : [])
    .filter((b) => b && !b.popped && b.typedCount < b.text.length);

  if (activeBalloons.length === 0) {
    return {
      matched: false,
      completed: false,
      char,
      balloonId: null,
      nextTypedCount: 0,
      expectedChar: null,
      reason: 'empty'
    };
  }

  const inProgress = activeBalloons.find((b) => b.typedCount > 0);
  if (inProgress) {
    const expected = inProgress.text[inProgress.typedCount];
    if (expected === char) {
      const nextTypedCount = inProgress.typedCount + 1;
      return {
        matched: true,
        completed: nextTypedCount >= inProgress.text.length,
        char,
        balloonId: inProgress.id,
        nextTypedCount,
        expectedChar: inProgress.text[nextTypedCount] || null,
        reason: 'hit'
      };
    }
    return {
      matched: false,
      completed: false,
      char,
      balloonId: inProgress.id,
      nextTypedCount: inProgress.typedCount,
      expectedChar: expected,
      reason: 'miss'
    };
  }

  const matching = activeBalloons.filter((b) => b.text[0] === char);
  if (matching.length > 0) {
    const best = matching.reduce((lowest, b) => (b.y > lowest.y ? b : lowest), matching[0]);
    const nextTypedCount = 1;
    return {
      matched: true,
      completed: nextTypedCount >= best.text.length,
      char,
      balloonId: best.id,
      nextTypedCount,
      expectedChar: best.text[nextTypedCount] || null,
      reason: 'hit'
    };
  }

  const fallback = getNextExpectedChar(activeBalloons, activeId);
  return {
    matched: false,
    completed: false,
    char,
    balloonId: fallback ? fallback.balloonId : null,
    nextTypedCount: 0,
    expectedChar: fallback ? fallback.char : null,
    reason: 'miss'
  };
}

/**
 * Wählt das nächste Ziel (Buchstabe, Silbe oder Wort) für eine Stufe.
 * Vermeidet doppelte aktive Ballons und unmittelbare Wiederholungen.
 */
export function pickNextTarget(level, recentTargets = [], activeTexts = [], rng = Math.random) {
  const pool = Array.isArray(level?.pool) && level.pool.length > 0 ? level.pool : ['A'];
  const activeSet = new Set(activeTexts);
  const recentSet = new Set(recentTargets.slice(-3));

  // In Stufe 4 (Umlaute) extra häufig Ä, Ö, Ü einstreuen
  if (level?.umlautBoost && rng() < 0.34) {
    const umlautCandidates = UMLAUTS.filter((u) => !activeSet.has(u) && !recentSet.has(u));
    const fallbackUmlauts = UMLAUTS.filter((u) => !activeSet.has(u));
    const source = umlautCandidates.length > 0 ? umlautCandidates : fallbackUmlauts;
    if (source.length > 0) {
      return source[Math.floor(rng() * source.length)];
    }
  }

  let candidates = pool.filter((item) => !activeSet.has(item) && !recentSet.has(item));
  if (candidates.length === 0) {
    candidates = pool.filter((item) => !activeSet.has(item));
  }
  if (candidates.length === 0) {
    candidates = pool;
  }

  return candidates[Math.floor(rng() * candidates.length)];
}

/**
 * Berechnet den Geschwindigkeitsfaktor für 🐢 Langsam vs. 🐇 Normal.
 */
export function computeSpeedMultiplier(slowMode) {
  return slowMode ? 0.56 : 1.0;
}

/**
 * Berechnet eine freundliche X-Position (in %), sodass mehrere Ballons sich nicht überlappen.
 */
export function pickLaneX(activeBalloons = [], isWide = false, rng = Math.random) {
  const minX = isWide ? 22 : 14;
  const maxX = isWide ? 78 : 86;
  const minDist = isWide ? 36 : 24;

  let bestX = minX + rng() * (maxX - minX);
  let bestScore = -1;

  for (let attempt = 0; attempt < 12; attempt++) {
    const x = minX + rng() * (maxX - minX);
    let nearest = 100;
    for (const b of activeBalloons) {
      nearest = Math.min(nearest, Math.abs(x - b.x));
    }
    if (nearest >= minDist) return Math.round(x * 10) / 10;
    if (nearest > bestScore) {
      bestScore = nearest;
      bestX = x;
    }
  }
  return Math.round(bestX * 10) / 10;
}
