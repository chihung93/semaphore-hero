const defaultSettings = Object.freeze({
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

export function restoreSettings(value, characterIds = ['flag-hero']) {
  const saved = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const availableCharacters = Array.isArray(characterIds) && characterIds.length
    ? characterIds
    : ['flag-hero'];
  const fallbackCharacter = availableCharacters.includes(defaultSettings.characterId)
    ? defaultSettings.characterId
    : availableCharacters[0];
  const characterId = saved.characterSelectionVersion === defaultSettings.characterSelectionVersion
    ? saved.characterId
    : saved.characterSelectionVersion === 2 && saved.characterId === 'swift-sparrow-hero'
      ? defaultSettings.characterId
      : saved.characterSelectionVersion !== 2 && saved.characterId === 'mage-3d'
        ? defaultSettings.characterId
        : saved.characterId;
  const secondsPerSignal = Number(saved.secondsPerSignal);
  const repeatCount = Number(saved.repeatCount);
  const restoreColor = (value, fallback) => typeof value === 'string' && /^#[\da-f]{6}$/iu.test(value)
    ? value.toLowerCase()
    : fallback;

  return {
    language: saved.language === 'en' ? 'en' : defaultSettings.language,
    difficulty: ['easy', 'medium', 'hard'].includes(saved.difficulty)
      ? saved.difficulty
      : defaultSettings.difficulty,
    characterId: availableCharacters.includes(characterId) ? characterId : fallbackCharacter,
    characterSelectionVersion: defaultSettings.characterSelectionVersion,
    genderVariant: ['male', 'female', 'neutral'].includes(saved.genderVariant)
      ? saved.genderVariant
      : defaultSettings.genderVariant,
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
    leftArmColor: restoreColor(saved.leftArmColor, defaultSettings.leftArmColor),
    rightArmColor: restoreColor(saved.rightArmColor, defaultSettings.rightArmColor),
  };
}