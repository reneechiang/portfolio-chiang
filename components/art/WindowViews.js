import { memo } from "react";
import { art, stations } from "@/content/content";
import { Ink, Night, Wash, far, round, seededRandom } from "./Sketch";
import styles from "./WindowViews.module.css";

// What the windows look out on between stations: a tunnel, or one of three
// outdoor views (hillside, harbour, street corner). Each view is a stack of
// layers, back to front, and each layer is a strip that repeats every
// `TILE` units, so it can slide past the windows for as long as the ride
// lasts. `speed` is how fast a layer passes at full speed, in units a
// second: far layers slowly, near ones fast (0 stays still).
//
// The views sit behind the carriage wall, which has holes for the windows,
// so one box covers the side windows and the door windows: `outsideBox`,
// in scene units. Drawings use the box's own units, 0 to TILE across and
// 0 to H down (scene y = 340 + y).

export const TILE = 1600;
const H = 324;
export const outsideBox = { x: 230, y: 340, width: 1460, height: H };

// A smooth line of hills that ends where it started, so tiles join without a
// seam: one bump per height, evenly spaced. `fill` closes it down to
// `bottom`.
function ridge(heights, bottom) {
  const n = heights.length;
  const step = TILE / n;
  const mid = (a, b) => round((a + b) / 2);
  let line = `M0 ${mid(heights[n - 1], heights[0])}`;
  heights.forEach((h, i) => {
    line += `Q${round((i + 0.5) * step)} ${h} ${round((i + 1) * step)} ${mid(h, heights[(i + 1) % n])}`;
  });
  return { line, fill: `${line}V${bottom}H0Z` };
}

function heights(random, count, low, high) {
  return Array.from({ length: count }, () => round(low + random() * (high - low)));
}

// Evenly spaced x positions across one tile
const every = (gap, start = 0) => Array.from({ length: Math.round(TILE / gap) }, (_, i) => start + i * gap);

// Lines across the tile, one per x
const verticals = (xs, top, bottom) => xs.map((x) => `M${x} ${top}V${bottom}`).join("");

const sky = <rect x="0" y="0" width={TILE} height={H} fill="var(--sky)" opacity="0.75" />;

// ---- Tunnel ----------------------------------------------------------------

const tunnelRandom = seededRandom(31);
const stains = Array.from({ length: 9 }, () => ({
  x: round(tunnelRandom() * TILE),
  y: round(130 + tunnelRandom() * 120),
  rx: round(30 + tunnelRandom() * 60),
}));
// Cables sag between hangers spaced every 320 units
function cable(y) {
  return every(320)
    .map((x) => `M${x} ${y}Q${x + 160} ${y + 12} ${x + 320} ${y}`)
    .join("");
}

function TunnelBase() {
  return (
    <>
      <rect x="0" y="0" width={TILE} height={H} fill="var(--pencil)" opacity="0.7" />
      <rect x="0" y="0" width={TILE} height={H} fill="var(--ink)" opacity="0.18" />
    </>
  );
}

function TunnelWall() {
  return (
    <>
      <Wash>
        {stains.map((s, i) => (
          <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={round(s.rx / 3)} fill="var(--ink)" opacity="0.12" />
        ))}
        <rect x="0" y="262" width={TILE} height={H - 262} fill="var(--ink)" opacity="0.2" />
      </Wash>
      {/* At night the light ink would make the walls and stains pale grey,
          so dark paper goes back over them: near-black, as in a real
          tunnel, with only the lines showing */}
      <Night>
        <rect x="0" y="0" width={TILE} height={H} fill="var(--paper)" opacity="0.85" />
      </Night>
      <Ink className={far}>
        {/* Joints between the tunnel's lining rings, and the walkway edge */}
        <path d={verticals(every(160), 0, 262)} opacity="0.7" />
        <path d={`M0 250H${TILE}M0 262H${TILE}`} />
      </Ink>
      <Ink>
        <path d={cable(70) + cable(86) + cable(102)} />
        <path d={verticals(every(320), 58, 104)} />
      </Ink>
    </>
  );
}

