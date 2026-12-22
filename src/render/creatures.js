// Bodies for every non-cat character. Coordinates are local units with the
// origin midway between the shoulders; arms, hands and flags are never drawn
// here because the renderer adds them on top at the exact Semaphore angles.
const ink = '#493b48';
const headY = -43.5;

function oval(context, x, y, radiusX, radiusY, color, outline = 0, rotation = 0) {
  if (outline) oval(context, x, y, radiusX + outline, radiusY + outline, ink, 0, rotation);
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  context.fill();
}

function box(context, x, y, width, height, radius, color, outline = 0) {
  if (outline) {
    box(context, x - outline, y - outline, width + outline * 2, height + outline * 2, radius + outline, ink);
  }
  const right = x + width;
  const bottom = y + height;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(right - radius, y);
  context.quadraticCurveTo(right, y, right, y + radius);
  context.lineTo(right, bottom - radius);
  context.quadraticCurveTo(right, bottom, right - radius, bottom);
  context.lineTo(x + radius, bottom);
  context.quadraticCurveTo(x, bottom, x, bottom - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
  context.fill();
}

function polygon(context, points, color, outline = 0) {
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
  if (outline) {
    context.strokeStyle = ink;
    context.lineWidth = outline * 2;
    context.lineJoin = 'round';
    context.stroke();
  }
  context.fillStyle = color;
  context.fill();
}

function curve(context, [startX, startY], [controlX, controlY], [endX, endY], color, width) {
  context.beginPath();
  context.moveTo(startX, startY);
  context.quadraticCurveTo(controlX, controlY, endX, endY);
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.stroke();
}

function bothSides(draw) {
  draw(-1);
  draw(1);
}

function eyes(context, y = headY - 3, spread = 12, color = ink) {
  bothSides((side) => {
    oval(context, side * spread, y, 3.4, 5, color);
    oval(context, side * spread - 1, y - 2, 1.3, 1.3, '#ffffff');
  });
}

function cheeks(context, y = headY + 8, spread = 22, color = '#f1a0a0') {
  bothSides((side) => oval(context, side * spread, y, 5.5, 3, color));
}

function smile(context, y, width = 7, color = ink) {
  curve(context, [-width, y], [0, y + width], [width, y], color, 2);
}

function catSmile(context, y) {
  bothSides((side) => curve(context, [0, y], [side * 5, y + 6], [side * 8, y + 2], ink, 1.8));
}

function legs(context, legColor, footColor) {
  bothSides((side) => {
    box(context, side * 15 - 11, 60, 22, 40, 8, legColor, 3);
    oval(context, side * 16, 103, 14, 6, footColor, 3);
  });
}

function torso(context, shirtColor) {
  box(context, -32, -3, 64, 66, 18, shirtColor, 4.5);
}

function belly(context, color) {
  oval(context, 0, 34, 19, 24, color);
}

function head(context, color, radiusX = 35, radiusY = 30) {
  oval(context, 0, headY, radiusX, radiusY, color, 4);
}

function scarf(context, color) {
  box(context, 5, 0, 12, 30, 4, color, 2.5);
  box(context, -25, -9, 50, 13, 6, color, 2.5);
}

function drawBear(context, palette) {
  legs(context, palette.pants, palette.skin);
  torso(context, palette.shirt);
  bothSides((side) => {
    oval(context, side * 26, headY - 25, 11, 11, palette.skin, 4);
    oval(context, side * 26, headY - 25, 6, 6, palette.ear);
  });
  scarf(context, palette.accent);
  head(context, palette.skin);
  oval(context, 0, headY + 11, 15, 11, palette.light);
  oval(context, 0, headY + 6, 5, 3.5, ink);
  catSmile(context, headY + 10);
  eyes(context);
  cheeks(context, headY + 7, 25);
}

function drawRabbit(context, palette) {
  oval(context, 37, 56, 9, 9, palette.light, 3.5);
  legs(context, palette.pants, palette.skin);
  torso(context, palette.shirt);
  box(context, -19, 22, 38, 42, 8, palette.pants);
  oval(context, 0, 40, 4, 4, palette.accent);
  bothSides((side) => {
    oval(context, side * 16, headY - 45, 8, 27, palette.skin, 4, side * 0.16);
    oval(context, side * 16, headY - 44, 3.8, 20, palette.ear, 0, side * 0.16);
  });
  head(context, palette.skin);
  eyes(context);
  cheeks(context);
  oval(context, 0, headY + 6, 3.6, 2.6, '#e07a93');
  box(context, -3.5, headY + 13, 7, 7, 1.5, '#ffffff', 1.3);
  catSmile(context, headY + 9);
}

function drawFox(context, palette) {
  curve(context, [22, 58], [66, 72], [58, 22], ink, 27);
  curve(context, [22, 58], [66, 72], [58, 22], palette.skin, 19);
  oval(context, 58, 20, 9, 11, palette.light);
  legs(context, palette.pants, palette.dark);
  torso(context, palette.shirt);
  polygon(context, [[-14, -3], [14, -3], [0, 20]], palette.light);
  bothSides((side) => {
    polygon(context, [[side * 34, headY - 8], [side * 32, headY - 49], [side * 6, headY - 25]], palette.skin, 4);
    polygon(context, [[side * 28, headY - 19], [side * 28, headY - 39], [side * 14, headY - 25]], palette.dark);
  });
  head(context, palette.skin, 36, 29);
  bothSides((side) => oval(context, side * 16, headY + 11, 17, 13, palette.light, 0, side * -0.35));
  oval(context, 0, headY + 17, 13, 9, palette.light);
  oval(context, 0, headY + 9, 4.5, 3.4, ink);
  catSmile(context, headY + 13);
  eyes(context, headY - 4, 13);
}

function drawPanda(context, palette) {
  legs(context, palette.dark, palette.dark);
  torso(context, palette.shirt);
  belly(context, palette.light);
  bothSides((side) => oval(context, side * 27, headY - 25, 11, 11, palette.dark, 4));
  head(context, palette.skin, 36, 31);
  bothSides((side) => {
    oval(context, side * 14, headY - 1, 8.5, 11, palette.dark, 0, side * 0.45);
    oval(context, side * 12.5, headY - 3, 4, 4.8, '#ffffff');
    oval(context, side * 12, headY - 2.5, 2.4, 3.2, ink);
  });
  oval(context, 0, headY + 9, 4.8, 3.3, ink);
  catSmile(context, headY + 12);
  cheeks(context, headY + 14, 24);
}

function drawBird(context, palette) {
  bothSides((side) => {
    curve(context, [side * 13, 64], [side * 13, 80], [side * 13, 98], ink, 9);
    curve(context, [side * 13, 64], [side * 13, 80], [side * 13, 98], palette.accent, 4);
    oval(context, side * 16, 102, 12, 5, palette.accent, 3);
  });
  polygon(context, [[-14, 52], [14, 52], [22, 80], [0, 72], [-22, 80]], palette.dark, 3.5);
  oval(context, 0, 28, 35, 38, palette.shirt, 4.5);
  oval(context, 0, 36, 22, 27, palette.light);
  bothSides((side) => oval(context, side * 7, headY - 34, 4.5, 12, palette.dark, 3, side * 0.5));
  oval(context, 0, headY - 36, 5, 14, palette.dark, 3);
  head(context, palette.skin, 34, 31);
  bothSides((side) => oval(context, side * 13, headY, 12, 14, palette.light));
  eyes(context, headY - 2, 12);
  polygon(context, [[-8, headY + 6], [8, headY + 6], [0, headY + 18]], palette.accent, 2);
  cheeks(context, headY + 12, 22);
}

function drawFrog(context, palette) {
  bothSides((side) => {
    oval(context, side * 28, 74, 15, 20, palette.skin, 4, side * 0.5);
    oval(context, side * 25, 101, 19, 7, palette.skin, 3.5);
  });
  torso(context, palette.shirt);
  belly(context, palette.light);
  bothSides((side) => oval(context, side * 21, headY - 25, 13, 13, palette.skin, 4));
  head(context, palette.skin, 40, 28);
  bothSides((side) => {
    oval(context, side * 21, headY - 25, 13, 13, palette.skin);
    oval(context, side * 21, headY - 26, 9, 9, '#ffffff');
    oval(context, side * 20, headY - 25, 4.8, 6, ink);
    oval(context, side * 20 - 1.5, headY - 28, 1.7, 1.7, '#ffffff');
    oval(context, side * 4, headY - 2, 1.4, 1.4, ink);
  });
  curve(context, [-20, headY + 6], [0, headY + 22], [20, headY + 6], ink, 2.6);
  cheeks(context, headY + 5, 29);
}

function drawRobot(context, palette) {
  bothSides((side) => {
    box(context, side * 15 - 7, 60, 14, 34, 3, palette.dark, 3);
    box(context, side * 17 - 14, 92, 28, 14, 5, palette.pants, 3);
  });
  box(context, -10, -16, 20, 18, 3, palette.dark, 3);
  box(context, -32, -3, 64, 66, 9, palette.shirt, 4.5);
  box(context, -20, 14, 40, 28, 5, palette.screen, 2);
  curve(context, [-14, 28], [-7, 28], [-5, 28], palette.accent, 2.4);
  curve(context, [-5, 28], [-1, 10], [3, 30], palette.accent, 2.4);
  curve(context, [3, 30], [7, 36], [14, 28], palette.accent, 2.4);
  ['#ff6b6b', '#ffd166', '#5fd38d'].forEach((color, index) => oval(context, index * 12 - 12, 52, 3.5, 3.5, color));
  curve(context, [0, headY - 28], [0, headY - 36], [0, headY - 46], ink, 5);
  oval(context, 0, headY - 49, 6, 6, '#ff6b6b', 3);
  bothSides((side) => box(context, side * 39 - 5, headY - 9, 10, 20, 4, palette.dark, 3));
  box(context, -36, headY - 28, 72, 56, 13, palette.skin, 4);
  box(context, -28, headY - 18, 56, 37, 10, palette.screen);
  bothSides((side) => oval(context, side * 12, headY - 4, 5, 7, palette.accent));
  smile(context, headY + 9, 7, palette.accent);
}

function drawPencil(context, palette) {
  legs(context, palette.pants, palette.pants);
  box(context, -31, 54, 62, 18, 8, palette.ear, 4.5);
  polygon(context, [[-32, headY - 22], [0, headY - 75], [32, headY - 22]], palette.light, 4.5);
  polygon(context, [[-10, headY - 58.5], [0, headY - 75], [10, headY - 58.5]], palette.dark);
  box(context, -32, headY - 24, 64, 112, 4, palette.shirt, 4.5);
  box(context, -32, headY - 24, 13, 112, 3, palette.skin);
  box(context, 19, headY - 24, 13, 112, 3, palette.accent);
  box(context, -32, headY - 30, 64, 8, 1, palette.light);
  bothSides((side) => oval(context, side * 21, headY - 23, 11, 7, palette.light));
  oval(context, 0, headY - 23, 11, 7, palette.light);
  box(context, -32, 40, 64, 15, 2, palette.metal, 4.5);
  bothSides((side) => curve(context, [side * 12, 43], [side * 12, 47], [side * 12, 52], ink, 2));
  eyes(context, headY + 2, 11);
  smile(context, headY + 13, 6);
  cheeks(context, headY + 11, 20, '#f28f6b');
}

function star(context, x, y, radius, color, outline = 0) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = index * Math.PI / 5 - Math.PI / 2;
    const distance = index % 2 ? radius * 0.48 : radius;
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
  });
  polygon(context, points, color, outline);
}

