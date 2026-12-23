// Traces the avatar reference sheet into components/art/avatarArt.js.
//
//   node scripts/trace-avatar.mjs path/to/avatar-sheet.png
//
// The sheet is a 3100 × 3420 drawing of the avatar: standing from behind,
// standing three-quarter, and six walking frames from behind. For each figure
// this script:
//   1. sorts every pixel into a part (hair, skin, eyes, hoodie, jacket,
//      trousers, shoes) by its colour and where it sits on the body,
//   2. finds the drawing's thin dark ink lines (seams, pockets, features),
//   3. traces each part's outline, its darker and lighter areas, and its
//      lines into smooth loops, scaled to the avatar's size on the platform.
// Avatar.js then draws them in the scenes' ink-and-wash style.
//
// Uses macOS's `sips` to read the PNG, and nothing outside Node otherwise.

import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

// Where each figure sits on the sheet, in pixels: x, y, width, height.
const FIGURES = {
  back: [747, 136, 611, 1880],
  threeQuarter: [1782, 102, 645, 1921],
  walk1: [93, 2274, 365, 1038],
  walk2: [602, 2274, 365, 1038],
  walk3: [1111, 2274, 365, 1038],
  walk4: [1620, 2274, 365, 1038],
  walk5: [2129, 2274, 365, 1038],
  walk6: [2638, 2274, 365, 1038],
};

// The avatar box: crown to soles is HEIGHT units, soles at BOTTOM, and the
// hoodie hem centred on CENTRE (see Avatar.js).
const HEIGHT = 508;
const BOTTOM = 580;
const CENTRE = 130;

// ---- Reading the sheet ----------------------------------------------------

// Converts the PNG to an uncompressed bitmap and reads its pixels as RGB.
function loadImage(file) {
  const bmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "avatar-")), "sheet.bmp");
  execFileSync("sips", ["-s", "format", "bmp", file, "--out", bmp], { stdio: "ignore" });
  const b = fs.readFileSync(bmp);
  const offset = b.readUInt32LE(10);
  const w = b.readInt32LE(18);
  const rawH = b.readInt32LE(22);
  const h = Math.abs(rawH);
  const stride = Math.ceil((w * 3) / 4) * 4;
  const rgb = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    const row = offset + (rawH < 0 ? y : h - 1 - y) * stride;
    for (let x = 0; x < w; x++) {
      const i = row + x * 3;
      const o = (y * w + x) * 3;
      rgb[o] = b[i + 2];
      rgb[o + 1] = b[i + 1];
      rgb[o + 2] = b[i];
    }
  }
  return { w, h, rgb };
}

// ---- Sorting pixels into parts ----------------------------------------------

const BG = 0, HAIR = 1, SKIN = 2, HOODIE = 3, JACKET = 4, PANTS = 5, SHOE = 6;
const DARK = 7; // very dark: hair, trouser shadow or an ink line, decided later
const UNK = 8; // not decided yet
const EYES = 9;
const HEM = 10; // the hoodie's hem, split off once the parts are sorted
const LABELS = 11;

// Sample colours from the sheet. Each pixel takes the part of the nearest one.
const SAMPLES = [
  [SKIN, 247, 227, 216], [SKIN, 236, 212, 200],
  [HOODIE, 195, 197, 202], [HOODIE, 160, 163, 170], [HOODIE, 130, 133, 142], [HOODIE, 220, 221, 224],
  [JACKET, 52, 69, 110], [JACKET, 32, 45, 77], [JACKET, 25, 34, 60], [JACKET, 22, 30, 52],
  [JACKET, 75, 95, 145], [JACKET, 40, 55, 92],
  [PANTS, 41, 56, 55], [PANTS, 30, 42, 42], [PANTS, 55, 75, 72],
  [SHOE, 57, 44, 36], [SHOE, 90, 70, 55], [SHOE, 40, 30, 25],
  [DARK, 18, 21, 26], [DARK, 8, 8, 10], [DARK, 26, 29, 36], [DARK, 37, 43, 53],
  [HAIR, 70, 82, 105], [HAIR, 50, 60, 80],
];
const PAPER = [239, 233, 221];

