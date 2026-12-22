import assert from 'node:assert/strict';
import test from 'node:test';
import { applySelectedNumberColors, defaultSelectedNumberColors } from '../../src/ui/position-guide.js';

test('applies independent selected-number colors and exact defaults without changing text contrast', () => {
  const values = new Map();
  const root = { style: { setProperty: (key, value) => values.set(key, value) } };

  assert.deepEqual(defaultSelectedNumberColors, {
    background: '#ffd05f',
    border: '#a1f4f4',
    text: '#171b1c',
  });
  assert.deepEqual(applySelectedNumberColors(null, null, null, root), defaultSelectedNumberColors);
  assert.deepEqual(applySelectedNumberColors('#ffff00', '#0000ff', '#000000', root), {
    background: '#ffff00',
    border: '#0000ff',
    text: '#000000',
  });
  assert.equal(values.get('--selected-number-background-color'), '#ffff00');
  assert.equal(values.get('--selected-number-border-color'), '#0000ff');
  assert.equal(values.get('--selected-number-text-color'), '#000000');

  assert.deepEqual(applySelectedNumberColors('bad-color', '#ffffff', 'bad-color', root), {
    background: defaultSelectedNumberColors.background,
    border: '#ffffff',
    text: defaultSelectedNumberColors.text,
  });
  assert.equal(values.get('--selected-number-background-color'), defaultSelectedNumberColors.background);
  assert.equal(values.get('--selected-number-text-color'), defaultSelectedNumberColors.text);
});