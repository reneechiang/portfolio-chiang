"use client";

import { memo } from "react";
import { art } from "@/content/content";
import { Ink, Night, Wash, far, round, seededRandom } from "./Sketch";
import styles from "./StationPlatform.module.css";

// A station's platform, seen from the train doors just after stepping off:
// the ceiling, the back wall in the station's own mosaic tile colour with a
// station map, a help point, benches, a bin, a clock and a hanging exit
// sign, and the terrazzo floor running up to the yellow edge strip at the camera's feet. Drawn on a
// 1920 × 1080 canvas. Every station uses the same drawing; only `id` (which
// sets the tile colour) changes. The station's name is the heading of its
// section, laid over the middle of the wall.
//
// The middle of the wall is kept clear, for the station's section to sit on.
// The avatar stands at #avatar-spot (pass her as `avatar`), near the camera
// and a little left of centre, so the camera can move past her right
// shoulder.

// Where the avatar's feet go, and how big she is drawn there: near the
// camera, so a little bigger than on the starting platform
export const avatarSpot = { x: 760, y: 1064, scale: 1.2 };

// The wall runs from the ceiling's edge to the floor
const wallTop = 190;
const wallBottom = 800;

// Lines running away from the camera meet at this point, at the viewer's eye
// level, which gives the ceiling and floor their depth
const vanish = { x: 960, y: 500 };

// Where a line from (x, y) towards the vanishing point is at height `toY`.
const towards = (x, y, toY) => round(vanish.x + ((x - vanish.x) * (toY - vanish.y)) / (y - vanish.y));

// Mosaic joints on the wall, every 24 units
let tileJoints = "";
for (let x = 0; x <= 1920; x += 24) tileJoints += `M${x} ${wallTop}V${wallBottom}`;
for (let y = wallTop; y <= wallBottom; y += 24) tileJoints += `M0 ${y}H1920`;

// Ceiling slats, spreading out from the wall's top edge as they come
// overhead
let slats = "";
for (let x = -480; x <= 2400; x += 80) slats += `M${x} ${wallTop}L${towards(x, wallTop, 0)} 0`;

// Floor seams: lines running from the wall to the camera, and seams across
// that get further apart as they come closer, busiest near the camera
let seams = "";
for (let x = -960; x <= 2880; x += 160) seams += `M${x} ${wallBottom}L${towards(x, wallBottom, 1080)} 1080`;
[812, 834, 864, 904, 958].forEach((y) => (seams += `M0 ${y}H1920`));

// Terrazzo speckles: more and bigger near the camera
const random = seededRandom(7);
const speckles = Array.from({ length: 260 }, () => {
  const y = wallBottom + 10 + 200 * Math.sqrt(random());
  return {
    x: round(random() * 1920),
    y: round(y),
    r: round(0.7 + ((y - wallBottom) / 240) * 1.8),
    red: random() < 0.2,
  };
});

// The strip lights in the ceiling, running from the wall towards the camera
const lights = [600, 1320].map((x) => {
  const near = (dx) => towards(x + dx, wallTop, 0);
  return `M${x - 14} ${wallTop}L${x + 14} ${wallTop}L${near(14)} 0L${near(-14)} 0Z`;
});