function neighbours(i, w, n) {
  const x = i % w;
  return [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w].filter((j) => j >= 0 && j < n);
}

function sortPixels(im, [x0, y0, w, h], hasFace) {
  const n = w * h;
  const colour = (i) => {
    const o = ((y0 + ((i / w) | 0)) * im.w + x0 + (i % w)) * 3;
    return [im.rgb[o], im.rgb[o + 1], im.rgb[o + 2]];
  };
  const lab = new Uint8Array(n).fill(UNK);
  const tone = new Float32Array(n);

  // Paper: everything paper-coloured that connects to the edge of the box.
  const isPaper = (i) => {
    const [r, g, b] = colour(i);
    return Math.abs(r - PAPER[0]) + Math.abs(g - PAPER[1]) + Math.abs(b - PAPER[2]) < 34;
  };
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, x + (h - 1) * w);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (lab[i] !== UNK || !isPaper(i)) continue;
    lab[i] = BG;
    stack.push(...neighbours(i, w, n));
  }

  // Everything else: the nearest sample colour.
  for (let i = 0; i < n; i++) {
    const [r, g, b] = colour(i);
    tone[i] = 0.3 * r + 0.59 * g + 0.11 * b;
    if (lab[i] === BG) continue;
    let best = Infinity;
    for (const [part, sr, sg, sb] of SAMPLES) {
      const d = (r - sr) ** 2 + (g - sg) ** 2 + (b - sb) ** 2;
      if (d < best) {
        best = d;
        lab[i] = part;
      }
    }
  }

  // The hoodie hem: the row with the most hoodie in the middle of the figure.
  let hemY = 0;
  let most = 0;
  for (let y = Math.round(h * 0.3); y < Math.round(h * 0.8); y++) {
    let count = 0;
    for (let x = 0; x < w; x++) if (lab[y * w + x] === HOODIE) count++;
    if (count > most) {
      most = count;
      hemY = y;
    }
  }
  // Seen from behind, the shoulders: the first row that is mostly jacket.
  let shoulderY = 0;
  if (!hasFace) {
    for (let y = 0; y < hemY && !shoulderY; y++) {
      let count = 0;
      for (let x = 0; x < w; x++) if (lab[y * w + x] === JACKET) count++;
      if (count > 0.25 * w) shoulderY = y;
    }
  }

  // Rules from where things sit on her body.
  for (let i = 0; i < n; i++) {
    const y = (i / w) | 0;
    const above = y < hemY;
    // grey above her shoulders (or above the hood) is a highlight in her hair
    if (lab[i] === HOODIE && (y < shoulderY || (hasFace && y < 0.15 * h))) lab[i] = HAIR;
    if (above && lab[i] === PANTS) lab[i] = DARK;
    if (!above && lab[i] === HAIR) lab[i] = DARK;
    // paper showing between her legs matches skin closely
    if (lab[i] === SKIN && (!hasFace || !above)) lab[i] = BG;
    if (lab[i] === SHOE && above) lab[i] = hasFace ? EYES : HAIR;
  }

  // Dark pixels: wide areas are hair (above the hem) or trouser shadow (below);
  // thin ones are ink lines, which take the part around them.
  const dark = new Uint8Array(n);
  for (let i = 0; i < n; i++) dark[i] = lab[i] === DARK || lab[i] === HAIR ? 1 : 0;
  // a radius of 4 pixels on the full-size figures, less on the small walking
  // ones, so the thin tips of her hair still count as hair
  const r = Math.max(2, Math.round((4 * h) / 1880));
  const wide = dilate(erode(dark, w, h, r), w, h, r);
  const line = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!dark[i]) continue;
    if (wide[i]) lab[i] = ((i / w) | 0) < hemY ? HAIR : PANTS;
    else {
      lab[i] = UNK;
      line[i] = 1;
    }
  }
  // Thin dark lines running down from the bottom of her hair, in the hair's
  // own blue-black, are the pointed tips of her locks, so they stay hair.
  // Ink outlines are blacker and jacket seams bluer, and only the band around
  // the hair's ends counts, so the seams running down from her shoulders
  // don't become hair.
  const hairColoured = (i) => {
    const [red, , blue] = colour(i);
    return blue - red < 12 && tone[i] > 12;
  };
  let hairEnd = 0;
  for (let y = 0; y < hemY; y++) {
    let count = 0;
    for (let x = 0; x < w; x++) if (lab[y * w + x] === HAIR) count++;
    if (count > 3) hairEnd = y;
  }
  const band = Math.round(0.05 * h);
  let left = w;
  let right = 0;
  for (let x = 0; x < w; x++) {
    if (lab[(hairEnd - band) * w + x] === HAIR) {
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  for (let y = hairEnd - band; y < Math.min(hemY, hairEnd + band); y++) {
    for (let x = Math.max(1, left); x < Math.min(w - 1, right + 1); x++) {
      const i = y * w + x;
      const fromHair = lab[i - w] === HAIR || lab[i - w - 1] === HAIR || lab[i - w + 1] === HAIR;
      if (lab[i] === UNK && fromHair && hairColoured(i)) {
        lab[i] = HAIR;
        line[i] = 0;
      }
    }
  }
  fillUnknown(lab, w, h);
  removeSpecks(lab, w, h);
  cleanHair(lab, w, h);
  // her eyes and nose are drawn by hand in Avatar.js, so they become skin here
  for (let i = 0; i < n; i++) if (lab[i] === EYES) lab[i] = SKIN;
  return { w, h, lab, tone, line, hemY };
}

// The hair loses anything thinner than about 2 units: single strands at its
// tips and flyaways at the crown. What it loses takes the part around it
// (jacket, hoodie or paper), so the waves and locks stay with clean edges.
function cleanHair(lab, w, h) {
  const n = w * h;
  const hair = new Uint8Array(n);
  for (let i = 0; i < n; i++) hair[i] = lab[i] === HAIR ? 1 : 0;
  const r = Math.max(2, Math.round((7 * h) / 1880));
  const kept = dilate(erode(hair, w, h, r), w, h, r);
  const lost = [];
  for (let i = 0; i < n; i++) {
    if (hair[i] && !kept[i]) {
      lab[i] = UNK;
      lost.push(i);
    }
  }
  // fill from the edges inward, from any part but the hair
  for (let left = lost; left.length; ) {
    const next = [];
    const changes = [];
    for (const i of left) {
      const count = new Uint8Array(LABELS);
      for (const j of neighbours(i, w, n)) count[lab[j]]++;
      let best = -1;
      for (let c = 0; c < LABELS; c++) if (c !== HAIR && c !== UNK && count[c] && (best < 0 || count[c] > count[best])) best = c;
      if (best >= 0) changes.push([i, best]);
      else next.push(i);
    }
    if (!changes.length) break;
    for (const [i, c] of changes) lab[i] = c;
    left = next;
  }
  for (let i = 0; i < n; i++) if (lab[i] === UNK) lab[i] = HAIR;
}

// Square erosion and dilation of a 0/1 mask by radius r, one axis at a time.
function erode(mask, w, h, r) {
  const across = new Uint8Array(w * h);
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    let run = 0;
    for (let x = 0; x < w; x++) {
      run = mask[y * w + x] ? run + 1 : 0;
      if (run > 2 * r) across[y * w + x - r] = 1;
    }
  }
  for (let x = 0; x < w; x++) {
    let run = 0;
    for (let y = 0; y < h; y++) {
      run = across[y * w + x] ? run + 1 : 0;
      if (run > 2 * r) out[(y - r) * w + x] = 1;
    }
  }
  return out;
}
function dilate(mask, w, h, r) {
  const across = new Uint8Array(w * h);
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0, last = -Infinity; x < w; x++) {
      if (mask[y * w + x]) last = x;
      if (x - last <= r) across[y * w + x] = 1;
    }
    for (let x = w - 1, last = Infinity; x >= 0; x--) {
      if (mask[y * w + x]) last = x;
      if (last - x <= r) across[y * w + x] = 1;
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0, last = -Infinity; y < h; y++) {
      if (across[y * w + x]) last = y;
      if (y - last <= r) out[y * w + x] = 1;
    }
    for (let y = h - 1, last = Infinity; y >= 0; y--) {
      if (across[y * w + x]) last = y;
      if (last - y <= r) out[y * w + x] = 1;
    }
  }
  return out;
}