// Lamps along the wall, each with a soft pool of light round it
function TunnelLights() {
  return (
    <>
      <Wash>
        {every(800, 200).map((x) => (
          <ellipse key={x} cx={x + 35} cy="36" rx="130" ry="44" fill="var(--platform-yellow)" opacity="0.4" />
        ))}
      </Wash>
      {/* At night each lamp is a bright streak, blurred along the way the
          train is moving */}
      <Night>
        {every(800, 200).map((x) => (
          <rect key={x} x={x - 120} y="24" width="310" height="24" rx="12" fill="var(--window-light)" filter="url(#glow)" />
        ))}
      </Night>
      <Ink>
        {every(800, 200).map((x) => (
          <rect key={x} x={x} y="30" width="70" height="12" rx="4" fill="var(--sign-cream)" />
        ))}
      </Ink>
    </>
  );
}

// ---- Hillside --------------------------------------------------------------

const hillRandom = seededRandom(5);
const mountains = ridge(heights(hillRandom, 5, 60, 115), H);
const slopes = ridge(heights(hillRandom, 7, 125, 175), H);
const trees = Array.from({ length: 26 }, () => {
  const x = round(hillRandom() * TILE);
  return { x, y: round(178 + hillRandom() * 40), r: round(8 + hillRandom() * 8) };
});
// White residential towers in clusters, rising from behind the slopes
const towers = [];
for (const cluster of [80, 560, 1080]) {
  let x = cluster + round(hillRandom() * 60);
  for (let i = 0; i < 3; i++) {
    const width = round(48 + hillRandom() * 22);
    towers.push({ x, width, top: round(36 + hillRandom() * 80) });
    x += width + round(10 + hillRandom() * 30);
  }
}
const towerBottom = 250;

// At night about a third of the flats have their lights on: a small window
// on each floor, every 9 units across, lit or not at random. One path for
// all of them. A random of its own, so the towers above stay where they are.
const litRandom = seededRandom(13);
let litWindows = "";
for (const t of towers) {
  for (let y = t.top + 15; y < towerBottom - 4; y += 12) {
    for (let x = t.x + 7; x < t.x + t.width - 9; x += 9) {
      if (litRandom() < 0.35) litWindows += `M${x} ${y}h5v6h-5z`;
    }
  }
}

function HillsideSky() {
  return (
    <>
      {sky}
      <Wash>
        <path d={mountains.fill} fill="var(--pencil)" opacity="0.18" />
        <path d={mountains.fill} fill="var(--hills)" opacity="0.25" />
        {/* Mist along the foot of the mountains */}
        <rect x="0" y="112" width={TILE} height="40" fill="var(--paper)" opacity="0.5" />
      </Wash>
      {/* The far mountains fade into the dark at night */}
      <Night>
        <path d={mountains.fill} fill="var(--paper)" opacity="0.45" />
      </Night>
      <Ink className={far}>
        <path d={mountains.line} opacity="0.6" />
      </Ink>
    </>
  );
}

function HillsideSlopes() {
  return (
    <>
      <Wash>
        <path d={slopes.fill} fill="var(--hills)" opacity="0.55" />
        {trees.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="var(--hills)" opacity="0.6" />
        ))}
      </Wash>
      <Ink className={far}>
        <path d={slopes.line} />
        {trees.map((t, i) => (
          <path key={i} d={`M${t.x - t.r} ${t.y}A${t.r} ${t.r} 0 0 1 ${t.x + t.r} ${t.y}`} />
        ))}
      </Ink>
    </>
  );
}

function HillsideTowers() {
  return (
    <>
      {towers.map((t, i) => (
        <rect key={i} x={t.x} y={t.top} width={t.width} height={towerBottom - t.top} fill="var(--paper)" />
      ))}
      <Wash>
        {towers.map((t, i) => (
          <rect key={i} x={t.x + t.width * 0.6} y={t.top} width={t.width * 0.4} height={towerBottom - t.top} fill="var(--pencil)" opacity="0.15" />
        ))}
      </Wash>
      <Ink className={far}>
        {towers.map((t, i) => {
          // A floor every 12 units, and the line down the middle of each block
          let floors = "";
          for (let y = t.top + 12; y < towerBottom; y += 12) floors += `M${t.x + 6} ${y}H${t.x + t.width - 6}`;
          return (
            <g key={i}>
              <rect x={t.x} y={t.top} width={t.width} height={towerBottom - t.top} />
              <rect x={t.x + t.width / 2 - 8} y={t.top - 10} width="16" height="10" />
              <path d={floors + `M${t.x + t.width / 2} ${t.top}V${towerBottom}`} opacity="0.7" />
            </g>
          );
        })}
      </Ink>
      {/* Lit flats at night, with a soft glow round them */}
      <Night>
        <path d={litWindows} fill="var(--window-light)" filter="url(#glow)" opacity="0.5" />
        <path d={litWindows} fill="var(--window-light)" />
      </Night>
    </>
  );
}

