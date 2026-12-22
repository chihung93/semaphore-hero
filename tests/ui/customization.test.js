import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const styles = await readFile(new URL('../../src/styles.css', import.meta.url), 'utf8');

test('arm and number colors use picker rows without square preset swatches', async () => {
  const settings = await readFile(new URL('../../src/ui/settings.js', import.meta.url), 'utf8');

  assert.match(settings, /function makeColorField/);
  assert.match(settings, /picker\.type = 'color'/);
  assert.doesNotMatch(settings, /armColorPresets|arm-color-swatch|arm-color-presets/);
  assert.doesNotMatch(styles, /arm-color-swatch|arm-color-presets/);
});

test('the position dial is transparent and every selected marker shares the configurable style', () => {
  const dialRules = [...styles.matchAll(/(?:#app\s+)?\.position-dial\s*\{([^}]*)\}/gu)]
    .map(([, declarations]) => declarations);

  assert.ok(dialRules.length >= 2);
  for (const declarations of dialRules) {
    assert.match(declarations, /border:\s*0\s*;/u);
    assert.match(declarations, /background:\s*transparent\s*;/u);
    assert.match(declarations, /box-shadow:\s*none\s*;/u);
    assert.doesNotMatch(declarations, /background-image|overflow:\s*hidden/u);
  }
  const selectedStyle = [...styles.matchAll(/#app \.position-dial-marker\[data-left-active="true"\],\s*#app \.position-dial-marker\[data-right-active="true"\]\s*\{([^}]*)\}/gu)];
  assert.equal(selectedStyle.length, 1);
  assert.match(selectedStyle[0][1], /background:\s*var\(--selected-number-background-color,\s*#ffd05f\)/u);
  assert.match(selectedStyle[0][1], /outline:\s*2px solid var\(--selected-number-border-color,\s*#a1f4f4\)/u);
  assert.match(selectedStyle[0][1], /color:\s*var\(--selected-number-text-color,\s*#171b1c\)/u);
  assert.match(selectedStyle[0][1], /outline-offset:\s*2px/u);
  assert.doesNotMatch(styles, /--selected-number-color/u);
});

test('customization exposes separate background, border, and text color pickers', async () => {
  const settings = await readFile(new URL('../../src/ui/settings.js', import.meta.url), 'utf8');
  const translations = await readFile(new URL('../../data/i18n.json', import.meta.url), 'utf8');

  for (const key of [
    'selectedNumberBackgroundColor',
    'selectedNumberBorderColor',
    'selectedNumberTextColor',
  ]) {
    assert.match(settings, new RegExp(`makeColorField\\('${key}', '${key}'`));
    assert.ok(translations.includes(`"${key}"`));
  }
  assert.doesNotMatch(settings, /selectedNumberColor/);
});