// Undecided pixels (ink lines) take the most common part around them, growing
// in from the edges of each line.
function fillUnknown(lab, w, h) {
  for (let changed = true; changed; ) {
    changed = false;
    const next = lab.slice();
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (lab[i] !== UNK) continue;
        const count = new Uint8Array(LABELS);
        for (const j of [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1]) count[lab[j]]++;
        let best = 0;
        let most = 0;
        for (let c = 1; c < LABELS; c++) {
          if (c !== DARK && c !== UNK && count[c] > most) {
            most = count[c];
            best = c;
          }
        }
        // a line on her silhouette belongs to her, so wait for a part to reach it
        if (best > 0) {
          next[i] = best;
          changed = true;
        }
      }
    }
    lab.set(next);
  }
  for (let i = 0; i < w * h; i++) if (lab[i] === UNK) lab[i] = BG;
}

// Small stray patches take the part around them. So do highlights in her hair
// that matched the jacket or hoodie, and brownish outlines that matched her
// eyes but are not inside her face.
function removeSpecks(lab, w, h) {
  const n = w * h;
  const minSize = { [EYES]: 20, [HAIR]: 400, [SKIN]: 150, [HOODIE]: 250, [JACKET]: 2500, [PANTS]: 1500, [SHOE]: 400, [BG]: 1500 };
  const seen = new Uint8Array(n);
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    const part = lab[start];
    const patch = [start];
    const border = new Uint32Array(LABELS);
    seen[start] = 1;
    for (let k = 0; k < patch.length; k++) {
      for (const j of neighbours(patch[k], w, n)) {
        if (lab[j] !== part) border[lab[j]]++;
        else if (!seen[j]) {
          seen[j] = 1;
          patch.push(j);
        }
      }
    }
    // the part this patch borders most (`from` 1 leaves out the paper)
    const mostAround = (from) => {
      let best = -1;
      for (let c = from; c < LABELS; c++) if (border[c] && (best < 0 || border[c] > border[best])) best = c;
      return best;
    };
    const total = border.reduce((a, b) => a + b, 0);
    const around = mostAround(0);
    const inHair = [HOODIE, JACKET, BG].includes(part) && patch.length < 8000 && around === HAIR && border[HAIR] > 0.6 * total;
    const strayEyes = part === EYES && !(around === SKIN && border[SKIN] > 0.7 * total);
    if (patch.length >= (minSize[part] ?? 0) && !inHair && !strayEyes) continue;
    const into = strayEyes ? mostAround(1) : around;
    if (into >= 0) for (const i of patch) lab[i] = into;
  }
}

