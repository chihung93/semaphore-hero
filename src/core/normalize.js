const combiningMark = /\p{M}/u;
const letter = /^[a-z]$/i;
const digit = /^\d$/;
const toneMarkers = new Map([
  ['\u0301', 'S'],
  ['\u0300', 'F'],
  ['\u0309', 'R'],
  ['\u0303', 'X'],
  ['\u0323', 'J'],
]);

function graphemes(value) {
  const result = [];

  for (const character of value) {
    if (combiningMark.test(character) && result.length > 0) {
      result[result.length - 1] += character;
    } else {
      result.push(character);
    }
  }

  return result;
}

function telexLetter(base, marks) {
  const normalizedBase = base.toLowerCase();
  const hasMark = (mark) => marks.includes(mark);

  if (normalizedBase === 'a' && hasMark('\u0302')) return 'AA';
  if (normalizedBase === 'e' && hasMark('\u0302')) return 'EE';
  if (normalizedBase === 'o' && hasMark('\u0302')) return 'OO';
  if (normalizedBase === 'a' && hasMark('\u0306')) return 'AW';
  if (normalizedBase === 'o' && hasMark('\u031b')) return 'OW';
  if (normalizedBase === 'u' && hasMark('\u031b')) return 'UW';

  return normalizedBase.toUpperCase();
}

export function normalize(text, { lang = 'vi', diacritics = 'strip' } = {}) {
  const input = String(text ?? '');
  const useTelex = lang === 'vi' && diacritics === 'telex';
  const warnings = [];
  let output = '';
  let syllable = '';
  let tone = '';
  let pendingSpace = false;

  const flushSyllable = () => {
    if (syllable) {
      const hasFinalStop = useTelex && tone && /[TCP]$/u.test(syllable);
      output += hasFinalStop
        ? `${syllable.slice(0, -1)}${tone}${syllable.slice(-1)}`
        : syllable + tone;
      syllable = '';
      tone = '';
    }
  };

  const appendSpaceIfNeeded = () => {
    if (pendingSpace && output && !output.endsWith(' ')) {
      output += ' ';
    }
    pendingSpace = false;
  };

  for (const cluster of graphemes(input)) {
    if (/^\s+$/u.test(cluster)) {
      flushSyllable();
      pendingSpace = output.length > 0;
      continue;
    }

    const decomposed = Array.from(cluster.normalize('NFD'));
    const base = decomposed.find((character) => !combiningMark.test(character));
    const marks = decomposed.filter((character) => combiningMark.test(character));

    if (!base) {
      warnings.push({ character: cluster });
      continue;
    }

    if (digit.test(base)) {
      flushSyllable();
      appendSpaceIfNeeded();
      output += base;
      continue;
    }

    if (base === 'Đ' || base === 'đ') {
      appendSpaceIfNeeded();
      syllable += useTelex ? 'DD' : 'D';
      continue;
    }

    if (letter.test(base)) {
      appendSpaceIfNeeded();
      syllable += useTelex ? telexLetter(base, marks) : base.toUpperCase();

      if (useTelex) {
        for (const mark of marks) {
          if (toneMarkers.has(mark)) {
            tone = toneMarkers.get(mark);
          }
        }
      }

      continue;
    }

    flushSyllable();
    warnings.push({ character: cluster });
    pendingSpace = output.length > 0;
  }

  flushSyllable();

  return { text: output.trim().replace(/\s+/g, ' '), warnings };
}