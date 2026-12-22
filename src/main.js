import englishPhrases from '../data/phrases.en.json' with { type: 'json' };
import vietnamesePhrases from '../data/phrases.vi.json' with { type: 'json' };
import { normalize } from './core/normalize.js';
import { formatDuration, schedule } from './core/schedule.js';
import { pickRandomPhrases } from './core/random.js';
import { restoreSettings } from './core/settings.js';
import { semaphore } from '../data/semaphore.js';
import { drawCharacterFrame } from './render/renderer.js';
import { characterModels } from './render/model-catalog.js';
import { getSkin, getSkins } from './render/skins.js';
import { createThreeHeroView } from './render/three-hero.js';
import { interpolatePosition, transitionProgress } from './render/tween.js';
import { playFlagSwish, setMuted } from './audio/sfx.js';
import { createPlayerView } from './ui/player.js';
import { createChartView } from './ui/chart.js';
import { createQuizView } from './ui/quiz.js';
import { createRunnerView } from './ui/runner.js';
import { createSettingsPanel } from './ui/settings.js';
import { readStored, writeStored } from './ui/storage.js';
import { translate } from './ui/i18n.js';

const app = document.querySelector('#app');
const storedSettings = readStored('settings', null);
const threeDimensionalCharacterIds = new Set(characterModels.map(({ id }) => id));
const availableCharacterIds = [...new Set([
  ...getSkins().map((skin) => skin.role),
  ...characterModels.map(({ id }) => id),
])];
const settings = restoreSettings(storedSettings.value, availableCharacterIds);
let settingsPersistent = storedSettings.persistent;
setMuted(settings.muted);
const phraseBank = { vi: vietnamesePhrases, en: englishPhrases };
const t = (key, values) => translate(settings.language, key, values);

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

const heading = makeElement('h1', 'app-title', t('appTitle'));
const header = makeElement('header', 'app-header');
const languageControl = makeElement('label', 'language-control');
const languageCaption = makeElement('span', '', t('language'));
const languageSelect = document.createElement('select');
languageSelect.id = 'language-setting';
languageSelect.setAttribute('aria-label', t('language'));
for (const [value, labelKey] of [['vi', 'vietnamese'], ['en', 'english']]) {
  const option = makeElement('option', '', t(labelKey));
  option.value = value;
  languageSelect.append(option);
}
languageSelect.value = settings.language;
languageSelect.addEventListener('change', () => updateSetting('language', languageSelect.value));
languageControl.append(languageCaption, languageSelect);
header.append(heading, languageControl);
const navigation = makeElement('nav', 'view-tabs');
navigation.setAttribute('aria-label', t('appTitle'));
const learnTab = makeElement('button', 'view-tab', t('navLearn'));
learnTab.type = 'button';
learnTab.setAttribute('aria-pressed', 'true');
const quizTab = makeElement('button', 'view-tab', t('navQuiz'));
quizTab.type = 'button';
quizTab.setAttribute('aria-pressed', 'false');
const chartTab = makeElement('button', 'view-tab', t('navChart'));
chartTab.type = 'button';
chartTab.setAttribute('aria-pressed', 'false');
const courierTab = makeElement('button', 'view-tab', t('navCourier'));
courierTab.type = 'button';
courierTab.setAttribute('aria-pressed', 'false');
navigation.append(learnTab, quizTab, chartTab, courierTab);
const player = createPlayerView(t);
const settingsPanel = createSettingsPanel({
  settings,
  t,
  onChange: updateSetting,
});
const learningPanel = makeElement('div', 'learning-panel');
learningPanel.append(player.element, settingsPanel.element);
const quizView = createQuizView({
  t,
  getSettings: () => settings,
  getPhrases: plannedPhrases,
});
const chartView = createChartView({
  t,
  onSelect: showChartSignal,
});
const courierView = createRunnerView(t);
app?.replaceChildren(header, navigation, learningPanel, quizView.element, chartView.element, courierView.element);