// ---- Tracing ----------------------------------------------------------------

// A mask averaged over f × f blocks, with an empty cell around the edge.
function coverage(mask, w, h, f, soften) {
  const gw = Math.ceil(w / f) + 2;
  const gh = Math.ceil(h / f) + 2;
  let g = new Float32Array(gw * gh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) if (mask[y * w + x]) g[(((y / f) | 0) + 1) * gw + ((x / f) | 0) + 1] += 1 / (f * f);
  }
  if (soften) {
    // a small blur, so traced edges come out smooth rather than stepped
    const out = new Float32Array(g.length);
    const weight = [1, 2, 1, 2, 4, 2, 1, 2, 1];
    for (let y = 1; y < gh - 1; y++) {
      for (let x = 1; x < gw - 1; x++) {
        let sum = 0;
        for (let k = 0; k < 9; k++) sum += g[(y + ((k / 3) | 0) - 1) * gw + x + (k % 3) - 1] * weight[k];
        out[y * gw + x] = sum / 16;
      }
    }
    g = out;
  }
  return { g, gw, gh };
}

// Marching squares: the closed loops where the field crosses `iso`.
function contours({ g, gw, gh }, iso) {
  const points = new Map();
  const links = new Map();
  const point = (key, x0, y0, x1, y1) => {
    if (!points.has(key)) {
      const a = g[y0 * gw + x0];
      const t = (iso - a) / (g[y1 * gw + x1] - a);
      points.set(key, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
    return key;
  };
  const link = (a, b) => {
    if (!links.has(a)) links.set(a, []);
    if (!links.has(b)) links.set(b, []);
    links.get(a).push(b);
    links.get(b).push(a);
  };
  for (let y = 0; y < gh - 1; y++) {
    for (let x = 0; x < gw - 1; x++) {
      const v = [g[y * gw + x], g[y * gw + x + 1], g[(y + 1) * gw + x + 1], g[(y + 1) * gw + x]];
      const corner = (v[0] > iso) | ((v[1] > iso) << 1) | ((v[2] > iso) << 2) | ((v[3] > iso) << 3);
      if (corner === 0 || corner === 15) continue;
      const top = () => point(`h${x},${y}`, x, y, x + 1, y);
      const right = () => point(`v${x + 1},${y}`, x + 1, y, x + 1, y + 1);
      const bottom = () => point(`h${x},${y + 1}`, x, y + 1, x + 1, y + 1);
      const left = () => point(`v${x},${y}`, x, y, x, y + 1);
      const centreIn = (v[0] + v[1] + v[2] + v[3]) / 4 > iso;
      if (corner === 1 || corner === 14) link(left(), top());
      else if (corner === 2 || corner === 13) link(top(), right());
      else if (corner === 3 || corner === 12) link(left(), right());
      else if (corner === 4 || corner === 11) link(right(), bottom());
      else if (corner === 6 || corner === 9) link(top(), bottom());
      else if (corner === 7 || corner === 8) link(left(), bottom());
      else if ((corner === 5) === centreIn) {
        link(left(), bottom());
        link(top(), right());
      } else {
        link(left(), top());
        link(right(), bottom());
      }
    }
  }
  const used = new Set();
  const loops = [];
  for (const start of links.keys()) {
    if (used.has(start)) continue;
    const loop = [start];
    used.add(start);
    for (let prev = null, cur = start; ; ) {
      const next = links.get(cur).find((k) => k !== prev && !used.has(k));
      if (!next) break;
      used.add(next);
      loop.push(next);
      prev = cur;
      cur = next;
    }
    if (loop.length > 3) loops.push(loop.map((k) => points.get(k)));
  }
  return loops;
}

function area(loop) {
  let sum = 0;
  loop.forEach(([x0, y0], i) => {
    const [x1, y1] = loop[(i + 1) % loop.length];
    sum += x0 * y1 - x1 * y0;
  });
  return Math.abs(sum / 2);
}

// Ramer–Douglas–Peucker: drops points that lie within eps of a straight line.
function simplify(line, eps) {
  if (line.length < 3) return line;
  const [ax, ay] = line[0];
  const [bx, by] = line[line.length - 1];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  let far = 0;
  let farIndex = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const d = Math.abs((bx - ax) * (ay - line[i][1]) - (ax - line[i][0]) * (by - ay)) / length;
    if (d > far) {
      far = d;
      farIndex = i;
    }
  }
  if (far <= eps) return [line[0], line[line.length - 1]];
  return [...simplify(line.slice(0, farIndex + 1), eps).slice(0, -1), ...simplify(line.slice(farIndex), eps)];
}
function simplifyLoop(loop, eps) {
  // split the loop at the point farthest from its start, then simplify each half
  let farIndex = 0;
  let far = 0;
  loop.forEach(([x, y], i) => {
    const d = Math.hypot(x - loop[0][0], y - loop[0][1]);
    if (d > far) {
      far = d;
      farIndex = i;
    }
  });
  const a = simplify(loop.slice(0, farIndex + 1), eps);
  const b = simplify([...loop.slice(farIndex), loop[0]], eps);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

// A loop as compact text: its first point, then each step from the last one,
// in tenths of a unit. Avatar.js turns it back into a smooth curve.
function encode(loop) {
  const q = loop.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  return q.map(([x, y], i) => (i ? `${x - q[i - 1][0]},${y - q[i - 1][1]}` : `${x},${y}`)).join(" ");
}

// Traces a mask at f pixels per grid cell; toUnits maps a grid point to the
// avatar's units.
function trace(mask, fig, f, toUnits, { iso = 0.5, minArea = 2, eps = 0.45, soften = true } = {}) {
  return contours(coverage(mask, fig.w, fig.h, f, soften), iso)
    .filter((loop) => area(loop) >= minArea)
    .map((loop) => encode(simplifyLoop(loop, eps).map(toUnits)))
    .join("|");
}

// Brightness averaged over a square of radius r, so the shading bands follow
// the broad light rather than every speck.
function boxBlur(tone, w, h, r) {
  const across = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const at = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += tone[y * w + at(x + k, 0, w - 1)];
      across[y * w + x] = sum / (2 * r + 1);
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += across[at(y + k, 0, h - 1) * w + x];
      out[y * w + x] = sum / (2 * r + 1);
    }
  }
  return out;
}

