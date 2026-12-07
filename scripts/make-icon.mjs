// Writes the app icon SVGs in public/icons/ from the Material Symbols "tv_guide" icon
// (Apache 2.0), used as it is:
//   icon.svg      on a rounded square, the app icon
//   maskable.svg  on a full square, for Android, which crops icons to its own shapes
//   logo.svg      the icon on its own, for the top bar
//   small.svg     on a rounded square, drawn larger, for favicons (16 to 48 px)
// Run: node scripts/make-icon.mjs, then render the PNGs and favicon.ico from these.
import { writeFileSync } from 'node:fs';

const BG = '#0f1115'; // same as --bg in src/styles.scss
const FG = '#e3e3e3';

// tv_guide, 48 x 48; the drawing spans 6 to 42.
const TV_GUIDE =
  'M16,32h3V19.5h6.15L30,32h3l6-15.5H35.5l-4,10.45l-4-10.45H9v3h7V32ZM9,42q-1.2,0-2.1-0.9T6,39V9' +
  'Q6,7.8 6.9,6.9T9,6H39q1.2,0 2.1,0.9T42,9V39q0,1.2-0.9,2.1T39,42H9Zm0-3H39V9H9V39ZM9,9V39V9Z';

/** The glyph `size` px wide, centred on a 512 square with the given background. */
function icon(background, size) {
  const scale = size / 36;
  const offset = 256 - 24 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${background}
  <path transform="translate(${offset} ${offset}) scale(${scale})" fill="${FG}" d="${TV_GUIDE}"/>
</svg>
`;
}

const rounded = `<rect width="512" height="512" rx="112" fill="${BG}"/>`;
const square = `<rect width="512" height="512" fill="${BG}"/>`;

// 270 px keeps the corners inside the circle Android always shows (radius 204).
writeFileSync('public/icons/icon.svg', icon(rounded, 270));
writeFileSync('public/icons/maskable.svg', icon(square, 270));
writeFileSync('public/icons/small.svg', icon(rounded, 360));
writeFileSync(
  'public/icons/logo.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="${FG}"><path d="${TV_GUIDE}"/></svg>\n`,
);
