import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDuration, schedule } from '../../src/core/schedule.js';

const baseSettings = {
  secondsPerSignal: 1,
  repeatCount: 1,
  repeatMode: 'perPhrase',
  lang: 'en',
  diacritics: 'strip',
};

test('includes short letter gaps and longer word rests in estimated duration', () => {
  const result = schedule(['AB CD'], baseSettings);

  assert.equal(result.totalMs, 5050);
  assert.deepEqual(
    result.frames.filter(({ frameKind }) => frameKind === 'rest').map(({ durationMs }) => durationMs),
    [150, 750, 150],
  );
});

test('repeats each phrase consecutively in per-phrase mode', () => {
  const result = schedule(['A', 'B'], { ...baseSettings, secondsPerSignal: 0.5, repeatCount: 2 });

  assert.deepEqual(
    result.frames.filter(({ frameKind }) => frameKind === 'signal').map(({ phraseIndex, repeatIndex }) => [phraseIndex, repeatIndex]),
    [[0, 0], [0, 1], [1, 0], [1, 1]],
  );
  assert.equal(result.totalMs, 2000);
});

test('repeats the whole list in list mode and handles one-signal boundaries', () => {
  const result = schedule(['A', 'B'], { ...baseSettings, secondsPerSignal: 0.5, repeatCount: 2, repeatMode: 'wholeList' });

  assert.deepEqual(
    result.frames.filter(({ frameKind }) => frameKind === 'signal').map(({ phraseIndex, repeatIndex }) => [phraseIndex, repeatIndex]),
    [[0, 0], [1, 0], [0, 1], [1, 1]],
  );
  assert.equal(schedule(['A'], { ...baseSettings, secondsPerSignal: 0.5 }).totalMs, 500);
});

test('uses the player language field when applying Vietnamese Telex encoding', () => {
  const result = schedule(['Dũng'], {
    secondsPerSignal: 0.5,
    repeatCount: 1,
    repeatMode: 'perPhrase',
    language: 'en',
    diacritics: 'telex',
  });

  assert.deepEqual(
    result.frames.filter(({ frameKind }) => frameKind === 'signal').map(({ char }) => char),
    ['D', 'U', 'N', 'G'],
  );
});

test('formats zero, minute and hour boundaries in the selected language', () => {
  assert.match(formatDuration(0, 'vi'), /0/);
  assert.match(formatDuration(60_000, 'en'), /1 minute/);
  assert.match(formatDuration(3_600_000, 'vi'), /1 giờ/);
});