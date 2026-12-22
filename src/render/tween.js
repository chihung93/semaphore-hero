const poseTransitionFraction = 0.2;

export function mapSemaphorePositionsToViewerSides({ leftPosition, rightPosition }) {
  return {
    viewerLeftPosition: rightPosition,
    viewerRightPosition: leftPosition,
  };
}

export function interpolatePosition(from, to, progress) {
  const amount = Math.max(0, Math.min(1, progress));
  const difference = ((to - from + 4) % 8 + 8) % 8 - 4;

  return ((from + difference * amount) % 8 + 8) % 8;
}

export function transitionProgress(progress, transitionFraction = poseTransitionFraction) {
  const duration = Number.isFinite(transitionFraction) && transitionFraction > 0
    ? transitionFraction
    : poseTransitionFraction;
  const amount = Math.max(0, Math.min(1, progress / duration));

  return amount * amount * (3 - 2 * amount);
}

export function positionVector(position) {
  const angle = position * Math.PI / 4;

  return {
    x: -Math.sin(angle),
    y: Math.cos(angle),
  };
}