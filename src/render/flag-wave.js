export function getFlagWaveOffset(normalizedX, phase) {
  return Math.sin(phase - normalizedX * 9) * 0.05 * normalizedX;
}