let frames = [];
let sessionPhrases = [];
let sessionTotalMs = 0;
let elapsedBeforeSegment = 0;
let segmentStartedAt = 0;
let animationFrame = 0;
let currentFrameIndex = -1;
let lastRunKey = null;
let lastCompletedPhraseIndex = null;
let sessionState = 'ready';
let samples = [];
let chartAnimationFrame = 0;
let chartPose = { leftPosition: 0, rightPosition: 0 };
let chartCurrentPose = { ...chartPose };
let playerPose = { leftPosition: 0, rightPosition: 0 };
let currentView = 'learn';
let playerModelReady = false;
let chartModelReady = false;
let quizModelReady = false;
let audioUnavailable = false;

const playerThree = createThreeHeroView(player.modelCanvas, {
  onReady() {
    playerModelReady = true;
    playerThree.setModel(settings.characterId);
    syncCharacterMode();
    renderPlayerPose(playerPose, playerPose, 1, true);
  },
  onUnavailable() {
    playerModelReady = false;
    playerThree.setActive(false);
    syncCharacterMode();
  },
});
const chartThree = createThreeHeroView(chartView.modelCanvas, {
  onReady() {
    chartModelReady = true;
    chartThree.setModel(settings.characterId);
    syncCharacterMode();
    renderChartPose(chartPose, chartPose, 1, true);
  },
  onUnavailable() {
    chartModelReady = false;
    chartThree.setActive(false);
    syncCharacterMode();
  },
});
const quizThree = createThreeHeroView(quizView.modelCanvas, {
  onReady() {
    quizModelReady = true;
    quizThree.setModel(settings.characterId);
    quizView.setThreeReady(true);
    syncCharacterMode();
  },
  onUnavailable() {
    quizModelReady = false;
    quizView.setThreeReady(false);
    quizThree.setActive(false);
    syncCharacterMode();
  },
});
quizView.setThreeRenderer(quizThree);

function chooseSamples() {
  return pickRandomPhrases(phraseBank, {
    lang: settings.language,
    level: settings.difficulty,
    count: 5,
  });
}

samples = chooseSamples();

function refreshLocalizedInterface() {
  document.documentElement.lang = settings.language;
  heading.textContent = t('appTitle');
  languageCaption.textContent = t('language');
  languageSelect.setAttribute('aria-label', t('language'));
  for (const [value, labelKey] of [['vi', 'vietnamese'], ['en', 'english']]) {
    const option = languageSelect.querySelector(`option[value="${value}"]`);
    if (option) option.textContent = t(labelKey);
  }
  languageSelect.value = settings.language;
  navigation.setAttribute('aria-label', t('appTitle'));
  learnTab.textContent = t('navLearn');
  quizTab.textContent = t('navQuiz');
  chartTab.textContent = t('navChart');
  courierTab.textContent = t('navCourier');
  player.updateLabels(t);
  settingsPanel.update(settings);
  quizView.updateLabels(t);
  chartView.updateLabels(t);
  courierView.updateLabels(t);
  document.title = t('appTitle');
}

function usesThreeDimensionalHero() {
  return threeDimensionalCharacterIds.has(settings.characterId);
}

function renderPlayerPose(fromPose, toPose = fromPose, progress = 1, reducedMotion = false) {
  const useThree = usesThreeDimensionalHero() && playerModelReady;
  player.canvas.hidden = useThree;
  player.modelCanvas.hidden = !useThree;
  if (useThree) {
    playerThree.setPose(fromPose, toPose, progress, reducedMotion);
  } else {
    drawCharacterFrame(player.canvas, getSkin(settings.characterId, settings.genderVariant), fromPose, toPose, progress, reducedMotion);
  }
  const fraction = reducedMotion ? 1 : transitionProgress(progress);
  playerPose = {
    leftPosition: interpolatePosition(fromPose.leftPosition, toPose.leftPosition, fraction, 'LH'),
    rightPosition: interpolatePosition(fromPose.rightPosition, toPose.rightPosition, fraction, 'RH'),
  };
}

