function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return seed >>> 0;
  }

  let hash = 2166136261;

  for (const character of String(seed)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function seededRandom(seed) {
  let state = hashSeed(seed);

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function candidatesFor(bank, lang, level) {
  if (Array.isArray(bank)) {
    return bank.filter((phrase) => phrase.lang === lang && phrase.level === level);
  }

  const languageBank = bank?.[lang];
  const selected = languageBank?.[level] ?? bank?.[level];

  if (!Array.isArray(selected)) {
    return [];
  }

  return selected.filter((phrase) => !phrase.lang || phrase.lang === lang)
    .filter((phrase) => !phrase.level || phrase.level === level);
}

export function pickRandomPhrases(bank, { lang = 'vi', level = 'easy', count = 5, seed } = {}) {
  const candidates = candidatesFor(bank, lang, level);
  const requestedCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 5;
  const random = seed === undefined ? Math.random : seededRandom(seed);

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]];
  }

  return candidates.slice(0, requestedCount);
}