const poseTransitionFraction = 0.2;

export function mapSemaphorePositionsToViewerSides({ leftPosition, rightPosition }) {
  return {
    viewerLeftPosition: rightPosition,
    viewerRightPosition: leftPosition,
  };
}

export function interpolatePosition(from, to, progress, anatomicalSide) {
  const amount = Math.max(0, Math.min(1, progress));
  const liftForPosition = (position) => {
    const normalized = ((position % 8) + 8) % 8;
    if (anatomicalSide === 'RH') {
      if (normalized <= 5) return normalized * 45;
      if (normalized >= 7) return (normalized - 8) * 45;
    } else if (anatomicalSide === 'LH') {
      if (normalized <= 1) return -normalized * 45;
      if (normalized >= 3) return (8 - normalized) * 45;
    }
    throw new RangeError(`Unsupported ${anatomicalSide} arm position: ${position}`);
  };
  const fromLift = liftForPosition(from);
  const toLift = liftForPosition(to);
  const lift = fromLift + (toLift - fromLift) * amount;
  const position = anatomicalSide === 'RH' ? lift / 45 : -lift / 45;

  return ((position % 8) + 8) % 8;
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