// Draws the app icon, a widescreen TV with a play arrow, as SVGs in public/icons/:
//   icon.svg      rounded square, the app icon
//   maskable.svg  full square, for Android, which crops icons to its own shapes
//   logo.svg      no background, cropped to the TV, for the top bar
//   small.svg     rounded square with a thicker frame, for favicons (16 to 48 px)
// Run: node scripts/make-icon.mjs, then render the PNGs and favicon.ico from these.
// The TV follows Material Symbols "tv_gen" (Apache 2.0).
import { writeFileSync } from 'node:fs';

const BG = '#0f1115'; // same as --bg in src/styles.scss
const FG = '#4f8cff'; // same as --accent

// Outer body of the TV; the screen is cut out of it, `frame` px in from the edge.
const TV = { x: 96, y: 145, w: 320, h: 190, r: 12 };

function roundedRect(x, y, w, h, r) {
  return (
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
    `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
    `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  );
}

function svg({ background, frame, viewBox = '0 0 512 512' }) {
  const { x, y, w, h, r } = TV;
  const body = roundedRect(x, y, w, h, r);
  const screen = roundedRect(x + frame, y + frame, w - 2 * frame, h - 2 * frame, 4);
  const legs = 'M128 333H146L140 367H128ZM366 333H384V367H372Z';
  // Play arrow with soft corners, nudged right so it looks centred in the screen.
  const play = 'M229 198L299 240L229 282Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
  ${background}
  <g fill="${FG}">
    <path fill-rule="evenodd" d="${body}${screen}"/>
    <path d="${legs}"/>
    <path d="${play}" stroke="${FG}" stroke-width="20" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

const rounded = `<rect width="512" height="512" rx="112" fill="${BG}"/>`;
const square = `<rect width="512" height="512" fill="${BG}"/>`;

writeFileSync('public/icons/icon.svg', svg({ background: rounded, frame: 10 }));
writeFileSync('public/icons/maskable.svg', svg({ background: square, frame: 10 }));
// Cropped to the TV and its legs (y 145 to 367), so it can fill the top bar.
writeFileSync(
  'public/icons/logo.svg',
  svg({ background: '', frame: 10, viewBox: '96 145 320 222' }),
);
writeFileSync('public/icons/small.svg', svg({ background: rounded, frame: 22 }));