// Close to the track: overhead line masts and a low fence on a grassy bank
function Trackside() {
  return (
    <>
      <Wash>
        <rect x="0" y="282" width={TILE} height={H - 282} fill="var(--hills)" opacity="0.5" />
      </Wash>
      <Ink>
        <path d={`M0 290H${TILE}M0 300H${TILE}` + verticals(every(100), 284, 314)} />
        {every(800, 380).map((x) => (
          <g key={x}>
            <rect x={x} y="0" width="12" height={H} fill="var(--paper)" />
            <path d={`M${x - 60} 22H${x + 12}M${x - 60} 22L${x} 52`} />
          </g>
        ))}
      </Ink>
    </>
  );
}

// ---- Harbour ---------------------------------------------------------------

const harbourRandom = seededRandom(17);
const farHills = ridge(heights(harbourRandom, 4, 70, 120), 160);
const skyline = [];
for (const cluster of [120, 700, 1180]) {
  let x = cluster;
  for (let i = 0; i < 8; i++) {
    const width = round(14 + harbourRandom() * 18);
    skyline.push({ x, width, top: round(150 - 20 - harbourRandom() * 55) });
    x += width + round(harbourRandom() * 6);
  }
}
const waterLine = 150;

// At night: lit office windows across the skyline, in rows every 8 units
const officeRandom = seededRandom(29);
let officeWindows = "";
for (const b of skyline) {
  for (let y = b.top + 5; y < waterLine - 6; y += 8) {
    for (let x = b.x + 3; x < b.x + b.width - 5; x += 6) {
      if (officeRandom() < 0.4) officeWindows += `M${x} ${y}h3v4h-3z`;
    }
  }
}
// Lights along the far shore, warm and teal, each with its reflection
// trailing down the water in broken streaks
const shoreLights = Array.from({ length: 22 }, (_, i) => ({
  x: round(i * (TILE / 22) + officeRandom() * 40),
  teal: officeRandom() < 0.3,
}));
const streaks = (x) =>
  [8, 18, 30, 44, 60].map((dy, i) => `M${x - 4 + i} ${waterLine + dy}h${8 - i * 1.4}`).join("");

const waves = Array.from({ length: 40 }, () => ({
  x: round(harbourRandom() * TILE),
  y: round(waterLine + 16 + harbourRandom() * 110),
  w: round(14 + harbourRandom() * 30),
}));

function HarbourSky() {
  return (
    <>
      {sky}
      <Wash>
        <path d={farHills.fill} fill="var(--hills)" opacity="0.3" />
        {skyline.map((b, i) => (
          <rect key={i} x={b.x} y={b.top} width={b.width} height={waterLine - b.top} fill="var(--paper)" opacity="0.8" />
        ))}
      </Wash>
      <Ink className={far}>
        <path d={farHills.line} opacity="0.6" />
        {skyline.map((b, i) => (
          <rect key={i} x={b.x} y={b.top} width={b.width} height={waterLine - b.top} opacity="0.6" />
        ))}
      </Ink>
      <Night>
        <path d={officeWindows} fill="var(--window-light)" filter="url(#glow)" opacity="0.5" />
        <path d={officeWindows} fill="var(--window-light)" opacity="0.9" />
      </Night>
    </>
  );
}

