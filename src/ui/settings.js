import { getSkin, getSkins } from '../render/skins.js';
import { gameFonts, vietnameseFontSample } from '../core/fonts.js';
import { gameBackgrounds } from '../core/backgrounds.js';
import { resolveBackgroundAsset } from './background.js';
import { defaultSelectedNumberColors } from './position-guide.js';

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

function makeColorField(key, settingKey, value, t, onChange) {
  const field = document.createElement('div');
  field.className = 'color-setting-field';
  const caption = document.createElement('span');
  caption.id = `${settingKey}-label`;
  caption.textContent = t(key);
  const picker = document.createElement('input');
  picker.type = 'color';
  picker.id = `${settingKey}-setting`;
  picker.value = value ?? '#a9d8f2';
  picker.setAttribute('aria-labelledby', caption.id);
  picker.addEventListener('input', () => onChange(settingKey, picker.value));
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'color-setting-default secondary-button';
  reset.textContent = t('defaultColor');
  reset.addEventListener('click', () => onChange(settingKey, null));
  field.append(caption, picker, reset);

  return {
    field,
    update(nextValue, defaultValue, translate) {
      caption.textContent = translate(key);
      picker.value = nextValue ?? defaultValue;
      picker.setAttribute('aria-label', translate(key));
      reset.textContent = translate('defaultColor');
      reset.setAttribute('aria-label', `${translate('defaultColor')} — ${translate(key)}`);
    },
  };
}

function makeFontField(value, onChange, t) {
  const field = document.createElement('fieldset');
  field.className = 'font-picker-setting';
  const legend = document.createElement('legend');
  legend.textContent = t('font');
  field.append(legend);

  const options = document.createElement('div');
  options.className = 'font-picker-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', t('font'));
  const buttons = gameFonts.map(({ id, name }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'font-picker-option';
    button.dataset.fontId = id;
    button.textContent = name;
    button.setAttribute('aria-pressed', String(value === id));
    button.addEventListener('click', () => onChange('fontId', id));
    options.append(button);
    return { button, id };
  });
  field.append(options);

  const sample = document.createElement('p');
  sample.className = 'font-vietnamese-sample';
  sample.textContent = vietnameseFontSample;
  field.append(sample);

  return {
    field,
    update(nextValue, translate) {
      legend.textContent = translate('font');
      options.setAttribute('aria-label', translate('font'));
      for (const { button, id } of buttons) {
        button.setAttribute('aria-pressed', String(nextValue === id));
      }
    },
  };
}

function makeBackgroundField(value, onChange, t) {
  const field = document.createElement('fieldset');
  field.className = 'background-picker-setting';
  const legend = document.createElement('legend');
  legend.textContent = t('background');
  field.append(legend);

  const options = document.createElement('div');
  options.className = 'background-picker-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', t('background'));
  const buttons = gameBackgrounds.map((background) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'background-picker-option';
    button.dataset.backgroundId = background.id;
    button.setAttribute('aria-label', t(background.nameKey));
    button.setAttribute('aria-pressed', String(value === background.id));
    const thumbnail = document.createElement('span');
    thumbnail.className = 'background-thumbnail';
    thumbnail.style.backgroundImage = background.thumbnailPaths?.length
      ? [...background.thumbnailPaths].reverse()
        .map((path) => `url("${resolveBackgroundAsset(path)}")`)
        .join(', ')
      : background.art;
    thumbnail.style.imageRendering = background.pixelArt ? 'pixelated' : 'auto';
    const name = document.createElement('span');
    name.className = 'background-name';
    name.textContent = t(background.nameKey);
    button.append(thumbnail, name);
    button.addEventListener('click', () => onChange('backgroundId', background.id));
    options.append(button);
    return { button, background, name };
  });
  field.append(options);

  return {
    field,
    update(nextValue, translate) {
      legend.textContent = translate('background');
      options.setAttribute('aria-label', translate('background'));
      for (const { button, background, name } of buttons) {
        const label = translate(background.nameKey);
        name.textContent = label;
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(nextValue === background.id));
      }
    },
  };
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
  const characterOptions = [...new Map(getSkins().map((skin) => [skin.role, skin.nameKey]))];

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


  const leftArmColor = makeColorField('leftArmColor', 'leftArmColor', settings.leftArmColor, t, onChange);
  const rightArmColor = makeColorField('rightArmColor', 'rightArmColor', settings.rightArmColor, t, onChange);
  const selectedNumberBackgroundColor = makeColorField('selectedNumberBackgroundColor', 'selectedNumberBackgroundColor', settings.selectedNumberBackgroundColor, t, onChange);
  const selectedNumberBorderColor = makeColorField('selectedNumberBorderColor', 'selectedNumberBorderColor', settings.selectedNumberBorderColor, t, onChange);
  const selectedNumberTextColor = makeColorField('selectedNumberTextColor', 'selectedNumberTextColor', settings.selectedNumberTextColor, t, onChange);
  grid.append(
    leftArmColor.field,
    rightArmColor.field,
    selectedNumberBackgroundColor.field,
    selectedNumberBorderColor.field,
    selectedNumberTextColor.field,
  );
  const font = makeFontField(settings.fontId, onChange, t);
  grid.append(font.field);
  const background = makeBackgroundField(settings.backgroundId, onChange, t);
  grid.append(background.field);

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

  const resetSettings = document.createElement('button');
  resetSettings.type = 'button';
  resetSettings.className = 'secondary-button reset-settings-button';
  resetSettings.textContent = t('resetToDefault');
  resetSettings.addEventListener('click', () => onChange('resetToDefault'));
  grid.append(resetSettings);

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
      const selectedSkin = getSkin(nextSettings.characterId);
      const defaultArmColor = selectedSkin?.armColorDefault
        ?? selectedSkin?.palette?.shirt
        ?? selectedSkin?.palette?.skin
        ?? '#a9d8f2';
      leftArmColor.update(nextSettings.leftArmColor, defaultArmColor, t);
      rightArmColor.update(nextSettings.rightArmColor, defaultArmColor, t);
      selectedNumberBackgroundColor.update(nextSettings.selectedNumberBackgroundColor, defaultSelectedNumberColors.background, t);
      selectedNumberBorderColor.update(nextSettings.selectedNumberBorderColor, defaultSelectedNumberColors.border, t);
      selectedNumberTextColor.update(nextSettings.selectedNumberTextColor, defaultSelectedNumberColors.text, t);
      font.update(nextSettings.fontId, t);
      background.update(nextSettings.backgroundId, t);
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
      resetSettings.textContent = t('resetToDefault');
    },
  };
}