import {
  interpolatePosition,
  mapSemaphorePositionsToViewerSides,
  positionVector,
  transitionProgress,
} from './tween.js';

function roundedRect(context, x, y, width, height, radius) {
  const size = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + size, y);
  context.lineTo(x + width - size, y);
  context.quadraticCurveTo(x + width, y, x + width, y + size);
  context.lineTo(x + width, y + height - size);
  context.quadraticCurveTo(x + width, y + height, x + width - size, y + height);
  context.lineTo(x + size, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - size);
  context.lineTo(x, y + size);
  context.quadraticCurveTo(x, y, x + size, y);
  context.closePath();
}

function armPosition(position) {
  return positionVector(position);
}

function drawFlag(context, hand, vector, colors, scale) {
  const poleStart = {
    x: hand.x - vector.x * 7 * scale,
    y: hand.y - vector.y * 7 * scale,
  };
  const poleEnd = {
    x: hand.x + vector.x * 28 * scale,
    y: hand.y + vector.y * 28 * scale,
  };
  const side = 27 * scale;
  const angle = Math.atan2(vector.y, vector.x);
  const [first = '#d62828', second = '#ffffff'] = colors ?? [];

  context.beginPath();
  context.moveTo(poleStart.x, poleStart.y);
  context.lineTo(poleEnd.x, poleEnd.y);
  context.strokeStyle = '#17243a';
  context.lineWidth = 5 * scale;
  context.lineCap = 'round';
  context.stroke();
  context.beginPath();
  context.moveTo(poleStart.x, poleStart.y);
  context.lineTo(poleEnd.x, poleEnd.y);
  context.strokeStyle = '#d8a656';
  context.lineWidth = 2.4 * scale;
  context.stroke();

  context.save();
  context.translate(poleEnd.x, poleEnd.y);
  context.rotate(angle + Math.PI / 2);
  context.fillStyle = first;
  context.fillRect(0, -side / 2, side, side);
  context.fillStyle = second;
  context.beginPath();
  context.moveTo(0, -side / 2);
  context.lineTo(side, -side / 2);
  context.lineTo(side, side / 2);
  context.closePath();
  context.fill();
  context.strokeStyle = '#243047';
  context.lineWidth = 2 * scale;
  context.strokeRect(0, -side / 2, side, side);
  context.restore();
}

function drawHand(context, point, skinColor, scale) {
  context.beginPath();
  context.ellipse(point.x, point.y, 7 * scale, 6 * scale, 0, 0, Math.PI * 2);
  context.fillStyle = '#100e20';
  context.fill();
  context.beginPath();
  context.ellipse(point.x, point.y, 5 * scale, 4 * scale, 0, 0, Math.PI * 2);
  context.fillStyle = skinColor;
  context.fill();
}

function drawArm(context, shoulder, pose, length, color, skinColor, flagColors, scale) {
  const vector = armPosition(pose);
  const end = {
    x: shoulder.x + vector.x * length,
    y: shoulder.y + vector.y * length,
  };

  context.beginPath();
  context.moveTo(shoulder.x, shoulder.y);
  context.lineTo(end.x, end.y);
  context.strokeStyle = '#100e20';
  context.lineWidth = 21 * scale;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
  context.beginPath();
  context.moveTo(shoulder.x, shoulder.y);
  context.lineTo(end.x, end.y);
  context.strokeStyle = color;
  context.lineWidth = 14 * scale;
  context.lineCap = 'round';
  context.stroke();

  return { end, vector, skinColor, flagColors };
}

function drawArmSignal(context, arm, scale) {
  drawFlag(context, arm.end, arm.vector, arm.flagColors, scale);
  drawHand(context, arm.end, arm.skinColor, scale);
}