// A junk with red battened sails, and a two-deck ferry
function HarbourWater() {
  return (
    <>
      <Wash>
        <rect x="0" y={waterLine} width={TILE} height={H - waterLine} fill="var(--sky)" opacity="0.9" />
        <rect x="0" y={waterLine} width={TILE} height="10" fill="var(--paper)" opacity="0.5" />
        <path d="M340 148L362 108L384 148ZM370 148L390 96L414 148Z" fill="var(--line-red)" opacity="0.7" />
        <rect x="1060" y="146" width="150" height="16" fill="var(--hills)" opacity="0.7" />
      </Wash>
      <Ink className={far}>
        {waves.map((w, i) => (
          <path key={i} d={`M${w.x} ${w.y}H${w.x + w.w}`} />
        ))}
      </Ink>
      <Ink>
        {/* The junk: hull, mast and the battens across its sails */}
        <path d="M320 150H430L420 164H332ZM362 108V150M390 96V150" />
        <path d="M340 148L362 108L384 148ZM370 148L390 96L414 148ZM350 132H378M346 140H382M378 120H402M376 132H406" />
        {/* The ferry: hull, two decks of windows and a funnel */}
        <path d="M1050 146H1220L1208 168H1062Z" />
        <rect x="1070" y="120" width="130" height="26" fill="var(--paper)" />
        <rect x="1090" y="102" width="86" height="18" fill="var(--paper)" />
        <path d={verticals([1084, 1100, 1116, 1132, 1148, 1164, 1180], 126, 138) + verticals([1104, 1120, 1136, 1152], 106, 116)} />
        <rect x="1180" y="88" width="10" height="14" fill="var(--line-red)" />
      </Ink>
      {/* At night: shore lights and their reflections, and the ferry's
          cabins lit, glowing on the water under it */}
      <Night>
        {shoreLights.map(({ x, teal }) => (
          <g key={x} fill={teal ? "var(--neon-teal)" : "var(--window-light)"} stroke={teal ? "var(--neon-teal)" : "var(--window-light)"}>
            <circle cx={x} cy={waterLine - 2} r="2" stroke="none" />
            <path d={streaks(x)} strokeWidth="2" opacity="0.6" />
          </g>
        ))}
        <ellipse cx="1135" cy="178" rx="90" ry="14" fill="url(#light-pool)" />
        <path d="M1072 124h126v16h-126zM1092 104h82v12h-82z" fill="var(--window-light)" filter="url(#glow)" opacity="0.6" />
        <path d="M1072 124h126v16h-126zM1092 104h82v12h-82z" fill="var(--window-light)" opacity="0.75" />
        <path d={verticals([1084, 1100, 1116, 1132, 1148, 1164, 1180], 124, 140) + verticals([1104, 1120, 1136, 1152], 104, 116)} stroke="var(--paper)" strokeWidth="2" />
      </Night>
    </>
  );
}

// The promenade railing close to the track, with a lamp post now and then
function Promenade() {
  return (
    <>
      <Wash>
        <rect x="0" y="296" width={TILE} height={H - 296} fill="var(--pencil)" opacity="0.25" />
      </Wash>
      <Ink>
        <path d={`M0 250H${TILE}M0 274H${TILE}M0 296H${TILE}` + verticals(every(110), 250, 296)} />
        {every(800, 520).map((x) => (
          <g key={x}>
            <rect x={x} y="70" width="8" height="226" fill="var(--paper)" />
            <path d={`M${x + 4} 76Q${x + 4} 58 ${x + 30} 58`} />
            <rect x={x + 24} y="58" width="18" height="12" rx="3" fill="var(--sign-cream)" />
          </g>
        ))}
      </Ink>
      {/* The lamps are lit at night: a glow round each, and a pool of light
          on the promenade below */}
      <Night>
        {every(800, 520).map((x) => (
          <g key={x}>
            <circle cx={x + 33} cy="64" r="16" fill="var(--window-light)" filter="url(#glow)" />
            <ellipse cx={x + 33} cy="300" rx="120" ry="18" fill="url(#light-pool)" />
          </g>
        ))}
      </Night>
    </>
  );
}

// ---- Street corner ---------------------------------------------------------

const streetRandom = seededRandom(23);
const farTowers = Array.from({ length: 14 }, (_, i) => {
  const width = round(30 + streetRandom() * 30);
  return { x: round(i * (TILE / 14) + streetRandom() * 40), width, top: round(20 + streetRandom() * 90) };
});
// Old shophouses wall to wall, each a little different: a soft colour,
// rows of balconies, an awning over the shop, and some a hanging sign
const tones = [
  ["var(--pencil)", 0.15],
  ["var(--line-red)", 0.2],
  ["var(--hills)", 0.3],
  ["var(--sky)", 0.5],
  ["var(--platform-yellow)", 0.25],
];
const shophouses = [];
for (let x = 0; x < TILE; ) {
  const width = Math.min(round(150 + streetRandom() * 80), TILE - x);
  shophouses.push({
    x,
    width,
    top: round(50 + streetRandom() * 40),
    tone: tones[shophouses.length % tones.length],
    sign: streetRandom() < 0.6,
  });
  x += width;
}
const street = 300;

