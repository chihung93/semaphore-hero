import assert from 'node:assert/strict';
import test from 'node:test';
import { restoreSettings } from '../../src/core/settings.js';

const characterIds = ['cute-cat-hero'];

test('restores defaults when stored settings are missing or malformed', () => {
  assert.deepEqual(restoreSettings(null, characterIds), {
    language: 'vi',
    difficulty: 'easy',
    characterId: 'cute-cat-hero',
    characterSelectionVersion: 5,
    secondsPerSignal: 1.2,
    repeatCount: 1,
    repeatMode: 'perPhrase',
    diacritics: 'strip',
    showCurrentText: true,
    muted: false,
    leftArmColor: null,
    rightArmColor: null,
    selectedNumberBackgroundColor: null,
    selectedNumberBorderColor: null,
    selectedNumberTextColor: null,
    fontId: 'noto-sans',
    backgroundId: 'current',
  });
  assert.equal(restoreSettings('bad data', characterIds).language, 'vi');
});

test('preserves valid settings and ignores unrecognized stored properties', () => {
  assert.deepEqual(restoreSettings({
    language: 'en',
    difficulty: 'hard',
    characterId: 'cute-cat-hero',
    characterSelectionVersion: 5,
    secondsPerSignal: 2.4,
    repeatCount: 7,
    repeatMode: 'wholeList',
    diacritics: 'telex',
    showCurrentText: false,
    muted: true,
    leftArmColor: '#12abef',
    rightArmColor: '#abcdef',
    selectedNumberBackgroundColor: '#ffe100',
    selectedNumberBorderColor: '#13abef',
    selectedNumberTextColor: '#000000',
    fontId: 'vt323',
    backgroundId: 'space',
    injected: 'ignored',
  }, characterIds), {
    language: 'en',
    difficulty: 'hard',
    characterId: 'cute-cat-hero',
    characterSelectionVersion: 5,
    secondsPerSignal: 2.4,
    repeatCount: 7,
    repeatMode: 'wholeList',
    diacritics: 'telex',
    showCurrentText: false,
    muted: true,
    leftArmColor: '#12abef',
    rightArmColor: '#abcdef',
    selectedNumberBackgroundColor: '#ffe100',
    selectedNumberBorderColor: '#13abef',
    selectedNumberTextColor: '#000000',
    fontId: 'vt323',
    backgroundId: 'space',
  });
});

test('uses original arm and number colors when saved color overrides are invalid', () => {
  const restored = restoreSettings({
    characterSelectionVersion: 5,
    leftArmColor: 'red',
    rightArmColor: '#12345g',
    selectedNumberBackgroundColor: 'yellow',
    selectedNumberBorderColor: '#12345g',
    selectedNumberTextColor: 'black',
  }, characterIds);

  assert.equal(restored.leftArmColor, null);
  assert.equal(restored.rightArmColor, null);
  assert.equal(restored.selectedNumberBackgroundColor, null);
  assert.equal(restored.selectedNumberBorderColor, null);
  assert.equal(restored.selectedNumberTextColor, null);
});

test('preserves independent arm and selected-number color overrides', () => {
  const restored = restoreSettings({
    characterSelectionVersion: 5,
    leftArmColor: '#ff0000',
    rightArmColor: null,
    selectedNumberBackgroundColor: '#ffff00',
    selectedNumberBorderColor: '#0000ff',
    selectedNumberTextColor: '#000000',
  }, characterIds);

  assert.equal(restored.leftArmColor, '#ff0000');
  assert.equal(restored.rightArmColor, null);
  assert.equal(restored.selectedNumberBackgroundColor, '#ffff00');
  assert.equal(restored.selectedNumberBorderColor, '#0000ff');
  assert.equal(restored.selectedNumberTextColor, '#000000');
});

test('ignores the removed legacy selected-number color setting', () => {
  const restored = restoreSettings({ selectedNumberColor: '#ff00ff' }, characterIds);

  assert.equal(restored.selectedNumberBackgroundColor, null);
  assert.equal(restored.selectedNumberBorderColor, null);
  assert.equal(restored.selectedNumberTextColor, null);
});

test('migrates only explicitly customized arm colors from the previous settings version', () => {
  const restored = restoreSettings({
    characterSelectionVersion: 4,
    leftArmColor: '#ff0000',
    rightArmColor: '#0000ff',
    armColorsCustomized: true,
    armColorCustomizations: { left: true, right: false },
  }, characterIds);

  assert.equal(restored.leftArmColor, '#ff0000');
  assert.equal(restored.rightArmColor, null);
});

test('falls back to the default font when a saved font id is missing or invalid', () => {
  assert.equal(restoreSettings({ fontId: 'unknown-font' }, characterIds).fontId, 'noto-sans');
  assert.equal(restoreSettings({}, characterIds).fontId, 'noto-sans');
});

test('falls back to the current background when a saved background id is missing or invalid', () => {
  assert.equal(restoreSettings({ backgroundId: 'unknown-background' }, characterIds).backgroundId, 'current');
  assert.equal(restoreSettings({}, characterIds).backgroundId, 'current');
});

test('migrates every removed character selection to Cute Semaphore Cat', () => {
  for (const characterId of [
    'flag-hero', 'swift-sparrow-hero', 'gdpt-oanh-vu', 'gdpt-thieu', 'gdpt-huynh-truong',
    'mage-3d', 'knight-3d', 'barbarian-3d', 'rogue-3d', 'rogue-hooded-3d',
  ]) {
    assert.equal(restoreSettings({ characterId }, characterIds).characterId, 'cute-cat-hero');
  }
  assert.equal(restoreSettings({ characterId: 'cute-cat-hero' }, characterIds).characterId, 'cute-cat-hero');
});

test('falls back safely for invalid enums and clamps numeric settings', () => {
  assert.deepEqual(restoreSettings({
    language: 'fr',
    difficulty: 'expert',
    characterId: 'missing-character',
    secondsPerSignal: 9,
    repeatCount: 0,
    repeatMode: 'forever',
    diacritics: 'phonetic',
    showCurrentText: 'yes',
    muted: 1,
  }, characterIds), {
    language: 'vi',
    difficulty: 'easy',
    characterId: 'cute-cat-hero',
    characterSelectionVersion: 5,
    secondsPerSignal: 3,
    repeatCount: 1,
    repeatMode: 'perPhrase',
    diacritics: 'strip',
    showCurrentText: true,
    muted: false,
    leftArmColor: null,
    rightArmColor: null,
    selectedNumberBackgroundColor: null,
    selectedNumberBorderColor: null,
    selectedNumberTextColor: null,
    fontId: 'noto-sans',
    backgroundId: 'current',
  });
});