function renderChartPose(fromPose, toPose = fromPose, progress = 1, reducedMotion = false) {
  const useThree = usesThreeDimensionalHero() && chartModelReady;
  chartView.canvas.hidden = useThree;
  chartView.modelCanvas.hidden = !useThree;
  if (useThree) {
    chartThree.setPose(fromPose, toPose, progress, reducedMotion);
  } else {
    drawCharacterFrame(chartView.canvas, getSkin(settings.characterId, settings.genderVariant), fromPose, toPose, progress, reducedMotion);
  }
  const fraction = reducedMotion ? 1 : transitionProgress(progress);
  chartCurrentPose = {
    leftPosition: interpolatePosition(fromPose.leftPosition, toPose.leftPosition, fraction, 'LH'),
    rightPosition: interpolatePosition(fromPose.rightPosition, toPose.rightPosition, fraction, 'RH'),
  };
}

function syncCharacterMode() {
  const useThree = usesThreeDimensionalHero();
  playerThree.setArmColors(settings.leftArmColor, settings.rightArmColor);
  chartThree.setArmColors(settings.leftArmColor, settings.rightArmColor);
  quizThree.setArmColors(settings.leftArmColor, settings.rightArmColor);
  playerThree.setActive(useThree && playerModelReady && currentView === 'learn');
  chartThree.setActive(useThree && chartModelReady && currentView === 'chart');
  quizThree.setActive(useThree && quizModelReady && currentView === 'quiz');
  quizView.setThreeReady(quizModelReady);
  renderPlayerPose(playerPose, playerPose, 1, true);
  renderChartPose(chartCurrentPose, chartCurrentPose, 1, true);
}

function showChartSignal(signal) {
  cancelAnimationFrame(chartAnimationFrame);
  const target = { leftPosition: signal.leftPosition, rightPosition: signal.rightPosition };
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const startedAt = performance.now();

  function animate(now) {
    const fraction = reducedMotion ? 1 : Math.min(1, (now - startedAt) / 300);
    renderChartPose(chartPose, target, fraction, reducedMotion);
    if (fraction < 1) {
      chartAnimationFrame = requestAnimationFrame(animate);
    } else {
      chartAnimationFrame = 0;
      chartPose = target;
    }
  }

  chartAnimationFrame = requestAnimationFrame(animate);
}

function inputPhrases() {
  return player.phraseInput.value
    .split(/\r?\n/u)
    .map((phrase) => phrase.trim())
    .filter(Boolean);
}

function plannedPhrases() {
  const entered = inputPhrases();
  return entered.length ? entered : samples.map(({ text }) => text);
}

function formatReadout(key, milliseconds) {
  return `${t(key)}: ${formatDuration(milliseconds, settings.language)}`;
}

function refreshEstimate() {
  const estimate = schedule(plannedPhrases(), settings);
  player.estimate.textContent = formatReadout('estimatedTime', estimate.totalMs);
  player.remaining.textContent = formatReadout('remainingTime', sessionState === 'playing' || sessionState === 'paused'
    ? Math.max(0, sessionTotalMs - elapsedNow())
    : estimate.totalMs);
}

function setStatus(message = '') {
  player.status.textContent = message;
}

function unsupportedWarning(phrases) {
  const characters = new Set();

  for (const phrase of phrases) {
    const result = normalizePhrase(phrase);
    result.warnings.forEach(({ character }) => characters.add(character));
  }

  return characters.size
    ? t('unsupportedCharacters', { characters: [...characters].join(' ') })
    : '';
}

function normalizePhrase(phrase) {
  return normalize(phrase, { lang: settings.language, diacritics: settings.diacritics });
}

function elapsedNow(now = performance.now()) {
  return sessionState === 'playing'
    ? elapsedBeforeSegment + now - segmentStartedAt
    : elapsedBeforeSegment;
}