// At night, the shophouses with a hanging sign also have a neon sign across
// their upper floors, its word from the content file, in red or teal by
// turns
const neonWords = art.street.neon;
const neonSigns = shophouses
  .filter((b) => b.sign)
  .map((b, i) => ({
    x: b.x + 14,
    y: b.top + 46,
    word: neonWords[i % neonWords.length],
    colour: i % 2 ? "var(--neon-teal)" : "var(--neon-red)",
  }));
// And some flats are lit: a scatter over the windows between the balconies
const flatRandom = seededRandom(37);
let litFlats = "";
for (const b of shophouses) {
  for (let y = b.top + 34; y < 240; y += 40) {
    for (let x = b.x + 22; x < b.x + b.width - 30; x += 34) {
      if (flatRandom() < 0.3) litFlats += `M${x + 3} ${y - 26}h28v18h-28z`;
    }
  }
}

// A red taxi parked at the kerb, its front to the left, standing on the
// street at y 300, with its roof sign and lamps lit
function Taxi({ x }) {
  return (
    <g>
      <path d={`M${x + 4} 300V284Q${x + 4} 280 ${x + 10} 279H${x + 20}L${x + 30} 268H${x + 62}L${x + 72} 279Q${x + 84} 280 ${x + 84} 288V300Z`} fill="var(--line-red)" />
      <path d={`M${x + 24} 279L${x + 32} 271H${x + 46}V279ZM${x + 50} 279V271H${x + 60}L${x + 68} 279Z`} fill="var(--sky)" />
      <Ink>
        <path d={`M${x + 4} 300V284Q${x + 4} 280 ${x + 10} 279H${x + 20}L${x + 30} 268H${x + 62}L${x + 72} 279Q${x + 84} 280 ${x + 84} 288V300`} />
        <circle cx={x + 18} cy="300" r="6" fill="var(--paper)" />
        <circle cx={x + 70} cy="300" r="6" fill="var(--paper)" />
      </Ink>
      <rect x={x + 39} y="262" width="14" height="6" rx="2" fill="var(--window-light)" />
      <rect x={x + 37} y="260" width="18" height="10" rx="3" fill="var(--window-light)" filter="url(#glow)" opacity="0.7" />
      <circle cx={x + 6} cy="288" r="2.5" fill="var(--window-light)" />
      <circle cx={x + 2} cy="288" r="8" fill="var(--window-light)" filter="url(#glow)" opacity="0.7" />
    </g>
  );
}

function StreetSky() {
  return (
    <>
      {sky}
      {farTowers.map((t, i) => (
        <rect key={i} x={t.x} y={t.top} width={t.width} height={160 - t.top} fill="var(--paper)" opacity="0.7" />
      ))}
      <Ink className={far}>
        {farTowers.map((t, i) => (
          <rect key={i} x={t.x} y={t.top} width={t.width} height={160 - t.top} opacity="0.5" />
        ))}
      </Ink>
    </>
  );
}

