import { creaturePainters } from './creatures.js';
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

function contrastingArmOutline(color) {
  const channels = color.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu)?.slice(1)
    .map((channel) => Number.parseInt(channel, 16));
  if (!channels) return '#ffffff';
  const luminance = (channels[0] * 0.2126) + (channels[1] * 0.7152) + (channels[2] * 0.0722);
  return luminance > 145 ? '#17243a' : '#ffffff';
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

function drawArm(context, shoulder, pose, length, color, skinColor, flagColors, scale, customized) {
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
  if (customized) {
    context.beginPath();
    context.moveTo(shoulder.x, shoulder.y);
    context.lineTo(end.x, end.y);
    context.strokeStyle = contrastingArmOutline(color);
    context.lineWidth = 17 * scale;
    context.lineCap = 'round';
    context.stroke();
  }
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
}

function drawArms(context, canvasWidth, canvasHeight, skin) {
  const scale = Math.min(canvasWidth / 300, canvasHeight / 290);
  const centerX = canvasWidth / 2;
  const shoulderY = canvasHeight * 0.49;
  const furColor = skin.palette?.skin ?? '#ffe2b8';
  const shirtColor = skin.palette?.shirt ?? '#a9d8f2';
  const armLength = Math.min(canvasWidth * 0.26, 76 * scale);
  const leftShoulder = { x: centerX - 20 * scale, y: shoulderY };
  const rightShoulder = { x: centerX + 20 * scale, y: shoulderY };
  const { viewerLeftPosition, viewerRightPosition } = mapSemaphorePositionsToViewerSides(skin);
  const colors = skin.armColors ?? {};
  const viewerLeftArmColor = colors.right ?? shirtColor;
  const viewerRightArmColor = colors.left ?? shirtColor;
  const leftArm = drawArm(context, leftShoulder, viewerLeftPosition, armLength,
    viewerLeftArmColor, furColor, skin.flagColors, scale, colors.right !== null && colors.right !== undefined);
  const rightArm = drawArm(context, rightShoulder, viewerRightPosition, armLength,
    viewerRightArmColor, furColor, skin.flagColors, scale, colors.left !== null && colors.left !== undefined);
  drawArmSignal(context, leftArm, scale);
  drawArmSignal(context, rightArm, scale);
}

function drawCreature(context, canvasWidth, canvasHeight, skin, paint) {
  const scale = Math.min(canvasWidth / 300, canvasHeight / 290);

  context.save();
  context.translate(canvasWidth / 2, canvasHeight * 0.49);
  context.scale(scale, scale);
  paint(context, skin.palette);
  context.restore();
}

function drawCharacter(context, canvasWidth, canvasHeight, skin) {
  const paint = creaturePainters[skin.species];
  if (paint) drawCreature(context, canvasWidth, canvasHeight, skin, paint);
  else drawCatCharacter(context, canvasWidth, canvasHeight, skin);
  drawArms(context, canvasWidth, canvasHeight, skin);
}

export function drawCharacterFrame(canvas, skin, fromPose, toPose, progress, reducedMotion = false, armColors = {}) {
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

  drawCharacter(output, width, height, { ...skin, ...pose, ...armColors });
}