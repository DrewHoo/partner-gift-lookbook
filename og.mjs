// Render og.png (1200×630) from copy.json. Run with any node_modules that has sharp:
//   NODE_PATH=/path/to/node_modules node og.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const copy = JSON.parse(fs.readFileSync(new URL('./copy.json', import.meta.url)));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const words = copy.h1.split(' '); const lines = []; let cur = '';
for (const w of words) { if ((cur + ' ' + w).trim().length > 17) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
lines.push(cur.trim());

const secs = ['winter','dawn','drive','clinic','oven','wool','seeds','michigan','dog','go'].map(k => copy.sections[k].title);
const INK = '#22302b', PAPER = '#f3eee4', MUTED = '#5d665f';
const C = { y:'#e8b04a', t:'#a8502d', l:'#2b4a63', '.':'#cfc6b4' };

// a colorwork chart: an eight-point star, drawn stitch by stitch
const STAR = [
  '......y......',
  '.....yyy.....',
  '.y...yyy...y.',
  '..yy..y..yy..',
  '...yyytyyy...',
  'yyyyytttyyyyy',
  '...yyytyyy...',
  '..yy..y..yy..',
  '.y...yyy...y.',
  '.....yyy.....',
  '......y......',
];
const S = 32, ox = 752, oy = 96;
let stitches = '';
STAR.forEach((row, y) => [...row].forEach((ch, x) => {
  const px = ox + x * S, py = oy + y * S;
  stitches += `<path d="M${px + 5} ${py + 6}l${S / 2 - 5} ${S - 12} ${S / 2 - 5} ${-(S - 12)}" fill="none" stroke="${C[ch]}" stroke-width="${ch === '.' ? 5 : 7}" stroke-linecap="round" stroke-linejoin="round"/>`;
}));
const rowColors = [C.t, C.y, C.l];
let band = '';
for (let i = 0; i < 40; i++) band += `<path d="M${6 + i * 30} 594l9 16 9-16" fill="none" stroke="${rowColors[i % 3]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  ${stitches}
  ${band}
  <text x="60" y="92" font-family="Helvetica, Arial" font-size="22" letter-spacing="3" fill="${MUTED}">A SHOPPING LOOKBOOK</text>
  ${lines.map((l, i) => `<text x="60" y="${196 + i * 82}" font-family="Georgia, serif" font-weight="bold" font-size="68" fill="${INK}">${esc(l)}</text>`).join('')}
  <text x="60" y="${214 + lines.length * 82}" font-family="Helvetica, Arial" font-size="27" fill="${INK}">${esc(copy.og_line)}</text>
  ${secs.map((s, i) => `<text x="${60 + (i % 2) * 330}" y="${418 + Math.floor(i / 2) * 29}" font-family="Menlo, monospace" font-size="19" fill="${MUTED}">${esc(s)}</text>`).join('')}
  <text x="752" y="500" font-family="Helvetica, Arial" font-size="20" fill="${MUTED}">drewhoover.com/partner-gift-lookbook</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('./og.png', import.meta.url).pathname);
console.log('wrote og.png');
