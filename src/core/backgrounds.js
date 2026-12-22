export const gameBackgrounds = Object.freeze([
  {
    id: 'current',
    nameKey: 'backgroundCurrent',
    art: 'linear-gradient(145deg, #132532, #283c48)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 60%) 0%, rgb(7 13 19 / 84%) 72%, #0a1119 100%)',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 88%), rgb(19 34 43 / 94%))',
  },
  {
    id: 'pixel-forest',
    nameKey: 'backgroundForest',
    art: 'radial-gradient(ellipse at 14% 50%, #547c4e 0 8%, transparent 8.5%), radial-gradient(ellipse at 85% 48%, #47734c 0 11%, transparent 11.5%), linear-gradient(90deg, transparent 10%, #355943 10% 14%, transparent 14% 26%, #355943 26% 30%, transparent 30% 67%, #355943 67% 71%, transparent 71% 82%, #355943 82% 86%, transparent 86%), linear-gradient(180deg, #9acbd9 0 44%, #769c73 44% 58%, #507653 58% 100%)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 24%), rgb(7 13 19 / 62%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 54%), rgb(19 34 43 / 68%))',
  },
  {
    id: 'sunny-beach',
    nameKey: 'backgroundBeach',
    art: 'radial-gradient(circle at 76% 21%, #ffe79a 0 6%, transparent 6.5%), repeating-linear-gradient(175deg, transparent 0 7%, rgb(223 247 232 / 25%) 7.3% 7.8%, transparent 8.1% 13%), linear-gradient(180deg, #8fd7e8 0 42%, #3b9eb6 42% 70%, #d2bd86 70% 100%)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 24%), rgb(7 13 19 / 58%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 52%), rgb(19 34 43 / 66%))',
  },
  {
    id: 'night-city',
    nameKey: 'backgroundCity',
    art: 'radial-gradient(circle at 70% 18%, #d6deef 0 3%, transparent 3.4%), linear-gradient(90deg, transparent 0 5%, #24394b 5% 13%, transparent 13% 17%, #314858 17% 27%, transparent 27% 32%, #203448 32% 43%, transparent 43% 49%, #314b58 49% 62%, transparent 62% 66%, #243b4d 66% 79%, transparent 79% 83%, #344d5a 83% 95%, transparent 95%), linear-gradient(180deg, #23394d 0 50%, #152633 50% 100%)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 28%), rgb(7 13 19 / 68%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 60%), rgb(19 34 43 / 72%))',
  },
  {
    id: 'space',
    nameKey: 'backgroundSpace',
    art: 'radial-gradient(circle at 15% 23%, #fff0b8 0 1px, transparent 2px), radial-gradient(circle at 79% 40%, #d8f6ff 0 1px, transparent 2px), radial-gradient(circle at 58% 13%, #fff0b8 0 2px, transparent 3px), radial-gradient(ellipse at 70% 28%, rgb(104 91 166 / 60%), transparent 40%), linear-gradient(150deg, #101834, #23304f 65%, #17273a)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 12%), rgb(7 13 19 / 44%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 44%), rgb(19 34 43 / 58%))',
  },
  {
    id: 'castle',
    nameKey: 'backgroundCastle',
    art: 'linear-gradient(90deg, transparent 0 12%, #59677a 12% 24%, transparent 24% 31%, #778195 31% 68%, transparent 68% 76%, #566679 76% 89%, transparent 89%), linear-gradient(180deg, #a4c7d7 0 45%, #667c8b 45% 100%), linear-gradient(90deg, transparent 35% 42%, #28394c 42% 46%, transparent 46% 54%, #28394c 54% 58%, transparent 58%)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 24%), rgb(7 13 19 / 66%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 56%), rgb(19 34 43 / 70%))',
  },
  {
    id: 'candy-land',
    nameKey: 'backgroundCandy',
    art: 'radial-gradient(circle at 17% 25%, #f7a8a8 0 7%, transparent 7.5%), radial-gradient(circle at 83% 30%, #fff0b2 0 8%, transparent 8.5%), linear-gradient(165deg, transparent 0 62%, #b8d7a2 62% 100%), linear-gradient(180deg, #a9d8e6 0 64%, #efc3b4 64% 100%)',
    shade: 'linear-gradient(180deg, rgb(5 10 16 / 18%), rgb(7 13 19 / 58%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 48%), rgb(19 34 43 / 62%))',
  },
  ...[4, 4, 4, 4, 5, 6, 4, 6].map((layerCount, index) => {
    const number = index + 1;
    const id = `cloud-sky-${number}`;
    const imagePaths = Array.from({ length: layerCount }, (_, layerIndex) => (
      `assets/background/free-sky-with-clouds-background-pixel-art-set/Clouds/Clouds ${number}/${layerIndex + 1}.png`
    ));

    return {
      id,
      nameKey: `backgroundCloudSky${number}`,
      imagePaths,
      thumbnailPaths: imagePaths.map((_, layerIndex) => (
        `assets/background/thumbnails/${id}-layer-${layerIndex + 1}.png`
      )),
      pixelArt: true,
      art: 'linear-gradient(145deg, #132532, #283c48)',
      shade: 'linear-gradient(180deg, rgb(5 10 16 / 30%), rgb(7 13 19 / 58%))',
      stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 70%), rgb(19 34 43 / 82%))',
    };
  }),
  ...Array.from({ length: 5 }, (_, setIndex) => Array.from({ length: 4 }, (_, sceneIndex) => {
    const set = setIndex + 1;
    const scene = sceneIndex + 1;
    const id = `new-sky-set-${set}-scene-${scene}`;

    return {
      id,
      nameKey: `backgroundNewSkySet${set}Scene${scene}`,
      imagePaths: [`assets/background/New free backgrounds part${set}/background ${scene}/orig_big.png`],
      thumbnailPaths: [`assets/background/thumbnails/${id}.png`],
      pixelArt: true,
      art: 'linear-gradient(145deg, #132532, #283c48)',
      shade: 'linear-gradient(180deg, rgb(5 10 16 / 30%), rgb(7 13 19 / 58%))',
      stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 70%), rgb(19 34 43 / 82%))',
    };
  })).flat(),
  {
    id: 'graveyard-night',
    nameKey: 'backgroundGraveyardNight',
    imagePaths: [
      'assets/background/Final/Background_0.png',
      'assets/background/Final/Background_1.png',
      'assets/background/Final/Grass_background_1.png',
      'assets/background/Final/Grass_background_2.png',
    ],
    thumbnailPaths: [
      'assets/background/thumbnails/graveyard-night-layer-1.png',
      'assets/background/thumbnails/graveyard-night-layer-2.png',
      'assets/background/thumbnails/graveyard-night-layer-3.png',
      'assets/background/thumbnails/graveyard-night-layer-4.png',
    ],
    pixelArt: true,
    art: 'linear-gradient(145deg, #132532, #283c48)',
    shade: 'linear-gradient(180deg, rgb(5 8 15 / 22%), rgb(7 13 19 / 38%))',
    stageShade: 'linear-gradient(150deg, rgb(9 17 24 / 70%), rgb(19 34 43 / 82%))',
  },
]);

export const defaultBackgroundId = 'current';
export const backgroundIds = gameBackgrounds.map(({ id }) => id);