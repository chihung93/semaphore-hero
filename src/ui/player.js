import { createPositionGuide } from './position-guide.js';

function createButton(text, action, className = 'secondary-button') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.action = action;
  button.textContent = text;
  return button;
}

export function createPlayerView(t) {
  const section = document.createElement('section');
  section.className = 'learning-view panel';

  const heading = document.createElement('h2');
  heading.textContent = t('learningTitle');

  const phraseLabel = document.createElement('label');
  phraseLabel.htmlFor = 'phrase-input';
  phraseLabel.textContent = t('phraseInputLabel');
  const phraseInput = document.createElement('textarea');
  phraseInput.id = 'phrase-input';
  phraseInput.rows = 3;
  phraseInput.placeholder = t('phraseInputPlaceholder');
  phraseInput.autocomplete = 'off';
  phraseInput.spellcheck = false;

  const characterStage = document.createElement('div');
  characterStage.className = 'character-stage';
  const canvas = document.createElement('canvas');
  canvas.className = 'character-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('learningTitle'));
  const modelCanvas = document.createElement('canvas');
  modelCanvas.className = 'character-canvas three-canvas';
  modelCanvas.hidden = true;
  modelCanvas.setAttribute('role', 'img');
  modelCanvas.setAttribute('aria-label', t('chartCharacterDescription'));
  const positionGuide = createPositionGuide(t, [canvas, modelCanvas]);
  const currentSignal = document.createElement('p');
  currentSignal.className = 'current-signal';
  currentSignal.setAttribute('aria-live', 'polite');
  characterStage.append(positionGuide.element, currentSignal);

  const controls = document.createElement('div');
  controls.className = 'playback-controls';
  const start = createButton(t('start'), 'start', 'primary-button');
  const play = createButton(t('play'), 'play');
  const pause = createButton(t('pause'), 'pause');
  const previous = createButton(t('previous'), 'previous');
  const next = createButton(t('next'), 'next');
  const stop = createButton(t('stop'), 'stop');
  controls.append(start, play, pause, previous, next, stop);

  const progress = document.createElement('progress');
  progress.className = 'session-progress';
  progress.max = 100;
  progress.value = 0;
  progress.setAttribute('aria-label', t('overallProgress'));

  const progressCopy = document.createElement('div');
  progressCopy.className = 'progress-copy';
  const phraseProgress = document.createElement('span');
  const signalProgress = document.createElement('span');
  const repeatProgress = document.createElement('span');
  progressCopy.append(phraseProgress, signalProgress, repeatProgress);

  const times = document.createElement('div');
  times.className = 'time-readouts';
  const estimate = document.createElement('p');
  const remaining = document.createElement('p');
  times.append(estimate, remaining);

  const status = document.createElement('p');
  status.className = 'status-message';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const completedPhrase = document.createElement('div');
  completedPhrase.className = 'completed-phrase';
  completedPhrase.hidden = true;
  const completedLabel = document.createElement('p');
  const completedText = document.createElement('p');
  completedText.className = 'completed-phrase-text';
  const replay = createButton(t('replayPhrase'), 'replay');
  completedPhrase.append(completedLabel, completedText, replay);

  section.append(heading, phraseLabel, phraseInput, characterStage, controls, progress, progressCopy, times, status, completedPhrase);

  return {
    element: section,
    canvas,
    modelCanvas,
    positionGuide,
    phraseInput,
    currentSignal,
    progress,
    phraseProgress,
    signalProgress,
    repeatProgress,
    estimate,
    remaining,
    status,
    completedPhrase,
    completedLabel,
    completedText,
    buttons: { start, play, pause, previous, next, stop, replay },
    updateLabels(translator) {
      heading.textContent = translator('learningTitle');
      phraseLabel.textContent = translator('phraseInputLabel');
      phraseInput.placeholder = translator('phraseInputPlaceholder');
      canvas.setAttribute('aria-label', translator('learningTitle'));
      modelCanvas.setAttribute('aria-label', translator('chartCharacterDescription'));
      positionGuide.updateLabels(translator);
      progress.setAttribute('aria-label', translator('overallProgress'));
      completedLabel.textContent = translator('currentPhrase');
      for (const [button, key] of [
        [start, 'start'],
        [play, 'play'],
        [pause, 'pause'],
        [previous, 'previous'],
        [next, 'next'],
        [stop, 'stop'],
        [replay, 'replayPhrase'],
      ]) button.textContent = translator(key);
    },
  };
}