// What lies under her hair: each hair pixel takes the nearest part that is not
// hair, or paper. Each part is then traced whole, so nothing opens up behind
// the hair when it sways.
function underHair(lab, w, h) {
  const under = lab.slice();
  let edge = [];
  for (let i = 0; i < w * h; i++) if (lab[i] !== HAIR) edge.push(i);
  while (edge.length) {
    const next = [];
    for (const i of edge) {
      for (const j of neighbours(i, w, w * h)) {
        if (under[j] === HAIR) {
          under[j] = under[i];
          next.push(j);
        }
      }
    }
    edge = next;
  }
  return under;
}

// The parts, and the darker areas inside some of them, drawn as a soft
// shadow wash. The hair, skin and shoes stay one flat colour.
const PARTS = { hair: HAIR, skin: SKIN, hoodie: HOODIE, hem: HEM, jacket: JACKET, pants: PANTS, shoe: SHOE };
const BANDS = {
  hoodie: { shade: (t) => t < 168 },
  hem: { shade: (t) => t < 168 },
  jacket: { shade: (t) => t < 50 },
  pants: { shade: (t) => t < 34 },
};

// Where Avatar.js draws her eyes, nose and jaw by hand, in avatar units:
// traced lines inside this box are left out.
const FEATURES = { x0: 108, y0: 115, x1: 155, y1: 160 };