// A steel bench of three perforated seats split by armrests, on two
// pedestal legs, casting a soft shadow on the floor. `x` is its left end.
function Bench({ x, width = 270 }) {
  const seat = width / 3;
  const arms = [0, 1, 2, 3].map((i) => x + i * seat);
  return (
    <g>
      {/* Solid steel under the washes, so the tiles don't show through */}
      <rect x={x} y="640" width={width} height="50" rx="8" fill="var(--paper)" />
      <rect x={x} y="726" width={width} height="30" rx="6" fill="var(--paper)" />
      <rect x={x + 20} y="756" width={width - 40} height="12" fill="var(--paper)" />
      <Wash>
        <rect x={x - 6} y={wallBottom - 2} width={width + 12} height="18" rx="9" fill="var(--pencil)" opacity="0.35" />
        <rect x={x} y="640" width={width} height="50" rx="8" fill="var(--sky)" opacity="0.55" />
        <rect x={x} y="726" width={width} height="30" rx="6" fill="var(--sky)" opacity="0.55" />
        <rect x={x + 20} y="756" width={width - 40} height="12" fill="var(--pencil)" opacity="0.4" />
      </Wash>
      <Ink>
        {/* Backrest, and the seat: its top edge and rounded front lip */}
        <rect x={x} y="640" width={width} height="50" rx="8" />
        <path d={`M${x} 740H${x + width}`} className={far} />
        <rect x={x} y="726" width={width} height="30" rx="6" />
        {/* The gaps between the seats, and the armrests over them */}
        {arms.slice(1, 3).map((ax) => (
          <path key={ax} d={`M${ax} 642V688M${ax} 728V754`} className={far} />
        ))}
        {arms.map((ax) => (
          <path key={ax} d={`M${ax - 6} 704H${ax + 6}M${ax} 690V728`} strokeWidth="2.5" />
        ))}
        {/* The beam under the seats and the two pedestal legs */}
        <rect x={x + 20} y="756" width={width - 40} height="12" />
        {[x + 50, x + width - 50].map((lx) => (
          <path key={lx} d={`M${lx - 8} 768L${lx - 14} ${wallBottom + 6}H${lx + 14}L${lx + 8} 768`} fill="var(--paper)" />
        ))}
      </Ink>
      {/* Rows of perforations, drawn as dotted lines */}
      <path
        d={`M${x + 12} 654H${x + width - 12}M${x + 12} 666H${x + width - 12}M${x + 12} 678H${x + width - 12}M${x + 10} 734H${x + width - 10}`}
        className={styles.holes}
      />
    </g>
  );
}

// A litter bin: a steel drum with a domed lid and a slot in front, split
// into rubbish and recycling. `x` is its middle.
function Bin({ x }) {
  return (
    <g>
      <path d={`M${x - 36} 690Q${x} 662 ${x + 36} 690V804H${x - 36}Z`} fill="var(--paper)" />
      <Wash>
        <rect x={x - 44} y={wallBottom - 2} width="88" height="14" rx="7" fill="var(--pencil)" opacity="0.35" />
        <rect x={x - 36} y="682" width="72" height="122" rx="6" fill="var(--sky)" opacity="0.6" />
        <rect x={x + 2} y="738" width="30" height="8" fill="var(--hills)" opacity="0.9" />
      </Wash>
      <Ink>
        <path d={`M${x - 36} 690Q${x} 662 ${x + 36} 690`} />
        <rect x={x - 36} y="690" width="72" height="114" rx="6" />
        <rect x={x - 26} y="702" width="52" height="16" rx="5" fill="var(--ink)" />
        <path d={`M${x} 724V796`} className={far} />
        <path d={`M${x - 36} 796H${x + 36}`} className={far} />
        {/* A small recycling arrow on the right-hand door */}
        <path d={`M${x + 10} 770L${x + 17} 758L${x + 24} 770Z`} className={far} />
      </Ink>
    </g>
  );
}