function Shophouses() {
  return (
    <>
      {shophouses.map((b) => (
        <rect key={b.x} x={b.x} y={b.top} width={b.width} height={street - b.top} fill="var(--paper)" />
      ))}
      <Wash>
        {shophouses.map((b) => (
          <g key={b.x}>
            <rect x={b.x} y={b.top} width={b.width} height={street - b.top} fill={b.tone[0]} opacity={b.tone[1]} />
            <path d={`M${b.x + 8} 252H${b.x + b.width - 8}L${b.x + b.width - 18} 266H${b.x + 18}Z`} fill="var(--line-red)" opacity="0.45" />
            {b.sign && (
              <rect x={b.x + b.width - 34} y="120" width="22" height="96" rx="3" fill="var(--sign-navy)" opacity="0.55" />
            )}
          </g>
        ))}
        <rect x="0" y={street} width={TILE} height={H - street} fill="var(--pencil)" opacity="0.3" />
      </Wash>
      <Ink className={far}>
        {shophouses.map((b) => {
          // A balcony rail on every floor, and windows between the floors
          let floors = "";
          for (let y = b.top + 34; y < 240; y += 40) {
            floors += `M${b.x + 6} ${y}H${b.x + b.width - 6}`;
            for (let x = b.x + 22; x < b.x + b.width - 30; x += 34) floors += `M${x} ${y - 26}V${y - 8}`;
          }
          return (
            <g key={b.x}>
              <path d={`M${b.x} ${street}V${b.top}H${b.x + b.width}V${street}`} />
              <path d={floors} />
              <path d={`M${b.x + 8} 252H${b.x + b.width - 8}L${b.x + b.width - 18} 266H${b.x + 18}Z`} />
              {b.sign && <rect x={b.x + b.width - 34} y="120" width="22" height="96" rx="3" />}
            </g>
          );
        })}
        <path d={`M0 ${street}H${TILE}`} />
      </Ink>
      {/* At night: lit flats, glowing shop fronts under the awnings, neon
          signs, and red taxis parked along the kerb */}
      <Night>
        <path d={litFlats} fill="var(--window-light)" opacity="0.4" />
        {shophouses.map((b) => (
          <g key={b.x}>
            <rect x={b.x + 18} y="266" width={b.width - 36} height={street - 266} fill="var(--window-light)" opacity="0.6" />
            <ellipse cx={b.x + b.width / 2} cy={street + 6} rx={b.width / 2} ry="14" fill="url(#light-pool)" />
            {b.sign && (
              <rect x={b.x + b.width - 34} y="120" width="22" height="96" rx="3" fill="none" stroke="var(--neon-teal)" strokeWidth="2" />
            )}
          </g>
        ))}
        {neonSigns.map((n) => (
          <g key={n.x}>
            <rect x={n.x} y={n.y} width="104" height="30" rx="4" fill="var(--sign-navy)" />
            <rect x={n.x + 3} y={n.y + 3} width="98" height="24" rx="3" fill="none" stroke={n.colour} strokeWidth="1.5" />
            <text x={n.x + 52} y={n.y + 21} textAnchor="middle" fill={n.colour} stroke={n.colour} strokeWidth="4" filter="url(#glow)" className={styles.neon}>
              {n.word}
            </text>
            <text x={n.x + 52} y={n.y + 21} textAnchor="middle" fill={n.colour} className={styles.neon}>
              {n.word}
            </text>
          </g>
        ))}
        <Taxi x={260} />
        <Taxi x={1080} />
      </Night>
    </>
  );
}

// A double-deck tram under its overhead wire
function Tram() {
  const x = 600;
  return (
    <>
      <rect x={x} y="150" width="280" height="146" rx="10" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="150" width="280" height="146" rx="10" fill="var(--hills)" opacity="0.65" />
        <rect x={x} y="206" width="280" height="12" fill="var(--sign-cream)" opacity="0.9" />
      </Wash>
      <Ink>
        <path d={`M0 110H${TILE}`} className={far} />
        <path d={`M${x + 200} 150L${x + 140} 110`} />
        <rect x={x} y="150" width="280" height="146" rx="10" />
        <path d={`M${x} 206H${x + 280}M${x} 218H${x + 280}`} />
        {/* Windows: a row on each deck */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={x + 14 + i * 44} y="164" width="34" height="30" rx="4" fill="var(--sky)" fillOpacity="0.6" />
            <rect x={x + 14 + i * 44} y="228" width="34" height="34" rx="4" fill="var(--sky)" fillOpacity="0.6" />
          </g>
        ))}
        <path d={`M${x + 30} 296V304M${x + 250} 296V304`} strokeWidth="6" />
      </Ink>
      {/* At night the tram is lit inside: warm windows, glowing */}
      <Night>
        <path
          d={[0, 1, 2, 3, 4, 5].map((i) => `M${x + 14 + i * 44} 164h34v30h-34zM${x + 14 + i * 44} 228h34v34h-34z`).join("")}
          fill="var(--window-light)"
          opacity="0.7"
        />
        <rect x={x} y="160" width="280" height="110" fill="var(--window-light)" filter="url(#glow)" opacity="0.25" />
      </Night>
    </>
  );
}

