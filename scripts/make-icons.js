// 產生 App 圖示：node scripts/make-icons.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const out = path.join(__dirname, '..', 'icons');
const DARK = [20, 21, 23], YEL = [255, 214, 10], WHITE = [242, 243, 243];

// 單位座標 0～1；兩個向上的階級箭頭，斜線左側塗滿黃色
const chev = (x, y, top, h, t) => { const d = Math.abs(x - .5); if (d > .23) return false; const e = top + d * h; return y >= e && y <= e + t; };
function color(x, y) {
  const painted = x < .60 - (y - .5) * .28;
  const mark = chev(x, y, .27, .75, .125) || chev(x, y, .475, .75, .125);
  if (mark) return painted ? DARK : WHITE;
  return painted ? YEL : DARK;
}
function png(n) {
  const S = 4, raw = Buffer.alloc((n * 3 + 1) * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = [0, 0, 0];
    for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const c = color((i + (u + .5) / S) / n, (j + (v + .5) / S) / n); a[0] += c[0]; a[1] += c[1]; a[2] += c[2]; }
    for (let k = 0; k < 3; k++) raw[j * (n * 3 + 1) + 1 + i * 3 + k] = Math.round(a[k] / S / S);
  }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), L = Buffer.alloc(4), C = Buffer.alloc(4); L.writeUInt32BE(d.length); C.writeUInt32BE(zlib.crc32(b) >>> 0); return Buffer.concat([L, b, C]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(n, 0); h.writeUInt32BE(n, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
fs.mkdirSync(out, { recursive: true });
for (const n of [180, 192, 512]) fs.writeFileSync(path.join(out, `icon-${n}.png`), png(n));
