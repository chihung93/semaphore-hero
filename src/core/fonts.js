export const gameFonts = Object.freeze([
  {
    id: 'noto-sans', name: 'Noto Sans', author: 'The Noto Project Authors', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/Noto+Sans',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/notosans/OFL.txt',
  },
  {
    id: 'nunito', name: 'Nunito', author: 'The Nunito Project Authors', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/Nunito',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/nunito/OFL.txt',
  },
  {
    id: 'vt323', name: 'VT323', author: 'The VT323 Project Authors', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/VT323',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/vt323/OFL.txt',
  },
  {
    id: 'patrick-hand', name: 'Patrick Hand', author: 'Patrick Wagesreiter', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/Patrick+Hand',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/patrickhand/OFL.txt',
  },
  {
    id: 'baloo-2', name: 'Baloo 2', author: 'The Baloo 2 Project Authors', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/Baloo+2',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/baloo2/OFL.txt',
  },
  {
    id: 'be-vietnam-pro', name: 'Be Vietnam Pro', author: 'The Be Vietnam Pro Project Authors', license: 'SIL OFL 1.1',
    sourceUrl: 'https://fonts.google.com/specimen/Be+Vietnam+Pro',
    licenseUrl: 'https://github.com/google/fonts/blob/main/ofl/bevietnampro/OFL.txt',
  },
]);

export const defaultFontId = gameFonts[0].id;
export const fontIds = gameFonts.map(({ id }) => id);
export const vietnameseFontSample = 'Tiếng Việt: Ắ Ằ Ẵ Ộ Ữ Đ đ ỷ ợ ngã rẽ';