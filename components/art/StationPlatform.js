"use client";

import { memo } from "react";
import { art, stations } from "@/content/content";
import { Ink, Wash, far, round, seededRandom } from "./Sketch";
import styles from "./StationPlatform.module.css";

// A station's platform, seen from the train doors just after stepping off:
// the ceiling, the back wall in the station's own mosaic tile colour with its
// name on two navy panels, a bench and a hanging exit sign, and the terrazzo
// floor running up to the yellow edge strip at the camera's feet. Drawn on a
// 1920 × 1080 canvas. Every station uses the same drawing; only `id` (which
// sets the tile colour and the name) changes.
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

// The station's name on a navy panel on the wall, with the line's red band
// under it, as on the real station walls
function NamePanel({ x, name }) {
  return (
    <g>
      <Ink>
        <rect x={x} y="330" width="360" height="110" rx="6" fill="var(--sign-navy)" />
        <rect x={x} y="440" width="360" height="12" fill="var(--line-red)" />
      </Ink>
      <text x={x + 180} y="404" textAnchor="middle" className={styles.name}>
        {name}
      </text>
    </g>
  );
}

// A steel bench against the wall: slatted seat and back, two legs
function Bench({ x }) {
  return (
    <g>
      <Wash>
        <rect x={x} y="690" width="300" height="56" fill="var(--pencil)" opacity="0.25" />
      </Wash>
      <Ink>
        <rect x={x} y="660" width="300" height="40" rx="6" />
        <rect x={x - 10} y="736" width="320" height="16" rx="4" />
        <path d={`M${x + 30} 752V${wallBottom + 14}M${x + 270} 752V${wallBottom + 14}`} />
        <path d={`M${x + 10} 680H${x + 290}M${x} 744H${x + 300}`} className={far} />
      </Ink>
    </g>
  );
}

// A wall clock: hands at ten past ten, like a shop display
function Clock({ x, y }) {
  return (
    <Ink>
      <circle cx={x} cy={y} r="44" fill="var(--paper)" />
      <circle cx={x} cy={y} r="36" className={far} />
      <path d={`M${x} ${y}L${x - 18} ${y - 12}M${x} ${y}L${x + 22} ${y - 18}`} />
      <path d={`M${x} ${y - 32}V${y - 26}M${x + 32} ${y}H${x + 26}M${x} ${y + 32}V${y + 26}M${x - 32} ${y}H${x - 26}`} />
    </Ink>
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
  const name = stations.find((s) => s.id === id).name;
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

      {/* The name either side of the clear middle of the wall */}
      <NamePanel x={190} name={name} />
      <NamePanel x={1370} name={name} />
      <Bench x={220} />
      <Bench x={1400} />
      <Clock x={1550} y={260} />
      <ExitSign x={200} />

      <g id="avatar-spot" transform={`translate(${avatarSpot.x} ${avatarSpot.y}) scale(${avatarSpot.scale})`}>
        {avatar}
      </g>
    </svg>
  );
}

// Memoised: a big drawing that only needs redrawing when the station changes
export default memo(StationPlatform);
