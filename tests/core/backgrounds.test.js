import assert from 'node:assert/strict';
import test from 'node:test';
import { gameBackgrounds } from '../../src/core/backgrounds.js';
import { applyGameBackground } from '../../src/ui/background.js';

test('defines the current backdrop and all six original game-style scenes in one list', () => {
  assert.deepEqual(gameBackgrounds.map(({ id }) => id), [
    'current', 'pixel-forest', 'sunny-beach', 'night-city', 'space', 'castle', 'candy-land',
  ]);
  assert.ok(gameBackgrounds.every(({ art, shade, stageShade }) => art.includes('gradient')
    && shade.includes('gradient') && stageShade.includes('gradient') && !/url\(/iu.test(art)));
});

test('applies a selected scene immediately and falls back safely for an unknown id', () => {
  const values = new Map();
  const root = {
    dataset: {},
    style: { setProperty: (key, value) => values.set(key, value) },
  };

  assert.equal(applyGameBackground('space', root), 'space');
  assert.equal(root.dataset.backgroundId, 'space');
  assert.equal(values.get('--background-art'), gameBackgrounds.find(({ id }) => id === 'space').art);
  assert.equal(values.get('--background-stage-shade'), gameBackgrounds.find(({ id }) => id === 'space').stageShade);

  assert.equal(applyGameBackground('missing', root), 'current');
  assert.equal(root.dataset.backgroundId, 'current');
});