function drawSuperhero(context, palette) {
  polygon(context, [[-24, -6], [24, -6], [50, 84], [26, 77], [0, 86], [-26, 77], [-50, 84]], palette.cape, 4);
  legs(context, palette.shirt, palette.pants);
  bothSides((side) => box(context, side * 15 - 11, 82, 22, 18, 5, palette.pants));
  torso(context, palette.shirt);
  box(context, -32, 48, 64, 9, 3, palette.accent);
  oval(context, 0, 52.5, 7, 6, palette.light, 2);
  star(context, 0, 26, 14, palette.accent, 2);
  box(context, -23, -9, 46, 10, 5, palette.cape, 2.5);
  bothSides((side) => oval(context, side * 34, headY + 2, 6, 7, palette.skin, 3.5));
  oval(context, 0, headY - 7, 36, 30, palette.hair, 4);
  head(context, palette.skin, 33, 29);
  polygon(context, [
    [-33, headY - 6], [-28, headY - 23], [-12, headY - 34], [12, headY - 34], [28, headY - 23],
    [33, headY - 6], [20, headY - 16], [6, headY - 13], [-8, headY - 20], [-20, headY - 14],
  ], palette.hair);
  curve(context, [-2, headY - 35], [12, headY - 52], [17, headY - 38], ink, 11);
  curve(context, [-2, headY - 34], [12, headY - 50], [16, headY - 38], palette.hair, 6);
  box(context, -29, headY - 10, 58, 17, 8, palette.pants);
  bothSides((side) => oval(context, side * 13, headY - 2, 7.5, 7, '#ffffff'));
  eyes(context, headY - 1, 12.5);
  cheeks(context, headY + 13, 20);
  smile(context, headY + 14, 7);
}

