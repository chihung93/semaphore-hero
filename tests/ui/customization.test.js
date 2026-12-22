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

test('shared buttons fit Vietnamese diacritics without fixed widths or clipped labels', () => {
  const sharedButton = styles.match(/(?:^|\n)button\s*\{([^}]*)\}/u)?.[1];
  const gameButton = styles.match(/#app button\s*\{([^}]*)\}/u)?.[1];
  const defaultButton = styles.match(/\.color-setting-default\s*\{([^}]*)\}/u)?.[1];

  assert.ok(sharedButton);
  assert.ok(gameButton);
  assert.ok(defaultButton);
  for (const declarations of [sharedButton, gameButton]) {
    assert.match(declarations, /min-width:\s*44px/u);
    assert.match(declarations, /padding[^:]*:\s*[^;]*\d+px/u);
    assert.match(declarations, /line-height:\s*1\.[45]/u);
    assert.match(declarations, /white-space:\s*nowrap/u);
    assert.doesNotMatch(declarations, /(?:^|\n)\s*width:\s*\d+px/u);
  }
  assert.doesNotMatch(defaultButton, /(?:^|\n)\s*width:\s*\d+px|(?:^|\n)\s*min-width:\s*78px/u);
});

test('color setting controls stay intact below their wrapping labels on narrow screens', () => {
  const colorRow = styles.match(/\.color-setting-field\s*\{([^}]*)\}/u)?.[1];
  const narrowStyles = styles.match(/@media\s*\(max-width:\s*480px\)\s*\{([\s\S]*?)\n\}/u)?.[1];

  assert.ok(colorRow);
  assert.match(colorRow, /minmax\(0,\s*1fr\)/u);
  assert.match(colorRow, /max-content/u);
  assert.ok(narrowStyles);
  assert.match(narrowStyles, /\.color-setting-field/u);
  assert.match(narrowStyles, /grid-template-columns:\s*60px\s+max-content/u);
  assert.match(narrowStyles, /grid-column:\s*1\s*\/\s*-1/u);
  assert.match(styles, /\.settings-panel\s*\{[^}]*min-width:\s*0/u);
});

test('shared title and range-control line boxes do not clip or extend beyond their rows', () => {
  assert.match(styles, /#app \.app-title\s*\{[^}]*line-height:\s*1\.65/u);
  assert.match(styles, /#app \.settings-grid input\[type="range"\]\s*\{[^}]*max-width:\s*100%[^}]*margin-inline:\s*0/u);
  assert.match(styles, /#app \.chart-cell\s*\{[^}]*overflow-wrap:\s*anywhere[^}]*white-space:\s*normal/u);
});