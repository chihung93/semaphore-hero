import { semaphore } from '../../data/semaphore.js';

const digitSignals = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export function encode(text) {
  const result = [];
  let numberMode = false;

  const appendSignal = (token, char = '') => {
    const signal = semaphore[token];

    if (signal) {
      result.push({
        token: signal.token,
        left: signal.leftPosition,
        right: signal.rightPosition,
        char,
      });
    }
  };

  for (const character of String(text ?? '').toUpperCase()) {
    if (/\s/u.test(character)) {
      if (result.length > 0 && result[result.length - 1].token !== 'REST') {
        appendSignal('REST', ' ');
      }
      continue;
    }

    if (/^\d$/u.test(character)) {
      if (!numberMode) {
        appendSignal('NUMBER');
        numberMode = true;
      }

      const number = Number(character);
      appendSignal(number === 0 ? 'K' : digitSignals[number - 1], character);
      continue;
    }

    if (/^[A-Z]$/u.test(character)) {
      if (numberMode) {
        appendSignal('J', 'J');
        numberMode = false;
      }

      appendSignal(character, character);
    }
  }

  if (result[result.length - 1]?.token === 'REST') {
    result.pop();
  }

  return result;
}