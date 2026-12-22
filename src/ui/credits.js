import { gameFonts } from '../core/fonts.js';

function makeLink(url, label) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  return link;
}

export function createCreditsView(t) {
  const section = document.createElement('section');
  section.className = 'credits-view panel';
  section.hidden = true;

  const heading = document.createElement('h2');
  const artSource = document.createElement('p');
  artSource.className = 'credits-art-source';
  const packUrl = document.createElement('p');
  const artDecision = document.createElement('p');
  const backgroundHeading = document.createElement('h3');
  const backgroundPackSource = document.createElement('p');
  const backgroundCraftpixLicense = document.createElement('p');
  const graveyardSource = document.createElement('p');
  const fontsHeading = document.createElement('h3');
  const fontList = document.createElement('ul');
  fontList.className = 'credits-font-list';
  section.append(
    heading,
    artSource,
    packUrl,
    artDecision,
    backgroundHeading,
    backgroundPackSource,
    backgroundCraftpixLicense,
    graveyardSource,
    fontsHeading,
    fontList,
  );

  function update() {
    heading.textContent = t('creditsTitle');
    artSource.textContent = t('creditsCharacterArtSource');
    packUrl.textContent = t('creditsPackUrl');
    artDecision.textContent = t('creditsArtNotUsed');
    backgroundHeading.textContent = t('creditsBackgroundHeading');
    backgroundPackSource.replaceChildren(
      document.createTextNode(`${t('creditsBackgroundPackSource')} `),
      makeLink('https://free-game-assets.itch.io/free-sky-with-clouds-background-pixel-art-set', t('creditsBackgroundItchSource')),
    );
    backgroundCraftpixLicense.replaceChildren(
      document.createTextNode(`${t('creditsBackgroundCraftpixLicense')} `),
      makeLink('https://craftpix.net/freebies/', t('creditsSourceLabel')),
      document.createTextNode(' · '),
      makeLink('https://www.patreon.com/craftpix', t('creditsBackgroundCraftpixPatreon')),
      document.createTextNode(' · '),
      makeLink('https://craftpix.net/file-licenses/', t('creditsLicenseLabel')),
    );
    graveyardSource.replaceChildren(
      document.createTextNode(`${t('creditsBackgroundFinalSource')} `),
      makeLink('https://www.patreon.com/Anokolisa', t('creditsBackgroundFinalLink')),
    );
    fontsHeading.textContent = t('creditsFontsHeading');
    fontList.replaceChildren(...gameFonts.map((font) => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = font.name;
      item.append(name, document.createTextNode(` — ${font.author} — ${font.license} · `));
      item.append(
        makeLink(font.sourceUrl, t('creditsSourceLabel')),
        document.createTextNode(' · '),
        makeLink(font.licenseUrl, t('creditsLicenseLabel')),
      );
      return item;
    }));
  }

  update();
  return { element: section, update };
}