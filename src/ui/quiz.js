import { scoreAnswer } from '../core/score.js';
import { schedule, formatDuration } from '../core/schedule.js';
import { drawCharacterFrame } from '../render/renderer.js';
import { getSkin } from '../render/skins.js';
import { playFlagSwish } from '../audio/sfx.js';
import { readStored, writeStored } from './storage.js';

function makeButton(text, className = 'secondary-button') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  return button;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function createQuizView({ t, getSettings, getPhrases }) {
  const section = makeElement('section', 'quiz-view panel');
  section.hidden = true;
  const heading = makeElement('h2', '', t('quizTitle'));
  const stage = makeElement('div', 'quiz-stage');
  const canvas = document.createElement('canvas');
  canvas.className = 'character-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('quizTitle'));
  const modelCanvas = document.createElement('canvas');
  modelCanvas.className = 'character-canvas three-canvas';
  modelCanvas.hidden = true;
  modelCanvas.setAttribute('role', 'img');
  modelCanvas.setAttribute('aria-label', t('chartCharacterDescription'));
  stage.append(canvas, modelCanvas);

  const progress = makeElement('p', 'quiz-progress');
  const status = makeElement('p', 'status-message');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const start = makeButton(t('quizStart'), 'primary-button');
  const review = makeButton(t('replayRemaining', { count: 2 }));
  review.hidden = true;
  const replayNote = makeElement('p', 'replay-note', t('replayPenalty'));
  replayNote.hidden = true;

  const answerPanel = makeElement('div', 'quiz-answer');
  answerPanel.hidden = true;
  const answerLabel = makeElement('label', '', t('answerLabel'));
  answerLabel.htmlFor = 'quiz-answer-input';
  const answerInput = document.createElement('input');
  answerInput.type = 'text';
  answerInput.id = 'quiz-answer-input';
  answerInput.placeholder = t('answerPlaceholder');
  answerInput.autocomplete = 'off';
  const submit = makeButton(t('submitAnswer'), 'primary-button');
  const feedback = makeElement('p', 'quiz-feedback');
  const next = makeButton(t('nextPhrase'));
  next.hidden = true;
  answerPanel.append(answerLabel, answerInput, submit, feedback, next);

  const resultPanel = makeElement('section', 'quiz-results');
  resultPanel.hidden = true;
  const resultHeading = makeElement('h3', '', t('roundResults'));
  const totalScore = makeElement('p', 'result-total-score');
  const accuracySummary = makeElement('p', 'result-accuracy');
  const roundTime = makeElement('p', 'result-round-time');
  const topHeading = makeElement('h3', '', t('topTen'));
  const topList = document.createElement('ol');
  resultPanel.append(resultHeading, totalScore, accuracySummary, roundTime, topHeading, topList);

  section.append(heading, stage, progress, status, start, review, replayNote, answerPanel, resultPanel);

  let roundPhrases = [];
  let roundAnswers = [];
  let roundScore = 0;
  let roundStartMs = 0;
  let phraseStartMs = 0;
  let signalStartMs = 0;
  let expectedMs = 0;
  let replayCount = 0;
  let roundSettings = null;
  let resultEntry = null;
  let rankedEntries = [];
  let scoreWasPersistent = true;
  let frames = [];
  let totalMs = 0;
  let currentFrameIndex = -1;
  let animationFrame = 0;
  let playing = false;
  let active = false;
  let threeRenderer = null;
  let threeReady = false;

  function settings() {
    return getSettings();
  }

  function poseAt(frame) {
    return frame?.frameKind === 'signal'
      ? { leftPosition: frame.leftPosition, rightPosition: frame.rightPosition }
      : { leftPosition: 0, rightPosition: 0 };
  }

  function selectedCharacterId() {
    return roundSettings?.characterId ?? settings().characterId;
  }

  function shouldUseThreeHero() {
    return threeReady && (selectedCharacterId() === 'mage-3d' || selectedCharacterId() === 'knight-3d');
  }

  function syncHeroCanvas() {
    const useThree = shouldUseThreeHero();
    canvas.hidden = useThree;
    modelCanvas.hidden = !useThree;
    if (useThree) threeRenderer?.setModel(selectedCharacterId());
    if (currentFrameIndex >= 0) renderFrame(currentFrameIndex, performance.now() - signalStartMs);
  }

  function renderFrame(index, elapsed) {
    const frame = frames[index];
    if (!frame) return;
    const from = poseAt(frames[index - 1]);
    const to = poseAt(frame);
    const fraction = Math.max(0, Math.min(1, (elapsed - frame.startMs) / frame.durationMs));
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (shouldUseThreeHero() && threeRenderer) {
      canvas.hidden = true;
      modelCanvas.hidden = false;
      threeRenderer.setPose(from, to, fraction, reduced);
    } else {
      canvas.hidden = false;
      modelCanvas.hidden = true;
      drawCharacterFrame(canvas, getSkin(selectedCharacterId(),
        roundSettings?.genderVariant ?? settings().genderVariant), from, to, fraction, reduced);
    }
    progress.textContent = t('quizProgress', { current: roundAnswers.length + 1, total: roundPhrases.length });
  }

  function finishSignals() {
    playing = false;
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    answerPanel.hidden = false;
    answerInput.value = '';
    answerInput.disabled = false;
    submit.disabled = false;
    review.hidden = false;
    replayNote.hidden = false;
    review.textContent = t('replayRemaining', { count: Math.max(0, 2 - replayCount) });
    review.disabled = replayCount >= 2;
    status.textContent = '';
    answerInput.focus();
  }

  function tick(now) {
    if (!playing) return;
    const elapsed = now - signalStartMs;
    if (elapsed >= totalMs) {
      finishSignals();
      return;
    }

    while (currentFrameIndex + 1 < frames.length
      && frames[currentFrameIndex + 1].startMs <= elapsed) {
      currentFrameIndex += 1;
      if (frames[currentFrameIndex].frameKind === 'signal' && !settings().muted) {
        playFlagSwish();
      }
    }

    renderFrame(currentFrameIndex, elapsed);
    animationFrame = requestAnimationFrame(tick);
  }

  function playPhraseSignals() {
    const currentSettings = roundSettings ?? settings();
    const timeline = schedule([roundPhrases[roundAnswers.length]], {
      ...currentSettings,
      repeatCount: 1,
      repeatMode: 'perPhrase',
    });
    frames = timeline.frames;
    totalMs = timeline.totalMs;
    expectedMs = timeline.totalMs;
    currentFrameIndex = -1;
    if (!frames.length || totalMs <= 0) {
      finishSignals();
      return;
    }
    playing = true;
    answerPanel.hidden = true;
    review.hidden = true;
    replayNote.hidden = true;
    status.textContent = t('watchSignals');
    signalStartMs = performance.now();
    if (!phraseStartMs) phraseStartMs = signalStartMs;
    tick(signalStartMs);
  }

  function startRound() {
    const selected = getPhrases().filter((phrase) => String(phrase).trim());
    roundPhrases = selected.length ? [...selected] : [];
    if (!roundPhrases.length) {
      status.textContent = t('noSupportedSignals');
      return;
    }
    roundAnswers = [];
    roundScore = 0;
    roundSettings = { ...settings() };
    roundStartMs = performance.now();
    replayCount = 0;
    resultPanel.hidden = true;
    answerPanel.hidden = true;
    review.hidden = true;
    replayNote.hidden = true;
    next.hidden = true;
    feedback.textContent = '';
    start.hidden = true;
    status.textContent = '';
    beginPhrase();
  }

  function beginPhrase() {
    replayCount = 0;
    phraseStartMs = 0;
    signalStartMs = 0;
    expectedMs = 0;
    playPhraseSignals();
  }

  function reviewPhrase() {
    if (playing || replayCount >= 2) return;
    replayCount += 1;
    playPhraseSignals();
  }

  function submitAnswer() {
    if (playing) return;
    const current = roundSettings ?? settings();
    const elapsedMs = Math.max(0, performance.now() - phraseStartMs);
    const answer = answerInput.value;
    const result = scoreAnswer(roundPhrases[roundAnswers.length], answer, {
      elapsedMs,
      expectedMs,
      replays: replayCount,
      lang: current.language,
      diacritics: current.diacritics,
    });
    roundAnswers.push({ ...result, elapsedMs, expectedMs, replays: replayCount });
    roundScore += result.score;
    feedback.textContent = t('attemptScore', {
      score: result.score,
      correct: result.correctChars,
      total: result.total,
    });
    answerInput.disabled = true;
    submit.disabled = true;
    review.hidden = true;
    replayNote.hidden = true;
    next.textContent = roundAnswers.length < roundPhrases.length ? t('nextPhrase') : t('showResults');
    next.hidden = false;
    next.focus();
  }

  function renderTopTen(entries) {
    topList.replaceChildren();
    if (!entries.length) {
      topList.append(makeElement('li', '', t('noScores')));
      return;
    }

    for (const entry of entries.slice(0, 10)) {
      const item = makeElement('li', '', `${entry.score} — ${formatDuration(entry.elapsedMs, settings().language)}`);
      topList.append(item);
    }
  }

  function showResults() {
    const elapsedMs = Math.round(performance.now() - roundStartMs);
    const correctChars = roundAnswers.reduce((total, attempt) => total + attempt.correctChars, 0);
    const totalChars = roundAnswers.reduce((total, attempt) => total + attempt.total, 0);
    const entry = {
      score: roundScore,
      correctChars,
      totalChars,
      elapsedMs,
      phraseCount: roundPhrases.length,
      playedAt: new Date().toISOString(),
    };
    const stored = readStored('scores', []);
    const entries = Array.isArray(stored.value) ? stored.value.filter((item) => Number.isFinite(item.score)
      && Number.isFinite(item.elapsedMs)
      && Number.isFinite(item.correctChars)
      && Number.isFinite(item.totalChars)
      && Number.isFinite(item.phraseCount)
      && typeof item.playedAt === 'string') : [];
    const ranked = [...entries, entry].sort((left, right) => right.score - left.score
      || left.elapsedMs - right.elapsedMs
      || left.playedAt.localeCompare(right.playedAt)).slice(0, 10);
    rankedEntries = ranked;
    resultEntry = { score: roundScore, correctChars, totalChars, elapsedMs };
    scoreWasPersistent = writeStored('scores', ranked);
    totalScore.textContent = `${t('overallScore')}: ${roundScore}`;
    accuracySummary.textContent = `${t('correctCharacters')}: ${correctChars}/${totalChars}`;
    roundTime.textContent = `${t('roundTime')}: ${formatDuration(elapsedMs, settings().language)}`;
    renderTopTen(ranked);
    resultPanel.hidden = false;
    answerPanel.hidden = true;
    review.hidden = true;
    replayNote.hidden = true;
    start.hidden = false;
    start.textContent = t('quizStart');
    status.textContent = scoreWasPersistent ? t('quizComplete') : `${t('quizComplete')} ${t('storageWarning')}`;
  }

  function advance() {
    if (roundAnswers.length >= roundPhrases.length) {
      showResults();
      return;
    }
    feedback.textContent = '';
    next.hidden = true;
    beginPhrase();
  }

  function deactivate() {
    active = false;
    roundSettings = null;
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    if (playing) {
      playing = false;
      start.hidden = false;
      start.textContent = t('quizStart');
      answerPanel.hidden = true;
      review.hidden = true;
      replayNote.hidden = true;
      next.hidden = true;
      status.textContent = '';
    }
  }

  function activate() {
    active = true;
  }

  function updateLabels(translator) {
    heading.textContent = translator('quizTitle');
    canvas.setAttribute('aria-label', translator('quizTitle'));
    modelCanvas.setAttribute('aria-label', translator('chartCharacterDescription'));
    start.textContent = translator('quizStart');
    answerLabel.textContent = translator('answerLabel');
    answerInput.placeholder = translator('answerPlaceholder');
    submit.textContent = translator('submitAnswer');
    replayNote.textContent = translator('replayPenalty');
    review.textContent = translator('replayRemaining', { count: Math.max(0, 2 - replayCount) });
    resultHeading.textContent = translator('roundResults');
    topHeading.textContent = translator('topTen');
    if (!next.hidden) {
      next.textContent = translator(roundAnswers.length < roundPhrases.length ? 'nextPhrase' : 'showResults');
    }
    if (resultEntry) {
      totalScore.textContent = `${translator('overallScore')}: ${resultEntry.score}`;
      accuracySummary.textContent = `${translator('correctCharacters')}: ${resultEntry.correctChars}/${resultEntry.totalChars}`;
      roundTime.textContent = `${translator('roundTime')}: ${formatDuration(resultEntry.elapsedMs, settings().language)}`;
      renderTopTen(rankedEntries);
      status.textContent = scoreWasPersistent
        ? translator('quizComplete')
        : `${translator('quizComplete')} ${translator('storageWarning')}`;
    }
  }

  start.addEventListener('click', startRound);
  review.addEventListener('click', reviewPhrase);
  submit.addEventListener('click', submitAnswer);
  answerInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submitAnswer();
  });
  next.addEventListener('click', advance);

  return {
    element: section,
    activate,
    deactivate,
    modelCanvas,
    setThreeRenderer(renderer) {
      threeRenderer = renderer;
      syncHeroCanvas();
    },
    setThreeReady(ready) {
      threeReady = Boolean(ready);
      syncHeroCanvas();
    },
    updateLabels,
  };
}