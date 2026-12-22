import { encode } from './encode.js';
import { normalize } from './normalize.js';
import { semaphore } from '../../data/semaphore.js';

const SHORT_REST_MS = 150;
const WORD_REST_MS = 750;

function makeRestFrame({ phraseIndex, repeatIndex, charIndex, startMs, durationMs }) {
  return {
    phraseIndex,
    repeatIndex,
    charIndex,
    token: 'REST',
    leftPosition: semaphore.REST.leftPosition,
    rightPosition: semaphore.REST.rightPosition,
    startMs,
    durationMs,
    frameKind: 'rest',
  };
}

export function schedule(phrases, settings = {}) {
  if (!Array.isArray(phrases)) {
    throw new TypeError('phrases must be an array');
  }

  const phraseTexts = phrases
    .map((phrase) => String(typeof phrase === 'string' ? phrase : phrase?.text ?? ''))
    .filter((phrase) => phrase.trim());
  const secondsPerSignal = Number.isFinite(settings.secondsPerSignal)
    ? Math.max(0.5, Math.min(3, settings.secondsPerSignal))
    : 1.2;
  const signalDurationMs = Math.round(secondsPerSignal * 1000);
  const repeatCount = Number.isInteger(settings.repeatCount)
    ? Math.max(1, Math.min(10, settings.repeatCount))
    : 1;
  const repeatMode = settings.repeatMode === 'wholeList' ? 'wholeList' : 'perPhrase';
  const runs = [];

  if (repeatMode === 'wholeList') {
    for (let repeatIndex = 0; repeatIndex < repeatCount; repeatIndex += 1) {
      phraseTexts.forEach((text, phraseIndex) => runs.push({ text, phraseIndex, repeatIndex }));
    }
  } else {
    phraseTexts.forEach((text, phraseIndex) => {
      for (let repeatIndex = 0; repeatIndex < repeatCount; repeatIndex += 1) {
        runs.push({ text, phraseIndex, repeatIndex });
      }
    });
  }

  const frames = [];
  let totalMs = 0;

  for (const run of runs) {
    const normalized = normalize(run.text, {
      lang: settings.language ?? settings.lang ?? 'vi',
      diacritics: settings.diacritics ?? 'strip',
    });
    const signals = encode(normalized.text);
    let charIndex = 0;

    for (let index = 0; index < signals.length; index += 1) {
      const current = signals[index];

      if (current.token === 'REST') {
        frames.push(makeRestFrame({
          ...run,
          charIndex: Math.max(0, charIndex - 1),
          startMs: totalMs,
          durationMs: WORD_REST_MS,
        }));
        totalMs += WORD_REST_MS;
        continue;
      }

      frames.push({
        phraseIndex: run.phraseIndex,
        repeatIndex: run.repeatIndex,
        charIndex,
        token: current.token,
        leftPosition: current.left,
        rightPosition: current.right,
        char: current.char,
        startMs: totalMs,
        durationMs: signalDurationMs,
        frameKind: 'signal',
      });
      totalMs += signalDurationMs;
      charIndex += 1;

      if (signals[index + 1] && signals[index + 1].token !== 'REST') {
        frames.push(makeRestFrame({
          ...run,
          charIndex: charIndex - 1,
          startMs: totalMs,
          durationMs: SHORT_REST_MS,
        }));
        totalMs += SHORT_REST_MS;
      }
    }
  }

  return { frames, totalMs };
}

function formatUnit(value, unit, locale) {
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit,
    unitDisplay: 'long',
  }).format(value);
}

export function formatDuration(milliseconds, lang = 'vi') {
  const totalSeconds = Number.isFinite(milliseconds)
    ? Math.max(0, Math.ceil(milliseconds / 1000))
    : 0;
  const locale = lang === 'en' ? 'en' : 'vi';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts = [];

  if (hours) parts.push(formatUnit(hours, 'hour', locale));
  if (minutes) parts.push(formatUnit(minutes, 'minute', locale));
  if (seconds || parts.length === 0) parts.push(formatUnit(seconds, 'second', locale));

  return parts.join(' ');
}