// A lit station map on the wall: a navy title band over a simple plan of
// the platform, with the line running across it and a red dot for "you are
// here"
function StationMap({ x, y }) {
  return (
    <g>
      {/* Lit from inside, it glows at night */}
      <Night>
        <rect x={x - 8} y={y - 8} width="276" height="216" fill="var(--sign-cream)" filter="url(#glow)" opacity="0.3" />
      </Night>
      <Wash>
        <rect x={x} y={y} width="260" height="200" fill="var(--sign-cream)" opacity="0.9" />
        <rect x={x + 20} y={y + 70} width="220" height="56" fill="var(--sky)" opacity="0.6" />
      </Wash>
      <Ink>
        <rect x={x - 8} y={y - 8} width="276" height="216" rx="6" />
        <rect x={x} y={y} width="260" height="40" fill="var(--sign-navy)" />
        <rect x={x} y={y} width="260" height="200" />
        {/* The platform, its exits and the stairs */}
        <rect x={x + 20} y={y + 70} width="220" height="56" />
        <path d={`M${x + 20} ${y + 98}H${x + 240}`} stroke="var(--line-red)" strokeWidth="4" />
        <path d={`M${x + 60} ${y + 70}V${y + 54}H${x + 100}V${y + 70}M${x + 170} ${y + 126}V${y + 150}H${x + 210}V${y + 126}`} />
        <path d={`M${x + 174} ${y + 132}H${x + 206}M${x + 174} ${y + 138}H${x + 206}M${x + 174} ${y + 144}H${x + 206}`} className={far} />
        <circle cx={x + 120} cy={y + 112} r="6" fill="var(--line-red)" />
        <path d={`M${x + 20} ${y + 168}H${x + 140}M${x + 20} ${y + 182}H${x + 110}`} className={far} />
      </Ink>
      <text x={x + 16} y={y + 28} className={styles.mapTitle}>
        {art.station.stationMap}
      </text>
    </g>
  );
}

// A help point on the wall: a navy label over a steel panel with a speaker
// grille and a round call button
function HelpPoint({ x, y }) {
  return (
    <g>
      <rect x={x} y={y} width="76" height="130" rx="6" fill="var(--paper)" />
      <Wash>
        <rect x={x} y={y} width="76" height="130" rx="6" fill="var(--sky)" opacity="0.6" />
      </Wash>
      <Ink>
        <rect x={x} y={y} width="76" height="130" rx="6" />
        <rect x={x} y={y} width="76" height="30" rx="6" fill="var(--sign-navy)" />
        <path d={`M${x + 22} ${y + 50}H${x + 54}M${x + 22} ${y + 58}H${x + 54}M${x + 22} ${y + 66}H${x + 54}M${x + 22} ${y + 74}H${x + 54}`} className={far} />
        <circle cx={x + 38} cy={y + 102} r="12" fill="var(--line-red)" />
      </Ink>
      {/* The call button is lit at night */}
      <Night>
        <circle cx={x + 38} cy={y + 102} r="16" fill="var(--line-red)" filter="url(#glow)" />
      </Night>
      <text x={x + 38} y={y + 22} textAnchor="middle" className={styles.help}>
        {art.station.help}
      </text>
    </g>
  );
}

// A wall clock: hands at ten past ten, like a shop display. At night its
// face is lit from behind, with dark hands on it.
function Clock({ x, y }) {
  const hands = `M${x} ${y}L${x - 18} ${y - 12}M${x} ${y}L${x + 22} ${y - 18}`;
  const ticks = `M${x} ${y - 32}V${y - 26}M${x + 32} ${y}H${x + 26}M${x} ${y + 32}V${y + 26}M${x - 32} ${y}H${x - 26}`;
  return (
    <g>
      <Ink>
        <circle cx={x} cy={y} r="44" fill="var(--paper)" />
      </Ink>
      <Night>
        <circle cx={x} cy={y} r="44" fill="var(--window-light)" filter="url(#glow)" opacity="0.5" />
        <circle cx={x} cy={y} r="42" fill="var(--window-light)" />
      </Night>
      <Ink>
        <circle cx={x} cy={y} r="44" />
        <circle cx={x} cy={y} r="36" className={far} />
        <path d={hands} />
        <path d={ticks} />
        <Night>
          <path d={hands + ticks} stroke="var(--sign-navy)" />
        </Night>
      </Ink>
    </g>
  );
}