function drawBottom(context, clothing, palette, centerX, waistY, scale) {
  const bottom = clothing?.bottom ?? 'trousers';
  const color = palette.pants ?? '#243b62';

  context.fillStyle = color;
  if (bottom === 'skirt') {
    context.beginPath();
    context.moveTo(centerX - 18 * scale, waistY);
    context.lineTo(centerX + 18 * scale, waistY);
    context.lineTo(centerX + 37 * scale, waistY + 53 * scale);
    context.lineTo(centerX - 37 * scale, waistY + 53 * scale);
    context.closePath();
    context.fill();
  } else {
    const gap = bottom === 'shorts' ? 3 * scale : 7 * scale;
    const legHeight = bottom === 'shorts' ? 32 * scale : 70 * scale;
    roundedRect(context, centerX - 23 * scale, waistY, 22 * scale, legHeight, 6 * scale);
    context.fill();
    roundedRect(context, centerX + gap, waistY, 22 * scale, legHeight, 6 * scale);
    context.fill();
  }
}

function drawHeadwear(context, kind, centerX, headY, palette, scale) {
  if (!kind || kind === 'none') return;

  context.fillStyle = palette.hat ?? '#1f3a68';
  if (kind === 'wide-brim') {
    context.beginPath();
    context.ellipse(centerX, headY - 15 * scale, 34 * scale, 7 * scale, 0, 0, Math.PI * 2);
    context.fill();
    roundedRect(context, centerX - 19 * scale, headY - 34 * scale, 38 * scale, 20 * scale, 5 * scale);
    context.fill();
    return;
  }

  if (kind === 'tu-an') {
    context.beginPath();
    context.moveTo(centerX - 23 * scale, headY - 18 * scale);
    context.lineTo(centerX - 15 * scale, headY - 37 * scale);
    context.lineTo(centerX + 15 * scale, headY - 37 * scale);
    context.lineTo(centerX + 23 * scale, headY - 18 * scale);
    context.closePath();
    context.fill();
  }
}

function drawSleeve(context, shoulder, pose, length, color, puffed, scale) {
  const vector = armPosition(pose);
  const end = {
    x: shoulder.x + vector.x * length,
    y: shoulder.y + vector.y * length,
  };

  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineCap = 'round';
  if (puffed) {
    context.translate((shoulder.x + end.x) / 2, (shoulder.y + end.y) / 2);
    context.rotate(Math.atan2(vector.y, vector.x));
    context.beginPath();
    context.ellipse(0, 0, length * 0.62, 10 * scale, 0, 0, Math.PI * 2);
    context.fill();
  } else {
    context.beginPath();
    context.moveTo(shoulder.x, shoulder.y);
    context.lineTo(end.x, end.y);
    context.lineWidth = (length > 30 * scale ? 13 : 18) * scale;
    context.stroke();
  }
  context.restore();
}

function drawCollar(context, kind, centerX, shoulderY, scale) {
  if (kind === 'peter-pan') {
    context.fillStyle = '#f4f6fb';
    context.beginPath();
    context.ellipse(centerX - 9 * scale, shoulderY + 6 * scale, 8 * scale, 4 * scale, -0.5, 0, Math.PI * 2);
    context.ellipse(centerX + 9 * scale, shoulderY + 6 * scale, 8 * scale, 4 * scale, 0.5, 0, Math.PI * 2);
    context.fill();
  } else if (kind === 'scout') {
    context.fillStyle = '#f4f6fb';
    context.beginPath();
    context.moveTo(centerX - 8 * scale, shoulderY - 1 * scale);
    context.lineTo(centerX, shoulderY + 15 * scale);
    context.lineTo(centerX + 8 * scale, shoulderY - 1 * scale);
    context.closePath();
    context.fill();
  }
}

