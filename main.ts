import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
let name = '';
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith('.in')) { name = names[i]; break; }
}
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

// k[b]: 0-9 for digits, 10-35 for letters (either case), 255 otherwise.
// up[b]: upper-cased byte. nxt[rem * 36 + k]: remainder after appending
// a character with value k (digits shift by 10, letters by 100).
const k = new Uint8Array(256).fill(255);
const up = new Uint8Array(256);
for (let b = 0; b < 256; b++) up[b] = b;
for (let d = 0; d < 10; d++) k[48 + d] = d;
for (let l = 0; l < 26; l++) {
  k[65 + l] = 10 + l;
  k[97 + l] = 10 + l;
  up[97 + l] = 65 + l;
}
const nxt = new Uint8Array(97 * 36);
for (let rem = 0; rem < 97; rem++) {
  for (let v = 0; v < 10; v++) nxt[rem * 36 + v] = (rem * 10 + v) % 97;
  for (let v = 10; v < 36; v++) nxt[rem * 36 + v] = (rem * 100 + v) % 97;
}

let out = Buffer.allocUnsafe(n + 1024);
let p = 0;

let i = 0;
while (i < n) {
  let len = 0;
  let rem = 0; // mod 97 of the part after the first four characters
  let c0 = 0;
  let c1 = 0;
  let c2 = 0;
  let c3 = 0;
  let decided = 0; // 1 = XX INVALID, 2 = CC INVALID

  while (i < n) {
    const b = buf[i++];
    if (b === 10) break;
    if (b === 32) continue;
    const pos = len++;
    if (pos < 4) {
      const kv = k[b];
      if (pos < 2) {
        if (kv < 10 || kv > 35) { decided = 1; break; }
        if (pos === 0) c0 = up[b]; else c1 = up[b];
      } else {
        if (kv > 9) { decided = 2; break; }
        if (pos === 2) c2 = b; else c3 = b;
      }
    } else if (pos > 33) {
      decided = 2;
      break;
    } else {
      const kv = k[b];
      if (kv === 255) { decided = 2; break; }
      rem = nxt[rem * 36 + kv];
    }
  }

  if (decided !== 0) {
    // Outcome fixed; skip the rest of the line.
    const j = buf.indexOf(10, i);
    i = j < 0 ? n : j + 1;
  }

  if (p + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 1024);
    out.copy(bigger, 0, 0, p);
    out = bigger;
  }
  if (decided === 1 || c0 === 0 || c1 === 0) {
    out[p++] = 88; out[p++] = 88; out[p++] = 32; // "XX "
    out[p++] = 73; out[p++] = 78; out[p++] = 86; out[p++] = 65;
    out[p++] = 76; out[p++] = 73; out[p++] = 68; out[p++] = 10;
  } else {
    // Fold in the first four characters, rotated to the end. Their
    // expansion is 6 digits, and 10^6 mod 97 = 27.
    const valid = decided === 0 && len >= 15 &&
      (rem * 27 + ((c0 - 55) * 100 + (c1 - 55)) * 100 +
        (c2 - 48) * 10 + (c3 - 48)) % 97 === 1;
    out[p++] = c0; out[p++] = c1; out[p++] = 32;
    if (valid) {
      out[p++] = 86; out[p++] = 65; out[p++] = 76; out[p++] = 73;
      out[p++] = 68; out[p++] = 10;
    } else {
      out[p++] = 73; out[p++] = 78; out[p++] = 86; out[p++] = 65;
      out[p++] = 76; out[p++] = 73; out[p++] = 68; out[p++] = 10;
    }
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, p));
