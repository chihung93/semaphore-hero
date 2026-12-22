import { getSkins } from '../render/skins.js';
import { characterModels } from '../render/model-catalog.js';

function makeField(labelKey, control, t) {
  const label = document.createElement('label');
  const caption = document.createElement('span');
  caption.textContent = t(labelKey);
  label.append(caption, control);
  return { label, caption };
}

function makeSelect(id, options, value, t) {
  const select = document.createElement('select');
  select.id = id;

  for (const [optionValue, labelKey] of options) {
    const option = document.createElement('option');
    option.value = optionValue;
    option.textContent = t(labelKey);
    select.append(option);
  }

  select.value = value;
  return select;
}

export function createSettingsPanel({ settings, t, onChange }) {
  const panel = document.createElement('section');
  panel.className = 'settings-panel panel';
  const heading = document.createElement('h2');
  heading.textContent = t('settingsTitle');
  panel.append(heading);

  const grid = document.createElement('div');
  grid.className = 'settings-grid';
  const fieldCaptions = new Map();
  const characterOptions = [
    ...new Map(getSkins().map((skin) => [skin.role, skin.nameKey])),
    ...characterModels.map(({ id, nameKey }) => [id, nameKey]),
  ];

  function addField(key, control) {
    const field = makeField(key, control, t);
    fieldCaptions.set(key, field.caption);
    grid.append(field.label);
    return field.label;
  }

  const difficulty = makeSelect('difficulty-setting', [
    ['easy', 'easy'],
    ['medium', 'medium'],
    ['hard', 'hard'],
  ], settings.difficulty, t);
  difficulty.addEventListener('change', () => onChange('difficulty', difficulty.value));
  addField('difficulty', difficulty);

  const character = makeSelect('character-setting', characterOptions, settings.characterId, t);
  character.addEventListener('change', () => onChange('characterId', character.value));
  addField('character', character);

  const gender = makeSelect('gender-setting', [
    ['male', 'male'],
    ['female', 'female'],
  ], settings.genderVariant === 'female' ? 'female' : 'male', t);
  gender.addEventListener('change', () => onChange('genderVariant', gender.value));
  const genderField = addField('gender', gender);

  const leftArmColor = document.createElement('input');
  leftArmColor.type = 'color';
  leftArmColor.id = 'left-arm-color-setting';
  leftArmColor.value = settings.leftArmColor;
  leftArmColor.addEventListener('input', () => onChange('leftArmColor', leftArmColor.value));
  const leftArmColorField = addField('leftArmColor', leftArmColor);
  leftArmColorField.classList.add('arm-color-setting');

  const rightArmColor = document.createElement('input');
  rightArmColor.type = 'color';
  rightArmColor.id = 'right-arm-color-setting';
  rightArmColor.value = settings.rightArmColor;
  rightArmColor.addEventListener('input', () => onChange('rightArmColor', rightArmColor.value));
  const rightArmColorField = addField('rightArmColor', rightArmColor);
  rightArmColorField.classList.add('arm-color-setting');

  const speed = document.createElement('input');
  speed.type = 'range';
  speed.id = 'speed-setting';
  speed.min = '0.5';
  speed.max = '3';
  speed.step = '0.1';
  speed.value = String(settings.secondsPerSignal);
  const speedValue = document.createElement('output');
  speedValue.htmlFor = speed.id;
  speedValue.textContent = Number(settings.secondsPerSignal).toFixed(1);
  speed.addEventListener('input', () => {
    const value = Number(speed.value);
    speedValue.textContent = value.toFixed(1);
    onChange('secondsPerSignal', value);
  });
  addField('speed', speed);
  speedValue.className = 'setting-output';
  grid.append(speedValue);

  const repeats = document.createElement('input');
  repeats.type = 'number';
  repeats.id = 'repeat-count-setting';
  repeats.min = '1';
  repeats.max = '10';
  repeats.step = '1';
  repeats.value = String(settings.repeatCount);
  repeats.addEventListener('change', () => {
    const value = Math.max(1, Math.min(10, Math.round(Number(repeats.value) || 1)));
    repeats.value = String(value);
    onChange('repeatCount', value);
  });
  addField('repeatCount', repeats);

  const repeatMode = makeSelect('repeat-mode-setting', [
    ['perPhrase', 'repeatPhrase'],
    ['wholeList', 'repeatList'],
  ], settings.repeatMode, t);
  repeatMode.addEventListener('change', () => onChange('repeatMode', repeatMode.value));
  addField('repeatMode', repeatMode);

  const diacritics = makeSelect('diacritics-setting', [
    ['strip', 'stripDiacritics'],
    ['telex', 'telexDiacritics'],
  ], settings.diacritics, t);
  diacritics.addEventListener('change', () => onChange('diacritics', diacritics.value));
  addField('diacritics', diacritics);

  const textVisibility = document.createElement('input');
  textVisibility.type = 'checkbox';
  textVisibility.id = 'current-text-setting';
  textVisibility.checked = Boolean(settings.showCurrentText);
  textVisibility.addEventListener('change', () => onChange('showCurrentText', textVisibility.checked));
  addField('showCurrentText', textVisibility);

  const mute = document.createElement('button');
  mute.type = 'button';
  mute.className = 'secondary-button';
  mute.setAttribute('aria-pressed', String(Boolean(settings.muted)));
  mute.textContent = t(settings.muted ? 'unmute' : 'mute');
  mute.setAttribute('aria-label', mute.textContent);
  mute.addEventListener('click', () => onChange('muted', !settings.muted));
  grid.append(mute);

  const createRandom = document.createElement('button');
  createRandom.type = 'button';
  createRandom.className = 'secondary-button random-phrases-button';
  createRandom.textContent = t('createRandom');
  createRandom.addEventListener('click', () => onChange('createRandom'));
  grid.append(createRandom);

  panel.append(grid);

  return {
    element: panel,
    update(nextSettings) {
      heading.textContent = t('settingsTitle');
      for (const [key, caption] of fieldCaptions) caption.textContent = t(key);
      for (const [value, labelKey] of characterOptions) {
        const option = character.querySelector(`option[value="${value}"]`);
        if (option) option.textContent = t(labelKey);
      }
      for (const [control, options] of [
        [difficulty, [['easy', 'easy'], ['medium', 'medium'], ['hard', 'hard']]],
        [gender, [['male', 'male'], ['female', 'female']]],
        [repeatMode, [['perPhrase', 'repeatPhrase'], ['wholeList', 'repeatList']]],
        [diacritics, [['strip', 'stripDiacritics'], ['telex', 'telexDiacritics']]],
      ]) {
        for (const [value, labelKey] of options) {
          const option = control.querySelector(`option[value="${value}"]`);
          if (option) option.textContent = t(labelKey);
        }
      }
      difficulty.value = nextSettings.difficulty;
      character.value = nextSettings.characterId;
      gender.value = nextSettings.genderVariant === 'female' ? 'female' : 'male';
      const hasGenderVariants = getSkins().some((skin) => skin.role === nextSettings.characterId
        && (skin.genderVariant === 'male' || skin.genderVariant === 'female'));
      genderField.hidden = !hasGenderVariants;
      const hasThreeDimensionalCharacter = characterModels.some(({ id }) => id === nextSettings.characterId);
      leftArmColorField.hidden = !hasThreeDimensionalCharacter;
      rightArmColorField.hidden = !hasThreeDimensionalCharacter;
      leftArmColor.value = nextSettings.leftArmColor;
      rightArmColor.value = nextSettings.rightArmColor;
      speed.value = String(nextSettings.secondsPerSignal);
      speedValue.textContent = Number(nextSettings.secondsPerSignal).toFixed(1);
      repeats.value = String(nextSettings.repeatCount);
      repeatMode.value = nextSettings.repeatMode;
      diacritics.value = nextSettings.diacritics;
      textVisibility.checked = Boolean(nextSettings.showCurrentText);
      mute.setAttribute('aria-pressed', String(Boolean(nextSettings.muted)));
      mute.textContent = t(nextSettings.muted ? 'unmute' : 'mute');
      mute.setAttribute('aria-label', mute.textContent);
      createRandom.textContent = t('createRandom');
    },
  };
}