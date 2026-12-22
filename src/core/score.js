import { normalize } from './normalize.js';

export function scoreAnswer(expected, answer, {
  elapsedMs = 0,
  expectedMs = 0,
  replays = 0,
  lang = 'vi',
  diacritics = 'strip',
} = {}) {
  const expectedText = normalize(expected, { lang, diacritics }).text.replace(/\s+/g, '');
  const answerText = normalize(answer, { lang, diacritics }).text.replace(/\s+/g, '');
  const expectedCharacters = [...expectedText];
  const answerCharacters = [...answerText];
  const total = Math.max(expectedCharacters.length, answerCharacters.length);
  let correctChars = 0;

  for (let index = 0; index < Math.min(expectedCharacters.length, answerCharacters.length); index += 1) {
    if (expectedCharacters[index] === answerCharacters[index]) {
      correctChars += 1;
    }
  }

  if (!total) {
    return { correctChars: 0, total: 0, score: 0, perfect: false };
  }

  const accuracy = correctChars / total;
  const expectedDuration = Number.isFinite(expectedMs) ? Math.max(0, expectedMs) : 0;
  const elapsedDuration = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const speed = expectedDuration > 0
    ? Math.min(1, expectedDuration / Math.max(elapsedDuration, 1))
    : 0;
  const replayCount = Number.isFinite(replays)
    ? Math.max(0, Math.min(2, Math.floor(replays)))
    : 0;
  const score = Math.round(1000 * accuracy * (0.8 + 0.2 * speed) * (0.9 ** replayCount));
  const perfect = expectedCharacters.length === answerCharacters.length
    && correctChars === expectedCharacters.length;

  return { correctChars, total, score, perfect };
}