// Whether an encoded loop starts inside the hand-drawn features' box.
function insideFeatures(loop) {
  const [x, y] = loop.split(" ")[0].split(",").map((v) => Number(v) / 10);
  return x > FEATURES.x0 && x < FEATURES.x1 && y > FEATURES.y0 && y < FEATURES.y1;
}

// The longer side of an encoded loop's bounding box, in avatar units.
function extent(loop) {
  let x = 0;
  let y = 0;
  const xs = [];
  const ys = [];
  for (const step of loop.split(" ")) {
    const [dx, dy] = step.split(",").map(Number);
    x += dx;
    y += dy;
    xs.push(x);
    ys.push(y);
  }
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 10;
}

function traceFigure(im, name) {
  const hasFace = name === "threeQuarter";
  const fig = sortPixels(im, FIGURES[name], hasFace);
  const { w, h, lab, tone, line, hemY } = fig;

  // her height and the hem's middle place her in the avatar box
  let top = h;
  let bottom = 0;
  let hemLeft = w;
  let hemRight = 0;
  for (let i = 0; i < w * h; i++) {
    if (!lab[i]) continue;
    const x = i % w;
    const y = (i / w) | 0;
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    if (lab[i] === HOODIE && Math.abs(y - hemY) < 3) {
      hemLeft = Math.min(hemLeft, x);
      hemRight = Math.max(hemRight, x);
    }
  }
  const scale = HEIGHT / (bottom - top);
  const centre = (hemLeft + hemRight) / 2;
  // about 640 grid cells from crown to soles; her small face gets every pixel
  const f = Math.max(1, Math.round((bottom - top) / 640));
  const unitsFor = (cell) => ([gx, gy]) => [
    Math.round((CENTRE + ((gx - 1) * cell - centre) * scale) * 100) / 100,
    Math.round((BOTTOM - (bottom - (gy - 1) * cell) * scale) * 100) / 100,
  ];

  // The hem sways on its own. Facing us, the hoodie shows from her neck down,
  // so the hem is the band below the jacket; from behind, only that band shows.
  let jacketBottom = 0;
  for (let i = 0; i < w * h; i++) if (lab[i] === JACKET) jacketBottom = Math.max(jacketBottom, (i / w) | 0);
  for (let i = 0; i < w * h; i++) {
    if (lab[i] === HOODIE && (!hasFace || ((i / w) | 0) > jacketBottom)) lab[i] = HEM;
  }
  const under = underHair(lab, w, h);

  const broad = boxBlur(tone, w, h, 3 * f);
  const shapes = {};
  for (const [part, label] of Object.entries(PARTS)) {
    const mask = new Uint8Array(w * h);
    let any = false;
    for (let i = 0; i < w * h; i++) {
      if (lab[i] === label) {
        mask[i] = 1;
        any = true;
      }
    }
    if (!any) continue;
    const face = part === "skin";
    const cell = face ? 1 : f;
    const whole = mask.slice();
    if (part !== "hair") for (let i = 0; i < w * h; i++) if (lab[i] === HAIR && under[i] === label) whole[i] = 1;
    const entry = { fill: trace(whole, fig, cell, unitsFor(cell), { minArea: part === "hair" ? 20 : 1.5, eps: 0.5 }) };

    for (const [band, inBand] of Object.entries(BANDS[part] || {})) {
      const bandMask = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) if (mask[i] && !line[i] && inBand(broad[i])) bandMask[i] = 1;
      const d = trace(bandMask, fig, f, unitsFor(f), { minArea: 10, eps: 0.6 });
      if (d) entry[band] = d;
    }

    // ink lines inside the part; the hair stays a flat shape
    if (part !== "hair") {
      const lineMask = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        if (!line[i] || lab[i] !== label) continue;
        // lines on her silhouette are left to the outline Avatar.js draws
        const y = (i / w) | 0;
        const x = i % w;
        let edge = false;
        for (let dy = -3; dy <= 3 && !edge; dy++) {
          for (let dx = -3; dx <= 3 && !edge; dx++) {
            const yy = y + dy;
            const xx = x + dx;
            if (yy >= 0 && yy < h && xx >= 0 && xx < w && lab[yy * w + xx] === BG) edge = true;
          }
        }
        if (!edge) lineMask[i] = 1;
      }
      const options = face
        ? { iso: 0.5, minArea: 3, eps: 0.7, soften: false }
        : { iso: 0.42, minArea: part === "pants" ? 12 : 1, eps: 0.4 };
      let d = trace(lineMask, fig, cell, unitsFor(cell), options);
      if (face) d = d.split("|").filter((loop) => !insideFeatures(loop)).join("|");
      // on the trousers, only long lines (pockets, pleats), not every fold
      if (part === "pants") d = d.split("|").filter((loop) => extent(loop) >= 22).join("|");
      // from behind, short marks on the jacket are leftover hair strands
      if (part === "jacket" && !hasFace) d = d.split("|").filter((loop) => extent(loop) >= 6).join("|");
      if (d) entry.lines = d;
    }
    shapes[part] = entry;
  }
  return shapes;
}

const sheet = process.argv[2];
if (!sheet) {
  console.error("Usage: node scripts/trace-avatar.mjs path/to/avatar-sheet.png");
  process.exit(1);
}
const im = loadImage(sheet);
const art = {};
for (const name of Object.keys(FIGURES)) {
  art[name] = traceFigure(im, name);
  console.log(`traced ${name}`);
}
const out = new URL("../components/art/avatarArt.js", import.meta.url);
fs.writeFileSync(
  out,
  "// Generated by scripts/trace-avatar.mjs from the avatar reference sheet. Do not edit by hand.\n" +
    `const avatarArt = ${JSON.stringify(art)};\nexport default avatarArt;\n`
);
console.log(`wrote ${out.pathname}`);
