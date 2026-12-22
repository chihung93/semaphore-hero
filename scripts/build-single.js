import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { createSkylineBridgeScript, embedSkylineCourier } from './opengame-embed.js';
import { gameBackgrounds } from '../src/core/backgrounds.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const template = await readFile(resolve(projectRoot, 'index.html'), 'utf8');
const sourceStyles = await readFile(resolve(projectRoot, 'src/styles.css'), 'utf8');
const fontAssetPaths = [
  'assets/fonts/noto-sans/NotoSans-Variable.ttf',
  'assets/fonts/nunito/Nunito-Variable.ttf',
  'assets/fonts/vt323/VT323-Regular.ttf',
  'assets/fonts/patrick-hand/PatrickHand-Regular.ttf',
  'assets/fonts/baloo-2/Baloo2-Variable.ttf',
  'assets/fonts/be-vietnam-pro/BeVietnamPro-Regular.ttf',
  'assets/fonts/be-vietnam-pro/BeVietnamPro-Bold.ttf',
];
const fontAssets = Object.fromEntries(await Promise.all(fontAssetPaths.map(async (assetPath) => [
  assetPath.slice('assets/fonts/'.length),
  (await readFile(resolve(projectRoot, assetPath))).toString('base64'),
])));
const backgroundAssetPaths = [...new Set(gameBackgrounds.flatMap(({ imagePaths = [], thumbnailPaths = [] }) => [
  ...imagePaths,
  ...thumbnailPaths,
]))];
for (const assetPath of backgroundAssetPaths) {
  const outputPath = resolve(projectRoot, 'dist', assetPath);
  await mkdir(dirname(outputPath), { recursive: true });
  await copyFile(resolve(projectRoot, assetPath), outputPath);
}

function inlineFontUrls(css) {
  return css.replace(/url\(["']?\.\.\/assets\/fonts\/([^"')]+)["']?\)/g, (match, fontPath) => {
    const font = fontAssets[fontPath];
    if (!font) throw new Error(`Missing bundled font asset: ${fontPath}`);
    return `url("data:font/ttf;base64,${font}")`;
  });
}

const styles = inlineFontUrls(sourceStyles);
const fontFaceStyles = sourceStyles.match(/@font-face\s*\{[^}]*\}/g) ?? [];
const fontVariableStyles = [...sourceStyles.matchAll(/(:root(?:\[data-font-id="[^"]+"\])?)\s*\{([^}]*)\}/g)]
  .flatMap(([, selector, declarations]) => {
    const family = declarations.match(/--game-font-family:\s*([^;]+);/);
    return family ? [`${selector} { --game-font-family: ${family[1]}; }`] : [];
  });
const skylineFontStyles = inlineFontUrls([
  ...fontFaceStyles,
  ...fontVariableStyles,
  'body { font-family: var(--game-font-family) !important; }',
].join('\n'));
const cityAsset = (await readFile(resolve(projectRoot, 'assets/opengame/skyline-courier/city.webp'))).toString('base64');
const openGameNotice = await readFile(resolve(projectRoot, 'assets/opengame/skyline-courier/NOTICE.md'), 'utf8');
const openGameLicense = await readFile(resolve(projectRoot, 'assets/opengame/skyline-courier/LICENSE-OpenGame.txt'), 'utf8');
const skylineTemplate = await readFile(resolve(projectRoot, 'assets/opengame/skyline-courier/template-source.html'), 'utf8');
const skylineSdk = await readFile(resolve(projectRoot, 'assets/opengame/skyline-courier/sdk.js'), 'utf8');
const skylineAssets = Object.fromEntries(await Promise.all(['city.webp', 'courier.webp'].map(async (name) => [
  name,
  `data:image/webp;base64,${(await readFile(resolve(projectRoot, `assets/opengame/skyline-courier/assets/${name}`))).toString('base64')}`,
])));
const skylineGame = embedSkylineCourier({
  template: skylineTemplate,
  sdk: skylineSdk,
  assets: skylineAssets,
  bridge: createSkylineBridgeScript(skylineFontStyles),
});

async function findSkinFiles(directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory()
      ? findSkinFiles(path)
      : entry.name === 'skin.json' ? [path] : [];
  }));

  return nested.flat();
}

const skinFiles = await findSkinFiles(resolve(projectRoot, 'skins'));
const skinGroups = await Promise.all(skinFiles.map(async (path) => JSON.parse(await readFile(path, 'utf8'))));
const skins = skinGroups.flatMap((group) => Array.isArray(group) ? group : [group]);
skins.sort((left, right) => left.id.localeCompare(right.id));
const skinScript = `<script>window.__SEMAPHORE_HERO_SKINS__=${JSON.stringify(skins).replace(/</g, '\\u003c')}</script>`;
const cityScript = `<script>window.__SEMAPHORE_CITY_ART__=${JSON.stringify(cityAsset)}</script>`;
const skylineScript = `<script>window.__SEMAPHORE_SKYLINE_GAME__=${JSON.stringify(skylineGame).replace(/</g, '\\u003c')}</script>`;
const licenseScript = `<script type="application/json" id="third-party-licenses">${JSON.stringify({ notice: openGameNotice, license: openGameLicense }).replace(/</g, '\\u003c')}</script>`;
const result = await esbuild.build({
  entryPoints: [resolve(projectRoot, 'src/main.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  write: false,
  outfile: 'semaphore-hero.js',
});

const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = template
  .replace(/<link\b[^>]*data-bundle-styles[^>]*>/i, () => `<style>${styles}</style>`)
  .replace('<!-- BUNDLE-SKINS -->', () => skinScript)
  .replace('<!-- BUNDLE-CITY -->', () => cityScript)
  .replace('<!-- BUNDLE-SKYLINE -->', () => skylineScript)
  .replace('<!-- BUNDLE-LICENSES -->', () => licenseScript)
  .replace(/<script\b[^>]*data-bundle-entry[^>]*><\/script>/i, () => `<script>${script}</script>`);

const remainingPlaceholders = [
  'data-bundle-styles',
  'data-bundle-entry',
  '<!-- BUNDLE-SKINS -->',
  '<!-- BUNDLE-CITY -->',
  '<!-- BUNDLE-SKYLINE -->',
  '<!-- BUNDLE-LICENSES -->',
].filter((placeholder) => html.includes(placeholder));

if (html === template || remainingPlaceholders.length) {
  throw new Error(`Could not inline the release HTML (unchanged: ${html === template}; remaining: ${remainingPlaceholders.join(', ') || 'none'})`);
}

const outputPath = resolve(projectRoot, 'dist/semaphore-hero.html');
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, html);
console.log(`Built ${outputPath}`);