function findFrameIndex(elapsed) {
  let low = 0;
  let high = frames.length - 1;
  let result = frames.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const frame = frames[middle];

    if (frame.startMs + frame.durationMs > elapsed) {
      result = middle;
      high = middle - 1;
    } else {
      low = middle + 1;
    }
  }

  return result;
}

function frameLabel(frame) {
  if (frame.token === 'NUMBER') return t('signalNumber');
  if (frame.token === 'J') return t('signalJLetter');
  if (frame.token === 'CANCEL') return t('signalCancel');
  if (frame.token === 'REST') return t('signalRest');
  return frame.char ?? frame.token;
}

function showCompletedPhrase(phraseIndex) {
  const phrase = sessionPhrases[phraseIndex];
  if (!phrase) return;

  lastCompletedPhraseIndex = phraseIndex;
  player.completedLabel.textContent = t('currentPhrase');
  player.completedText.textContent = phrase;
  player.completedPhrase.hidden = false;
}

function updateProgress(frame, elapsed) {
  const phraseSignals = frames.filter((item) => item.frameKind === 'signal'
    && item.phraseIndex === frame.phraseIndex
    && item.repeatIndex === frame.repeatIndex);
  const displayedSignal = frame.frameKind === 'signal' ? frame.charIndex + 1 : Math.max(1, frame.charIndex + 1);
  player.phraseProgress.textContent = `${t('phraseProgress')}: ${frame.phraseIndex + 1}/${sessionPhrases.length}`;
  player.signalProgress.textContent = `${t('signalProgress')}: ${Math.min(displayedSignal, phraseSignals.length)}/${phraseSignals.length}`;
  player.repeatProgress.textContent = `${t('repeatProgress')}: ${frame.repeatIndex + 1}/${settings.repeatCount}`;
  player.progress.value = sessionTotalMs ? Math.min(100, elapsed / sessionTotalMs * 100) : 0;
  player.remaining.textContent = formatReadout('remainingTime', Math.max(0, sessionTotalMs - elapsed));
}

function drawFrame(index, elapsed) {
  const frame = frames[index];
  if (!frame) return;

  const previous = frames[index - 1];
  const fromPose = previous
    ? { leftPosition: previous.leftPosition, rightPosition: previous.rightPosition }
    : { leftPosition: 0, rightPosition: 0 };
  const toPose = { leftPosition: frame.leftPosition, rightPosition: frame.rightPosition };
  const frameProgress = Math.max(0, Math.min(1, (elapsed - frame.startMs) / frame.durationMs));
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  renderPlayerPose(fromPose, toPose, frameProgress, reducedMotion);
  player.positionGuide.update(frame);
  player.currentSignal.textContent = settings.showCurrentText ? frameLabel(frame) : t('hiddenSignal');
  updateProgress(frame, elapsed);
}

function finishSession() {
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  sessionState = 'completed';
  elapsedBeforeSegment = sessionTotalMs;
  player.progress.value = 100;
  player.remaining.textContent = formatReadout('remainingTime', 0);
  if (sessionPhrases.length) showCompletedPhrase(sessionPhrases.length - 1);
  setStatus(audioUnavailable ? t('audioUnavailable') : t('phraseComplete'));
  updatePlaybackControls();
}

function tick(now) {
  if (sessionState !== 'playing') return;

  const elapsed = elapsedNow(now);
  if (elapsed >= sessionTotalMs) {
    finishSession();
    return;
  }

  const frameIndex = findFrameIndex(elapsed);
  if (frameIndex !== currentFrameIndex) {
    const frame = frames[frameIndex];
    const runKey = `${frame.phraseIndex}:${frame.repeatIndex}`;

    if (lastRunKey !== null && runKey !== lastRunKey) {
      const previousFrame = frames[currentFrameIndex];
      if (previousFrame) showCompletedPhrase(previousFrame.phraseIndex);
    }

    lastRunKey = runKey;
    currentFrameIndex = frameIndex;
    if (frame.frameKind === 'signal' && !settings.muted) {
      playFlagSwish().then((available) => {
        if (!available) {
          audioUnavailable = true;
          setStatus(t('audioUnavailable'));
        }
      });
    }
  }

  drawFrame(frameIndex, elapsed);
  animationFrame = requestAnimationFrame(tick);
}

