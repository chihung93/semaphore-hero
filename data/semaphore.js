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
  E: letter('E', 0, 5),
  F: letter('F', 0, 6),
  G: letter('G', 0, 7),
  H: letter('H', 1, 2),
  I: letter('I', 1, 3),
  J: letter('J', 4, 6),
  K: letter('K', 1, 4),
  L: letter('L', 1, 5),
  M: letter('M', 1, 6),
  N: letter('N', 1, 7),
  O: letter('O', 2, 3),
  P: letter('P', 2, 4),
  Q: letter('Q', 2, 5),
  R: letter('R', 2, 6),
  S: letter('S', 2, 7),
  T: letter('T', 3, 4),
  U: letter('U', 3, 5),
  V: letter('V', 4, 7),
  W: letter('W', 5, 6),
  X: letter('X', 5, 7),
  Y: letter('Y', 3, 6),
  Z: letter('Z', 6, 7),
  NUMBER: control('NUMBER', 4, 5),
  CANCEL: control('CANCEL', 3, 7),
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