function drawFootwear(context, clothing, palette, skinColor, centerX, canvasHeight, scale) {
  const footY = canvasHeight * 0.86;
  const shoeY = canvasHeight * 0.88;

  if (clothing.socks) {
    context.fillStyle = palette.socks ?? '#eef3f8';
    roundedRect(context, centerX - 24 * scale, footY - 7 * scale, 20 * scale, 13 * scale, 3 * scale);
    context.fill();
    roundedRect(context, centerX + 4 * scale, footY - 7 * scale, 20 * scale, 13 * scale, 3 * scale);
    context.fill();
  }

  context.fillStyle = skinColor;
  roundedRect(context, centerX - 24 * scale, footY, 20 * scale, 9 * scale, 4 * scale);
  context.fill();
  roundedRect(context, centerX + 4 * scale, footY, 20 * scale, 9 * scale, 4 * scale);
  context.fill();

  if (clothing.footwear === 'sandals') {
    context.strokeStyle = palette.shoes ?? '#1f3a68';
    context.lineWidth = 3 * scale;
    context.beginPath();
    context.moveTo(centerX - 22 * scale, shoeY);
    context.lineTo(centerX - 14 * scale, footY + 2 * scale);
    context.lineTo(centerX - 6 * scale, shoeY);
    context.moveTo(centerX + 6 * scale, shoeY);
    context.lineTo(centerX + 14 * scale, footY + 2 * scale);
    context.lineTo(centerX + 22 * scale, shoeY);
    context.stroke();
  } else {
    context.fillStyle = palette.shoes ?? '#243047';
    roundedRect(context, centerX - 31 * scale, shoeY, 30 * scale, 10 * scale, 5 * scale);
    context.fill();
    roundedRect(context, centerX + 1 * scale, shoeY, 30 * scale, 10 * scale, 5 * scale);
    context.fill();
  }
}

