import { defaultFontId, fontIds } from './fonts.js';
import { backgroundIds, defaultBackgroundId } from './backgrounds.js';

const defaultSettings = Object.freeze({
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
  fontId: defaultFontId,
  backgroundId: defaultBackgroundId,
});

export function restoreSettings(value, characterIds = ['cute-cat-hero']) {
  const saved = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const availableCharacters = Array.isArray(characterIds) && characterIds.length
    ? characterIds
    : ['cute-cat-hero'];
  const fallbackCharacter = availableCharacters.includes(defaultSettings.characterId)
    ? defaultSettings.characterId
    : availableCharacters[0];
  const characterId = saved.characterId;
  const secondsPerSignal = Number(saved.secondsPerSignal);
  const repeatCount = Number(saved.repeatCount);
  const restoreColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/iu.test(value)
    ? value.toLowerCase()
    : null;
  const legacyArmCustomizations = saved.armColorCustomizations && typeof saved.armColorCustomizations === 'object'
    ? saved.armColorCustomizations
    : {};
  const restoreArmColor = (side) => {
    const customized = typeof legacyArmCustomizations[side] === 'boolean'
      ? legacyArmCustomizations[side]
      : saved.armColorsCustomized === true;
    return saved.characterSelectionVersion !== defaultSettings.characterSelectionVersion && !customized
      ? null
      : restoreColor(saved[`${side}ArmColor`]);
  };

  return {
    language: saved.language === 'en' ? 'en' : defaultSettings.language,
    difficulty: ['easy', 'medium', 'hard'].includes(saved.difficulty)
      ? saved.difficulty
      : defaultSettings.difficulty,
    characterId: availableCharacters.includes(characterId) ? characterId : fallbackCharacter,
    characterSelectionVersion: defaultSettings.characterSelectionVersion,
    secondsPerSignal: Number.isFinite(secondsPerSignal)
      ? Math.max(0.5, Math.min(3, secondsPerSignal))
      : defaultSettings.secondsPerSignal,
    repeatCount: Number.isFinite(repeatCount)
      ? Math.max(1, Math.min(10, Math.round(repeatCount)))
      : defaultSettings.repeatCount,
    repeatMode: ['perPhrase', 'wholeList'].includes(saved.repeatMode)
      ? saved.repeatMode
      : defaultSettings.repeatMode,
    diacritics: ['strip', 'telex'].includes(saved.diacritics)
      ? saved.diacritics
      : defaultSettings.diacritics,
    showCurrentText: typeof saved.showCurrentText === 'boolean'
      ? saved.showCurrentText
      : defaultSettings.showCurrentText,
    muted: typeof saved.muted === 'boolean' ? saved.muted : defaultSettings.muted,
    leftArmColor: restoreArmColor('left'),
    rightArmColor: restoreArmColor('right'),
    selectedNumberBackgroundColor: restoreColor(saved.selectedNumberBackgroundColor),
    selectedNumberBorderColor: restoreColor(saved.selectedNumberBorderColor),
    selectedNumberTextColor: restoreColor(saved.selectedNumberTextColor),
    fontId: fontIds.includes(saved.fontId) ? saved.fontId : defaultSettings.fontId,
    backgroundId: backgroundIds.includes(saved.backgroundId) ? saved.backgroundId : defaultSettings.backgroundId,
  };
}