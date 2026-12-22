import assert from 'node:assert/strict';
import test from 'node:test';
import { restoreSettings } from '../../src/core/settings.js';

const characterIds = ['cute-cat-hero', 'flag-hero', 'swift-sparrow-hero', 'gdpt-oanh-vu', 'gdpt-thieu', 'gdpt-huynh-truong', 'mage-3d', 'knight-3d', 'barbarian-3d', 'rogue-3d', 'rogue-hooded-3d'];

test('restores defaults when stored settings are missing or malformed', () => {
  assert.deepEqual(restoreSettings(null, characterIds), {
    language: 'vi',
    difficulty: 'easy',
    characterId: 'cute-cat-hero',
    characterSelectionVersion: 3,
    genderVariant: 'neutral',
    secondsPerSignal: 1.2,
    repeatCount: 1,
    repeatMode: 'perPhrase',
    diacritics: 'strip',
    showCurrentText: true,
    muted: false,
    leftArmColor: '#ff5a5f',
    rightArmColor: '#35d9ff',
  });
  assert.equal(restoreSettings('bad data', characterIds).language, 'vi');
});

test('preserves valid settings and ignores unrecognized stored properties', () => {
  assert.deepEqual(restoreSettings({
    language: 'en',
    difficulty: 'hard',
    characterId: 'gdpt-thieu',
    characterSelectionVersion: 3,
    genderVariant: 'female',
    secondsPerSignal: 2.4,
    repeatCount: 7,
    repeatMode: 'wholeList',
    diacritics: 'telex',
    showCurrentText: false,
    muted: true,
    leftArmColor: '#12abef',
    rightArmColor: '#abcdef',
    injected: 'ignored',
  }, characterIds), {
    language: 'en',
    difficulty: 'hard',
    characterId: 'gdpt-thieu',
    characterSelectionVersion: 3,
    genderVariant: 'female',
    secondsPerSignal: 2.4,
    repeatCount: 7,
    repeatMode: 'wholeList',
    diacritics: 'telex',
    showCurrentText: false,
    muted: true,
    leftArmColor: '#12abef',
    rightArmColor: '#abcdef',
  });
});

test('replaces invalid arm colors with visible defaults', () => {
  const restored = restoreSettings({ leftArmColor: 'red', rightArmColor: '#12345g' }, characterIds);

  assert.equal(restored.leftArmColor, '#ff5a5f');
  assert.equal(restored.rightArmColor, '#35d9ff');
});

test('restores each KayKit 3D hero model as a selectable character', () => {
  for (const characterId of ['knight-3d', 'mage-3d', 'barbarian-3d', 'rogue-3d', 'rogue-hooded-3d']) {
    assert.equal(restoreSettings({ characterId, characterSelectionVersion: 2 }, characterIds).characterId, characterId);
  }
});

test('migrates the former 3D default to the new 2D hero once', () => {
  assert.equal(restoreSettings({ characterId: 'mage-3d' }, characterIds).characterId, 'cute-cat-hero');
  assert.equal(restoreSettings({ characterId: 'swift-sparrow-hero', characterSelectionVersion: 2 }, characterIds).characterId, 'cute-cat-hero');
  assert.equal(restoreSettings({ characterId: 'mage-3d', characterSelectionVersion: 2 }, characterIds).characterId, 'mage-3d');
});

test('falls back safely for invalid enums and clamps numeric settings', () => {
  assert.deepEqual(restoreSettings({
    language: 'fr',
    difficulty: 'expert',
    characterId: 'missing-character',
    genderVariant: 'unknown',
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
    characterSelectionVersion: 3,
    genderVariant: 'neutral',
    secondsPerSignal: 3,
    repeatCount: 1,
    repeatMode: 'perPhrase',
    diacritics: 'strip',
    showCurrentText: true,
    muted: false,
    leftArmColor: '#ff5a5f',
    rightArmColor: '#35d9ff',
  });
});