// Street lamps and a kerbside railing, close to the track
function Kerbside() {
  return (
    <Ink>
      <path d={`M0 290H${TILE}` + verticals(every(80), 290, H)} />
      {every(800, 180).map((x) => (
        <g key={x}>
          <rect x={x} y="40" width="8" height={H - 40} fill="var(--paper)" />
          <path d={`M${x + 4} 46Q${x + 4} 28 ${x - 24} 28`} />
          <rect x={x - 40} y="26" width="20" height="10" rx="3" fill="var(--sign-cream)" />
        </g>
      ))}
      {/* Lit lamps at night */}
      <Night>
        {every(800, 180).map((x) => (
          <circle key={x} cx={x - 30} cy="31" r="16" fill="var(--window-light)" filter="url(#glow)" stroke="none" />
        ))}
      </Night>
    </Ink>
  );
}

export const views = {
  tunnel: [
    { speed: 0, Draw: TunnelBase },
    { speed: 1500, Draw: TunnelWall },
    { speed: 1500, Draw: TunnelLights },
  ],
  hillside: [
    { speed: 40, Draw: HillsideSky },
    { speed: 160, Draw: HillsideSlopes },
    { speed: 420, Draw: HillsideTowers },
    { speed: 1400, Draw: Trackside },
  ],
  harbour: [
    { speed: 40, Draw: HarbourSky },
    { speed: 150, Draw: HarbourWater },
    { speed: 1400, Draw: Promenade },
  ],
  street: [
    { speed: 60, Draw: StreetSky },
    { speed: 320, Draw: Shophouses },
    { speed: 700, Draw: Tram },
    { speed: 1400, Draw: Kerbside },
  ],
};

// One view, placed over the windows. Each layer is its own strip, two tiles
// wide (drawn three times, so drawings that cross a tile's edge carry on
// into the next): sliding it by one tile, half its width, lands on the same
// picture, so it can loop. Its `data-speed` tells the ride how fast to
// slide it.
function WindowViews({ view, style }) {
  return (
    <div className={styles.outside} style={style} aria-hidden="true" data-view={view}>
      {views[view].map(({ speed, Draw }, i) => (
        <div key={i} className={styles.strip} data-speed={speed}>
          <svg viewBox={`0 0 ${TILE * 2} ${H}`} preserveAspectRatio="none" focusable="false">
            {[-TILE, 0, TILE].map((offset) => (
              <g key={offset} transform={`translate(${offset} 0)`}>
                <Draw />
              </g>
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}

// Memoised: React leaves the drawing alone while its view stays the same
export default memo(WindowViews);

// Mosaic joints on the station's tile wall, lined up with the wall seen
// through the doorway (components/art/TrainInterior.js), every 20 units
let stationTiles = "";
for (let x = 10; x <= outsideBox.width; x += 20) stationTiles += `M${x} 0V${H}`;
for (let y = 10; y <= H; y += 20) stationTiles += `M0 ${y}H${outsideBox.width}`;

// The station the train is at (`at`, or null for Wingyan), as the windows
// see it: the tile wall in its colour behind the screen doors' glass. Its
// name is only across the doorway, where it matches the view through the
// open doors and shows in the door windows once they shut. It is one strip,
// in front of the scenery, so it can slide away as the train pulls out, or,
// `arriving`, slide in as it pulls in.
export function StationView({ at, style, arriving = false }) {
  const name = at ? stations.find((s) => s.id === at).name : art.platform.stationName;
  return (
    <div className={styles.outside} style={style} aria-hidden="true">
      <div className={styles.station} data-station-strip={arriving ? "arriving" : "leaving"}>
        <svg viewBox={`0 0 ${outsideBox.width} ${H}`} focusable="false">
          <rect x="0" y="0" width={outsideBox.width} height={H} fill="var(--paper)" />
          <Wash>
            <rect x="0" y="0" width={outsideBox.width} height={H} fill={`var(--tile-${at ?? "wingyan"})`} opacity="0.6" />
          </Wash>
          <Ink className={far}>
            <path d={stationTiles} opacity="0.45" />
            {/* The screen doors' fixed glass panels, and the posts of the
                screen door outside the train doors */}
            <path d={verticals([130, 270, 560, 900, 1190, 1330], 0, H)} />
          </Ink>
          {/* Centred on the doorway, at scene (960, 420) */}
          <text x="730" y="80" textAnchor="middle" className={styles.doorName}>
            {name}
          </text>
        </svg>
      </div>
    </div>
  );
}