function drawAstronaut(context, palette) {
  box(context, -42, -4, 84, 58, 12, palette.dark, 4);
  legs(context, palette.shirt, palette.pants);
  bothSides((side) => box(context, side * 15 - 11, 78, 22, 6, 2, palette.accent));
  torso(context, palette.shirt);
  box(context, -19, 16, 38, 26, 6, palette.light, 2);
  box(context, -13, 21, 14, 8, 2, palette.screen);
  oval(context, 10, 25, 4, 4, '#ff6b6b');
  bothSides((side) => box(context, side * 7 - 5, 33, 10, 4, 1.5, palette.accent));
  box(context, -32, 50, 64, 6, 2, palette.accent);
  curve(context, [25, headY - 28], [32, headY - 40], [34, headY - 47], ink, 4);
  oval(context, 34, headY - 49, 5, 5, palette.accent, 2.5);
  bothSides((side) => box(context, side * 42 - 5, headY - 9, 10, 20, 4, palette.accent, 3));
  oval(context, 0, headY - 2, 42, 39, palette.shirt, 4);
  oval(context, 0, headY, 33, 29, palette.screen, 2.5);
  oval(context, 0, headY + 3, 27, 24, palette.face);
  polygon(context, [
    [-26, headY - 3], [-20, headY - 15], [0, headY - 22], [20, headY - 15], [26, headY - 3],
    [12, headY - 11], [2, headY - 8], [-10, headY - 12],
  ], palette.hair);
  eyes(context, headY + 2, 10);
  cheeks(context, headY + 12, 17);
  smile(context, headY + 13, 5);
  curve(context, [-27, headY - 7], [-24, headY - 19], [-13, headY - 24], '#ffffff', 4);
}