function updatePlaybackControls() {
  const active = sessionState === 'playing' || sessionState === 'paused';
  player.buttons.pause.disabled = sessionState !== 'playing';
  player.buttons.previous.disabled = !active;
  player.buttons.next.disabled = !active;
  player.buttons.stop.disabled = !active;
  player.buttons.play.textContent = t(sessionState === 'paused' ? 'play' : 'play');
}

function stopSession(clearStatus = true) {
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  sessionState = 'stopped';
  elapsedBeforeSegment = 0;
  currentFrameIndex = -1;
  lastRunKey = null;
  frames = [];
  player.progress.value = 0;
  player.currentSignal.textContent = '';
  player.completedPhrase.hidden = true;
  const restPose = { leftPosition: 0, rightPosition: 0 };
  renderPlayerPose(restPose, restPose, 1, true);
  player.positionGuide.update({ token: 'REST', ...restPose });
  if (clearStatus) setStatus('');
  refreshEstimate();
  updatePlaybackControls();
}

function startSession(phrases = plannedPhrases()) {
  cancelAnimationFrame(animationFrame);
  audioUnavailable = false;
  const hasInput = inputPhrases().length > 0;
  if (!hasInput) {
    samples = chooseSamples();
    phrases = samples.map(({ text }) => text);
  }

  sessionPhrases = phrases;
  const timeline = schedule(sessionPhrases, settings);
  frames = timeline.frames;
  sessionTotalMs = timeline.totalMs;
  if (!frames.length || sessionTotalMs <= 0) {
    setStatus(unsupportedWarning(phrases) || t('noSupportedSignals'));
    return;
  }

  elapsedBeforeSegment = 0;
  segmentStartedAt = performance.now();
  currentFrameIndex = -1;
  lastRunKey = null;
  lastCompletedPhraseIndex = null;
  sessionState = 'playing';
  player.completedPhrase.hidden = true;
  setStatus(unsupportedWarning(phrases));
  updatePlaybackControls();
  refreshEstimate();
  tick(segmentStartedAt);
}

function resumeSession() {
  if (sessionState === 'paused') {
    segmentStartedAt = performance.now();
    sessionState = 'playing';
    setStatus('');
    updatePlaybackControls();
    animationFrame = requestAnimationFrame(tick);
    return;
  }

  startSession();
}

function pauseSession() {
  if (sessionState !== 'playing') return;
  elapsedBeforeSegment = elapsedNow();
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  sessionState = 'paused';
  setStatus(t('playbackPaused'));
  updatePlaybackControls();
  refreshEstimate();
}

function seekSignal(direction) {
  if (sessionState !== 'playing' && sessionState !== 'paused') return;

  const elapsed = elapsedNow();
  const signals = frames
    .map((frame, index) => ({ frame, index }))
    .filter(({ frame }) => frame.frameKind === 'signal');
  let position = signals.findIndex(({ frame }) => elapsed >= frame.startMs
    && elapsed < frame.startMs + frame.durationMs);

  if (position < 0) {
    position = -1;
    for (let index = 0; index < signals.length; index += 1) {
      if (signals[index].frame.startMs <= elapsed) position = index;
    }
  }

  const target = signals[Math.max(0, Math.min(signals.length - 1, position + direction))];
  if (!target) return;

  elapsedBeforeSegment = target.frame.startMs;
  if (sessionState === 'playing') segmentStartedAt = performance.now();
  currentFrameIndex = -1;
  if (sessionState === 'playing') {
    cancelAnimationFrame(animationFrame);
    tick(segmentStartedAt);
  } else {
    drawFrame(target.index, elapsedBeforeSegment);
  }
}

