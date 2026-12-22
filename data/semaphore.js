// Positions describe the signaller's anatomical left and right arms, not viewer sides.
const letter = (token, leftPosition, rightPosition) => Object.freeze({
  token,
  kind: 'letter',
  leftPosition,
  rightPosition,
});

const control = (token, leftPosition, rightPosition) => Object.freeze({
  token,
  kind: 'control',
  leftPosition,
  rightPosition,
});

export const semaphore = Object.freeze({
  A: letter('A', 0, 1),
  B: letter('B', 0, 2),
  C: letter('C', 0, 3),
  D: letter('D', 0, 4),
  E: letter('E', 5, 0),
  F: letter('F', 6, 0),
  G: letter('G', 7, 0),
  H: letter('H', 1, 2),
  I: letter('I', 1, 3),
  J: letter('J', 6, 4),
  K: letter('K', 4, 1),
  L: letter('L', 5, 1),
  M: letter('M', 6, 1),
  N: letter('N', 7, 1),
  O: letter('O', 3, 2),
  P: letter('P', 4, 2),
  Q: letter('Q', 5, 2),
  R: letter('R', 6, 2),
  S: letter('S', 7, 2),
  T: letter('T', 4, 3),
  U: letter('U', 5, 3),
  V: letter('V', 7, 4),
  W: letter('W', 6, 5),
  X: letter('X', 7, 5),
  Y: letter('Y', 6, 3),
  Z: letter('Z', 6, 7),
  NUMBER: control('NUMBER', 5, 4),
  CANCEL: control('CANCEL', 7, 3),
  REST: control('REST', 0, 0),
});

export const semaphorePositionClockTimes = Object.freeze([
  '6:00',
  '7:30',
  '9:00',
  '10:30',
  '12:00',
  '1:30',
  '3:00',
  '4:30',
]);