function drawBadge(context, centerX, shoulderY, scale) {
  const badgeX = centerX + 17 * scale;
  const badgeY = shoulderY + 20 * scale;

  context.beginPath();
  context.arc(badgeX, badgeY, 8 * scale, 0, Math.PI * 2);
  context.fillStyle = '#8bc34a';
  context.fill();
  context.strokeStyle = '#ffffff';
  context.lineWidth = 1.5 * scale;
  context.stroke();

  context.fillStyle = '#ffffff';
  for (let petal = 0; petal < 8; petal += 1) {
    context.save();
    context.translate(badgeX, badgeY);
    context.rotate(petal * Math.PI / 4);
    context.beginPath();
    context.ellipse(0, -3.2 * scale, 2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  context.beginPath();
  context.arc(badgeX, badgeY, 1.4 * scale, 0, Math.PI * 2);
  context.fill();
}

function drawCatCharacter(context, canvasWidth, canvasHeight, skin) {
  const scale = Math.min(canvasWidth / 300, canvasHeight / 290);
  const centerX = canvasWidth / 2;
  const shoulderY = canvasHeight * 0.49;
  const waistY = canvasHeight * 0.72;
  const faceY = canvasHeight * 0.34;
  const palette = skin?.palette ?? {};
  const furColor = palette.skin ?? '#ffe2b8';
  const earColor = palette.ear ?? '#f3a5b6';
  const shirtColor = palette.shirt ?? '#a9d8f2';
  const outlineColor = '#493b48';
  const armLength = Math.min(canvasWidth * 0.26, 76 * scale);
  const leftShoulder = { x: centerX - 20 * scale, y: shoulderY };
  const rightShoulder = { x: centerX + 20 * scale, y: shoulderY };
  const { viewerLeftPosition, viewerRightPosition } = mapSemaphorePositionsToViewerSides(skin);

  context.strokeStyle = outlineColor;
  context.lineWidth = 9 * scale;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(centerX + 25 * scale, waistY + 13 * scale);
  context.quadraticCurveTo(centerX + 53 * scale, waistY + 4 * scale, centerX + 42 * scale, waistY - 13 * scale);
  context.stroke();
  context.strokeStyle = furColor;
  context.lineWidth = 5 * scale;
  context.beginPath();
  context.moveTo(centerX + 25 * scale, waistY + 13 * scale);
  context.quadraticCurveTo(centerX + 53 * scale, waistY + 4 * scale, centerX + 42 * scale, waistY - 13 * scale);
  context.stroke();

  context.fillStyle = palette.pants ?? '#6682a6';
  roundedRect(context, centerX - 27 * scale, waistY, 24 * scale, 37 * scale, 8 * scale);
  context.fill();
  roundedRect(context, centerX + 3 * scale, waistY, 24 * scale, 37 * scale, 8 * scale);
  context.fill();
  context.fillStyle = furColor;
  context.beginPath();
  context.ellipse(centerX - 15 * scale, waistY + 39 * scale, 15 * scale, 7 * scale, 0, 0, Math.PI * 2);
  context.ellipse(centerX + 15 * scale, waistY + 39 * scale, 15 * scale, 7 * scale, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = outlineColor;
  roundedRect(context, centerX - 37 * scale, shoulderY - 8 * scale, 74 * scale, 75 * scale, 22 * scale);
  context.fill();
  context.fillStyle = shirtColor;
  roundedRect(context, centerX - 32 * scale, shoulderY - 3 * scale, 64 * scale, 65 * scale, 18 * scale);
  context.fill();
  context.fillStyle = '#ffffff';
  context.globalAlpha = 0.45;
  context.beginPath();
  context.ellipse(centerX, shoulderY + 20 * scale, 5 * scale, 20 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  context.fillStyle = outlineColor;
  context.beginPath();
  context.moveTo(centerX - 34 * scale, faceY - 13 * scale);
  context.lineTo(centerX - 29 * scale, faceY - 45 * scale);
  context.lineTo(centerX - 5 * scale, faceY - 29 * scale);
  context.closePath();
  context.moveTo(centerX + 34 * scale, faceY - 13 * scale);
  context.lineTo(centerX + 29 * scale, faceY - 45 * scale);
  context.lineTo(centerX + 5 * scale, faceY - 29 * scale);
  context.closePath();
  context.fill();
  context.fillStyle = furColor;
  context.beginPath();
  context.moveTo(centerX - 30 * scale, faceY - 16 * scale);
  context.lineTo(centerX - 27 * scale, faceY - 38 * scale);
  context.lineTo(centerX - 9 * scale, faceY - 27 * scale);
  context.closePath();
  context.moveTo(centerX + 30 * scale, faceY - 16 * scale);
  context.lineTo(centerX + 27 * scale, faceY - 38 * scale);
  context.lineTo(centerX + 9 * scale, faceY - 27 * scale);
  context.closePath();
  context.fill();
  context.fillStyle = earColor;
  context.beginPath();
  context.moveTo(centerX - 26 * scale, faceY - 19 * scale);
  context.lineTo(centerX - 25 * scale, faceY - 33 * scale);
  context.lineTo(centerX - 14 * scale, faceY - 26 * scale);
  context.closePath();
  context.moveTo(centerX + 26 * scale, faceY - 19 * scale);
  context.lineTo(centerX + 25 * scale, faceY - 33 * scale);
  context.lineTo(centerX + 14 * scale, faceY - 26 * scale);
  context.closePath();
  context.fill();

  context.fillStyle = outlineColor;
  context.beginPath();
  context.ellipse(centerX, faceY, 38 * scale, 34 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = furColor;
  context.beginPath();
  context.ellipse(centerX, faceY, 34 * scale, 30 * scale, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = outlineColor;
  context.beginPath();
  context.ellipse(centerX - 12 * scale, faceY - 3 * scale, 3 * scale, 5 * scale, 0, 0, Math.PI * 2);
  context.ellipse(centerX + 12 * scale, faceY - 3 * scale, 3 * scale, 5 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.arc(centerX - 13 * scale, faceY - 5 * scale, 1.2 * scale, 0, Math.PI * 2);
  context.arc(centerX + 11 * scale, faceY - 5 * scale, 1.2 * scale, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#f1a0a0';
  context.beginPath();
  context.ellipse(centerX - 21 * scale, faceY + 8 * scale, 6 * scale, 3 * scale, 0, 0, Math.PI * 2);
  context.ellipse(centerX + 21 * scale, faceY + 8 * scale, 6 * scale, 3 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = outlineColor;
  context.beginPath();
  context.moveTo(centerX - 4 * scale, faceY + 7 * scale);
  context.lineTo(centerX + 4 * scale, faceY + 7 * scale);
  context.lineTo(centerX, faceY + 11 * scale);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(centerX, faceY + 11 * scale);
  context.quadraticCurveTo(centerX - 6 * scale, faceY + 17 * scale, centerX - 8 * scale, faceY + 13 * scale);
  context.moveTo(centerX, faceY + 11 * scale);
  context.quadraticCurveTo(centerX + 6 * scale, faceY + 17 * scale, centerX + 8 * scale, faceY + 13 * scale);
  context.strokeStyle = outlineColor;
  context.lineWidth = 1.8 * scale;
  context.stroke();

  const leftArm = drawArm(context, leftShoulder, viewerLeftPosition, armLength, shirtColor, furColor, skin.flagColors, scale);
  const rightArm = drawArm(context, rightShoulder, viewerRightPosition, armLength, shirtColor, furColor, skin.flagColors, scale);
  drawArmSignal(context, leftArm, scale);
  drawArmSignal(context, rightArm, scale);
}

function drawCharacter(context, canvasWidth, canvasHeight, skin) {
  if (skin?.species === 'cat') {
    drawCatCharacter(context, canvasWidth, canvasHeight, skin);
    return;
  }

  const scale = Math.min(canvasWidth / 300, canvasHeight / 290) * (skin?.adult ? 1.06 : 1);
  const centerX = canvasWidth / 2;
  const headY = canvasHeight * 0.22;
  const shoulderY = canvasHeight * 0.41;
  const waistY = canvasHeight * 0.61;
  const palette = skin?.palette ?? {};
  const clothing = skin?.clothing ?? {};
  const skinColor = palette.skin ?? '#f2c9a5';
  const shirtColor = palette.shirt ?? '#2d5b9a';
  const armLength = Math.min(canvasWidth * 0.32, 90 * scale);
  const leftShoulder = { x: centerX - 21 * scale, y: shoulderY };
  const rightShoulder = { x: centerX + 21 * scale, y: shoulderY };
  const { viewerLeftPosition, viewerRightPosition } = mapSemaphorePositionsToViewerSides(skin);

  context.fillStyle = '#100e20';
  roundedRect(context, centerX - 31 * scale, shoulderY - 5 * scale, 62 * scale, 83 * scale, 12 * scale);
  context.fill();
  context.fillStyle = shirtColor;
  roundedRect(context, centerX - 27 * scale, shoulderY - 1 * scale, 54 * scale, 75 * scale, 9 * scale);
  context.fill();
  context.fillStyle = '#ffffff';
  context.globalAlpha = 0.14;
  context.fillRect(centerX - 20 * scale, shoulderY + 7 * scale, 5 * scale, 55 * scale);
  context.globalAlpha = 1;

  const headWidth = 38 * scale;
  const headHeight = 42 * scale;
  const faceCenterY = headY + headHeight / 2;
  context.fillStyle = '#100e20';
  context.beginPath();
  context.ellipse(centerX, faceCenterY, headWidth / 2 + 3 * scale, headHeight / 2 + 3 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = skinColor;
  context.beginPath();
  context.ellipse(centerX, faceCenterY, headWidth / 2, headHeight / 2, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = palette.hair ?? '#26354d';
  context.beginPath();
  context.moveTo(centerX - 22 * scale, headY + 10 * scale);
  context.lineTo(centerX - 22 * scale, headY - 5 * scale);
  context.lineTo(centerX - 12 * scale, headY - 12 * scale);
  context.lineTo(centerX - 5 * scale, headY - 6 * scale);
  context.lineTo(centerX + 2 * scale, headY - 13 * scale);
  context.lineTo(centerX + 9 * scale, headY - 7 * scale);
  context.lineTo(centerX + 18 * scale, headY - 10 * scale);
  context.lineTo(centerX + 22 * scale, headY + 3 * scale);
  context.lineTo(centerX + 17 * scale, headY + 8 * scale);
  context.closePath();
  context.fill();
  context.fillStyle = '#ffffff';
  context.globalAlpha = 0.35;
  context.fillRect(centerX - 11 * scale, headY - 7 * scale, 7 * scale, 3 * scale);
  context.globalAlpha = 1;
  drawHeadwear(context, clothing.headwear, centerX, headY, palette, scale);

  context.fillStyle = '#100e20';
  context.fillRect(centerX - 9 * scale, headY + 14 * scale, 4 * scale, 4 * scale);
  context.fillRect(centerX + 5 * scale, headY + 14 * scale, 4 * scale, 4 * scale);
  context.fillRect(centerX - 4 * scale, headY + 27 * scale, 8 * scale, 2 * scale);

  if (skin?.species === 'sparrow') {
    context.fillStyle = '#d97925';
    context.beginPath();
    context.moveTo(centerX - 4 * scale, headY + 7 * scale);
    context.lineTo(centerX + 4 * scale, headY + 7 * scale);
    context.lineTo(centerX, headY + 14 * scale);
    context.closePath();
    context.fill();
  }

  const leftArm = drawArm(context, leftShoulder, viewerLeftPosition, armLength, shirtColor, skinColor, skin.flagColors, scale);
  const rightArm = drawArm(context, rightShoulder, viewerRightPosition, armLength, shirtColor, skinColor, skin.flagColors, scale);
  drawArmSignal(context, leftArm, scale);
  drawArmSignal(context, rightArm, scale);

  if (clothing.suspenders) {
    context.strokeStyle = palette.suspenders ?? '#1f3a68';
    context.lineWidth = 6 * scale;
    context.beginPath();
    if (clothing.suspenders === 'crossed') {
      context.moveTo(centerX - 19 * scale, shoulderY + 4 * scale);
      context.lineTo(centerX + 9 * scale, waistY - 2 * scale);
      context.moveTo(centerX + 19 * scale, shoulderY + 4 * scale);
      context.lineTo(centerX - 9 * scale, waistY - 2 * scale);
    } else {
      context.moveTo(centerX - 19 * scale, shoulderY + 4 * scale);
      context.lineTo(centerX - 9 * scale, waistY - 2 * scale);
      context.moveTo(centerX + 19 * scale, shoulderY + 4 * scale);
      context.lineTo(centerX + 9 * scale, waistY - 2 * scale);
    }
    context.stroke();
  }

  const sleeveLength = clothing.sleeves === 'long' ? 39 * scale : 24 * scale;
  drawSleeve(context, leftShoulder, viewerLeftPosition, sleeveLength, shirtColor, clothing.sleeves === 'short-puffed', scale);
  drawSleeve(context, rightShoulder, viewerRightPosition, sleeveLength, shirtColor, clothing.sleeves === 'short-puffed', scale);
  drawCollar(context, clothing.collar, centerX, shoulderY, scale);

  if (clothing.epaulettes) {
    context.strokeStyle = palette.epaulettes ?? '#1f3a68';
    context.lineWidth = 4 * scale;
    context.beginPath();
    context.moveTo(centerX - 24 * scale, shoulderY + 2 * scale);
    context.lineTo(centerX - 7 * scale, shoulderY + 8 * scale);
    context.moveTo(centerX + 24 * scale, shoulderY + 2 * scale);
    context.lineTo(centerX + 7 * scale, shoulderY + 8 * scale);
    context.stroke();
  }

  if (skin?.badge?.optional && skin.badge.enabledByDefault) {
    drawBadge(context, centerX, shoulderY, scale);
  } else if (clothing.rolePatch) {
    context.beginPath();
    context.arc(centerX + 17 * scale, shoulderY + 20 * scale, 5 * scale, 0, Math.PI * 2);
    context.fillStyle = '#f4f6fb';
    context.fill();
  }

  drawBottom(context, clothing, palette, centerX, waistY + 45 * scale, scale);
  drawFootwear(context, clothing, palette, skinColor, centerX, canvasHeight, scale);
}

export function drawCharacterFrame(canvas, skin, fromPose, toPose, progress, reducedMotion = false) {
  const output = canvas.getContext('2d');
  if (!output) return;

  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  const pixelRatio = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  output.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  output.clearRect(0, 0, width, height);

  const amount = reducedMotion ? 1 : transitionProgress(progress);
  const pose = {
    leftPosition: interpolatePosition(fromPose.leftPosition, toPose.leftPosition, amount, 'LH'),
    rightPosition: interpolatePosition(fromPose.rightPosition, toPose.rightPosition, amount, 'RH'),
  };

  drawCharacter(output, width, height, { ...skin, ...pose });
}