function drawKnight(context, palette) {
  legs(context, palette.shirt, palette.dark);
  bothSides((side) => oval(context, side * 15, 78, 9, 7, palette.light, 2.5));
  torso(context, palette.shirt);
  polygon(context, [[-21, -3], [21, -3], [21, 70], [0, 80], [-21, 70]], palette.pants, 2.5);
  star(context, 0, 27, 13, palette.accent);
  box(context, -32, 48, 64, 8, 2, palette.leather, 2);
  box(context, -6, 46, 12, 12, 2, palette.accent, 2);
  curve(context, [0, headY - 34], [4, headY - 62], [30, headY - 48], ink, 19);
  curve(context, [0, headY - 34], [4, headY - 62], [30, headY - 48], palette.plume, 12);
  oval(context, 0, headY - 2, 39, 35, palette.shirt, 4);
  box(context, -28, headY - 13, 56, 38, 13, palette.face, 3);
  box(context, -36, headY - 18, 72, 10, 4, palette.light, 3);
  box(context, -4, headY - 35, 8, 24, 3, palette.accent, 2);
  bothSides((side) => oval(context, side * 31, headY - 13, 2.6, 2.6, palette.dark));
  eyes(context, headY + 3, 12);
  cheeks(context, headY + 13, 20);
  smile(context, headY + 14, 6);
}

// Left half of the sprite, outer edge first; each row is mirrored when drawn.
const pixelRows = [
  '...kkkk', '..khhhh', '.khhhhh', '.khhhhh', '.kyyyyy', '.khssss', '.khssss', '.ksskss',
  '.ksskss', '.krssss', '.kssssk', '..kssss', '...kkkk', '....kss', '..kkttt', '.kttttt',
  '.kttttt', '.ktttty', '.ktttyy', '.ktttty', '.kttttt', '.kttttt', '.kbbbby', '.kppppp',
  '.kppppp', '.kppppk', '..kpppk', '..kpppk', '..kpppk', '.kffffk', '.kffffk', '.kkkkkk',
];

function drawPixelHero(context, palette) {
  const size = 6;
  const top = -86;
  const colors = {
    k: ink, h: palette.hair, y: palette.accent, s: palette.skin, r: '#f1a0a0',
    t: palette.shirt, b: palette.leather, p: palette.pants, f: palette.dark,
  };
  pixelRows.forEach((half, row) => {
    const cells = half + [...half].reverse().join('');
    // Runs of one color are drawn together so scaling cannot open seams.
    for (const { 0: run, index } of cells.matchAll(/([a-z])\1*/gu)) {
      context.fillStyle = colors[run[0]];
      context.fillRect((index - 7) * size, top + row * size, run.length * size, size + 1);
    }
  });
}

export const creaturePainters = {
  bear: drawBear,
  rabbit: drawRabbit,
  fox: drawFox,
  panda: drawPanda,
  bird: drawBird,
  frog: drawFrog,
  robot: drawRobot,
  pencil: drawPencil,
  superhero: drawSuperhero,
  astronaut: drawAstronaut,
  knight: drawKnight,
  pixel: drawPixelHero,
};