function updateSetting(key, value) {
  if (key === 'createRandom') {
    player.phraseInput.value = chooseSamples().map(({ text }) => text).join('\n');
    player.phraseInput.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }

  settings[key] = value;
  if (key === 'characterId') {
    const variants = getSkins().filter((skin) => skin.role === value);
    if (!variants.some((skin) => skin.genderVariant === settings.genderVariant)) {
      settings.genderVariant = variants[0]?.genderVariant ?? 'neutral';
    }
    playerThree.setModel(value);
    chartThree.setModel(value);
    quizThree.setModel(value);
  }
  if (key === 'language' || key === 'difficulty') samples = chooseSamples();
  if (key === 'muted') setMuted(value);
  settingsPersistent = writeStored('settings', settings);
  refreshLocalizedInterface();
  if (['characterId', 'genderVariant', 'leftArmColor', 'rightArmColor'].includes(key)) syncCharacterMode();
  if (key === 'showCurrentText' && currentFrameIndex >= 0) {
    drawFrame(currentFrameIndex, elapsedNow());
  }
  const changesTimeline = ['secondsPerSignal', 'repeatCount', 'repeatMode', 'diacritics', 'language', 'difficulty', 'characterId', 'genderVariant'].includes(key);
  if (changesTimeline && (sessionState === 'playing' || sessionState === 'paused')) {
    stopSession(false);
  }
  refreshEstimate();
  if (!settingsPersistent) setStatus(t('storageWarning'));
}

function showView(view) {
  const isQuiz = view === 'quiz';
  const isLearn = view === 'learn';
  const isCourier = view === 'courier';
  currentView = view;
  if (isQuiz && (sessionState === 'playing' || sessionState === 'paused')) stopSession(false);
  learningPanel.hidden = !isLearn;
  quizView.element.hidden = !isQuiz;
  chartView.element.hidden = view !== 'chart';
  courierView.element.hidden = !isCourier;
  learnTab.setAttribute('aria-pressed', String(isLearn));
  quizTab.setAttribute('aria-pressed', String(isQuiz));
  chartTab.setAttribute('aria-pressed', String(view === 'chart'));
  courierTab.setAttribute('aria-pressed', String(isCourier));
  courierView.setActive(isCourier);
  if (isQuiz) quizView.activate();
  else quizView.deactivate();
  syncCharacterMode();
  if (view === 'chart') renderChartPose(chartCurrentPose, chartCurrentPose, 1, true);
}

player.phraseInput.addEventListener('input', () => {
  if (sessionState === 'playing' || sessionState === 'paused') stopSession(false);
  setStatus('');
  refreshEstimate();
});
player.buttons.start.addEventListener('click', () => startSession(inputPhrases()));
player.buttons.play.addEventListener('click', resumeSession);
player.buttons.pause.addEventListener('click', pauseSession);
player.buttons.previous.addEventListener('click', () => seekSignal(-1));
player.buttons.next.addEventListener('click', () => seekSignal(1));
player.buttons.stop.addEventListener('click', () => stopSession());
player.buttons.replay.addEventListener('click', () => {
  if (lastCompletedPhraseIndex === null) return;
  startSession([sessionPhrases[lastCompletedPhraseIndex]]);
});
window.addEventListener('resize', () => {
  if (currentFrameIndex >= 0) drawFrame(currentFrameIndex, elapsedNow());
});
learnTab.addEventListener('click', () => showView('learn'));
quizTab.addEventListener('click', () => showView('quiz'));
chartTab.addEventListener('click', () => showView('chart'));
courierTab.addEventListener('click', () => showView('courier'));

const initialPose = { leftPosition: 0, rightPosition: 0 };
renderPlayerPose(initialPose, initialPose, 1, true);
player.positionGuide.update({ token: 'REST', ...initialPose });
refreshLocalizedInterface();
refreshEstimate();
updatePlaybackControls();
showView('learn');
if (!settingsPersistent) setStatus(t('storageWarning'));