// The exit sign hanging from the ceiling: a navy box with the exit's letter
// in yellow, the word and an arrow
function ExitSign({ x }) {
  return (
    <g>
      <Ink>
        <path d={`M${x + 40} 60V100M${x + 280} 60V100`} />
        <rect x={x} y="100" width="320" height="76" rx="6" fill="var(--sign-navy)" />
        <rect x={x + 16} y="114" width="48" height="48" rx="4" fill="var(--platform-yellow)" stroke="none" />
        <path
          d={`M${x + 252} 138H${x + 296}M${x + 282} 124L${x + 296} 138L${x + 282} 152`}
          stroke="var(--sign-cream)"
          strokeWidth="3"
        />
      </Ink>
      <text x={x + 40} y="150" textAnchor="middle" className={styles.exitLetter}>
        {art.station.exitLetter}
      </text>
      <text x={x + 84} y="150" className={styles.exit}>
        {art.station.exit}
      </text>
    </g>
  );
}

function StationPlatform({ id, avatar = null }) {
  const tile = `var(--tile-${id})`;

  return (
    <svg viewBox="0 0 1920 1080" className={styles.scene} aria-hidden="true" focusable="false">
      <rect width="1920" height="1080" fill="var(--paper)" />

      {/* Colour washes: the tile wall with a darker band along its foot, the
          ceiling's shade, the floor, and the yellow strip at the platform
          edge */}
      <Wash>
        <rect x="0" y={wallTop} width="1920" height={wallBottom - wallTop} fill={tile} opacity="0.6" />
        <rect x="0" y="726" width="1920" height="74" fill="var(--pencil)" opacity="0.22" />
        <rect x="0" y="0" width="1920" height={wallTop} fill="var(--pencil)" opacity="0.1" />
        <rect x="0" y={wallBottom} width="1920" height="280" fill="var(--pencil)" opacity="0.08" />
        <rect x="0" y="1018" width="1920" height="62" fill="var(--platform-yellow)" opacity="0.85" />
      </Wash>

      {/* The far wall, drawn lighter */}
      <Ink className={far}>
        <path d={tileJoints} opacity="0.4" />
        <path d={slats} opacity="0.6" />
      </Ink>

      {/* At night the strip lights glow and cast pools of light down the
          floor below them */}
      <Night>
        <path d={lights.join("")} fill="var(--window-light)" filter="url(#glow)" opacity="0.8" />
        {[600, 1320].map((x) => (
          <ellipse key={x} cx={x} cy="900" rx="380" ry="90" fill="url(#light-pool)" />
        ))}
      </Night>

      <Ink>
        {/* The ceiling's edge, its strip lights, and the wall's foot */}
        <line x1="0" y1={wallTop} x2="1920" y2={wallTop} />
        <line x1="0" y1={wallTop + 14} x2="1920" y2={wallTop + 14} className={far} />
        {lights.map((d) => (
          <path key={d} d={d} fill="var(--sign-cream)" />
        ))}
        <line x1="0" y1="726" x2="1920" y2="726" />
        <line x1="0" y1={wallBottom} x2="1920" y2={wallBottom} />
        {/* The yellow edge strip, with tactile studs just behind it */}
        <line x1="0" y1="1018" x2="1920" y2="1018" />
        <line x1="0" y1="996" x2="1920" y2="996" className={styles.studs} />
      </Ink>

      <Ink className={far}>
        <path d={seams} />
      </Ink>
      <g stroke="none">
        {speckles.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={s.red ? "var(--line-red)" : "var(--pencil)"}
            opacity="0.45"
          />
        ))}
      </g>

      {/* Station furniture either side of the clear middle of the wall */}
      <StationMap x={210} y={300} />
      <Bench x={200} />
      <ExitSign x={200} />
      <Clock x={1600} y={270} />
      <HelpPoint x={1440} y={380} />
      <Bin x={1478} />
      <Bench x={1560} width={240} />

      <g id="avatar-spot" transform={`translate(${avatarSpot.x} ${avatarSpot.y}) scale(${avatarSpot.scale})`}>
        {avatar}
      </g>
    </svg>
  );
}

// Memoised: a big drawing that only needs redrawing when the station changes
export default memo(StationPlatform);
