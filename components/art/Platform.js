"use client";

import { useLayoutEffect, useRef } from "react";
import { art, stations } from "@/content/content";
import styles from "./Platform.module.css";

// The starting platform, seen straight on: ceiling, signs, glass platform
// screen doors with the track wall (or the train) behind them, and the floor
// markings in front. Drawn on a 1920 × 1080 canvas.
//
// Parts that move later have ids: #train (slides in), #train-doors and
// #screen-doors (open together), #next-train-board (the hanging screen,
// which counts down and shows the time) and #avatar-spot (where the avatar
// stands).

const text = art.platform;
const terminus = stations.at(-1).name;
// The route strip shows the starting stop, then every section station.
const stops = [text.stationName, ...stations.map((s) => s.name)];

// Floor lines run toward this point, which gives the floor its depth. Its
// height is the viewer's eye level: higher makes floor lines more upright.
const vanish = { x: 960, y: 360 };

// Where a floor line through (x, fromY), heading to the vanishing point,
// reaches `toY`. Used for queue lines and floor seams.
function floorX(x, fromY, toY) {
  return vanish.x + ((x - vanish.x) * (toY - vanish.y)) / (fromY - vanish.y);
}

// A tiny seeded random number generator, so the terrazzo speckles land in
// the same places on the server and in the browser.
function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const round = (n) => Math.round(n * 10) / 10;

// Terrazzo speckles: more and bigger near the camera, sparse far away.
const random = seededRandom(42);
const speckles = Array.from({ length: 320 }, () => {
  const y = 840 + 240 * Math.sqrt(random());
  return {
    x: round(random() * 1920),
    y: round(y),
    r: round(0.8 + ((y - 840) / 240) * 1.8),
    red: random() < 0.25,
  };
});

// Mosaic tile joints on the track wall, as one path.
let tileJoints = "";
for (let x = 0; x <= 1920; x += 32) tileJoints += `M${x} 300V790`;
for (let y = 300; y <= 790; y += 32) tileJoints += `M0 ${y}H1920`;

// Ceiling slats spread out toward the top, as they come closer overhead.
let slats = "";
for (let x = 0; x <= 1920; x += 40) {
  slats += `M${x} 150L${round(vanish.x + (x - vanish.x) * 1.25)} 0`;
}

// Floor tile seams, only near the camera where detail is busiest.
let seams = "M0 1000H1920M0 1060H1920";
for (let x = -480; x <= 2400; x += 240) {
  seams += `M${round(floorX(x, 812, 960))} 960L${round(floorX(x, 812, 1080))} 1080`;
}

// Floor markings start just past the yellow strip and stop before the
// tactile paving.
const markTop = 842;
const markBottom = 912;

// A shape on the floor between x1 and x2 at the far edge, widening toward
// the camera like everything on the floor does.
function floorQuad(x1, x2) {
  const near = (x) => round(floorX(x, markTop, markBottom));
  return `M${x1} ${markTop}H${x2}L${near(x2)} ${markBottom}H${near(x1)}Z`;
}

// Orange queue lines, three on each side of the door. Each is a thin,
// tapered strip so it gets wider as it comes closer.
const queueLines = [600, 660, 740, 1180, 1260, 1320].map((x) =>
  floorQuad(x - 2, x + 2),
);

// Dark boarding strips between the queue lines, with chevrons pointing
// toward the door. `x` is the strip's middle at the far edge.
const boardingStrips = [700, 1220].map((x) => ({
  shape: floorQuad(x - 28, x + 28),
  // Each chevron follows the strip's slant. Its wings stay level, because
  // lines parallel to the wall stay horizontal in this view; only the tip
  // shifts along the strip's centre line.
  chevrons: [866, 896].map((y) => {
    const tip = round(floorX(x, markTop, y - 7));
    const base = round(floorX(x, markTop, y + 7));
    return `M${base - 13} ${y + 7}L${tip} ${y - 7}L${base + 13} ${y + 7}`;
  }),
}));

// Watercolour fills sit slightly off their lines, like a wash that misses.
function Wash({ children }) {
  return (
    <g filter="url(#wash)" transform="translate(4 3)">
      {children}
    </g>
  );
}

function Ink({ children, className = "" }) {
  return (
    <g filter="url(#ink)" className={`${styles.ink} ${className}`}>
      {children}
    </g>
  );
}

// A route strip panel: a red line with a dot for each stop. The first stop
// (where the visitor is) is filled in.
function RouteStrip({ x, width }) {
  const gap = (width - 80) / (stops.length - 1);
  return (
    <g>
      <Ink>
        <line
          x1={x + 40}
          y1={262}
          x2={x + width - 40}
          y2={262}
          stroke="var(--line-red)"
          strokeWidth="3"
        />
        {stops.map((name, i) => (
          <circle
            key={name}
            cx={x + 40 + i * gap}
            cy={262}
            r="7"
            fill={i === 0 ? "var(--line-red)" : "var(--paper)"}
            stroke="var(--line-red)"
          />
        ))}
      </Ink>
      {stops.map((name, i) => (
        <text
          key={name}
          x={x + 40 + i * gap}
          y={240}
          textAnchor="middle"
          className={styles.small}
        >
          {name}
        </text>
      ))}
    </g>
  );
}

// One sliding leaf of a platform screen door: a glass panel in a thin frame.
function ScreenDoorLeaf({ id, x }) {
  return (
    <g id={id}>
      <Wash>
        <rect x={x + 14} y={344} width={162} height={432} fill="var(--sky)" opacity="0.2" />
      </Wash>
      <Ink>
        <rect x={x} y={330} width={190} height={460} />
        <rect x={x + 14} y={344} width={162} height={432} className={styles.far} />
        <rect x={x + 24} y={356} width={36} height={20} className={styles.far} />
        <line x1={x + 40} y1={720} x2={x + 120} y2={600} className={styles.far} />
      </Ink>
    </g>
  );
}

// One leaf of the train's own door, with a window and a yellow warning
// stripe along its outer edge.
function TrainDoorLeaf({ id, x, stripeX }) {
  let hatch = "";
  for (let y = 350; y < 780; y += 18) hatch += `M${stripeX} ${y + 10}L${stripeX + 12} ${y}`;
  return (
    <g id={id}>
      <rect x={x} y={330} width={160} height={460} fill="var(--paper)" />
      <Wash>
        <rect x={x} y={330} width={160} height={460} fill="var(--pencil)" opacity="0.12" />
        <rect x={x + 32} y={392} width={96} height={170} rx="10" fill="var(--sky)" opacity="0.45" />
        <rect x={stripeX} y={340} width={12} height={440} fill="var(--platform-yellow)" opacity="0.8" />
      </Wash>
      <Ink>
        <rect x={x} y={330} width={160} height={460} />
        <rect x={x + 32} y={392} width={96} height={170} rx="10" />
        <path d={hatch} />
      </Ink>
    </g>
  );
}

// The middle of the platform sign's panel, and a first guess at the shift
// that centres the sign there, used until the browser can measure it.
const signCenter = 960;
const signShift = -30;

// A fire hose reel cabinet on the column, with a break-glass alarm above.
// Top: a red label band. Middle: a glass door showing the hose coiled on its
// reel, the valve wheel and the nozzle. Bottom: the extinguisher locker.
function FireHoseCabinet() {
  const red = "var(--line-red)";
  return (
    <g>
      <Wash>
        <rect x="58" y="382" width="34" height="34" fill={red} opacity="0.7" />
        <rect x="18" y="440" width="114" height="36" fill={red} opacity="0.85" />
        <rect x="28" y="486" width="94" height="152" fill="var(--sky)" opacity="0.25" />
        <circle cx="75" cy="560" r="40" fill={red} opacity="0.15" />
        <rect x="64" y="672" width="22" height="76" rx="9" fill={red} opacity="0.6" />
      </Wash>
      <Ink>
        {/* Break-glass alarm */}
        <rect x="58" y="382" width="34" height="34" stroke={red} />
        <rect x="66" y="390" width="18" height="18" fill="var(--paper)" stroke={red} />
        {/* Cabinet, label band and the two doors */}
        <rect x="18" y="440" width="114" height="330" stroke={red} />
        <line x1="18" y1="476" x2="132" y2="476" stroke={red} />
        <rect x="28" y="486" width="94" height="152" />
        <rect x="28" y="646" width="94" height="114" />
        <line x1="114" y1="690" x2="114" y2="716" />
        {/* Reel: water pipe into the hub, hose coiled around it */}
        <path d="M36 486V560H67" className={styles.far} />
        <circle cx="75" cy="560" r="8" />
        {[18, 26, 33, 40].map((r) => (
          <circle key={r} cx="75" cy="560" r={r} stroke={red} />
        ))}
        {/* Valve wheel */}
        <circle cx="104" cy="502" r="9" />
        <path d="M95 502H113M104 493V511" className={styles.far} />
        {/* Hose end and nozzle hanging off the reel */}
        <path d="M115 560C118 584 112 600 108 614" stroke={red} />
        <rect x="103" y="614" width="10" height="16" rx="2" />
        {/* Reflection on the glass */}
        <line x1="36" y1="630" x2="60" y2="600" className={styles.far} />
        {/* Extinguisher: body, handle and short hose */}
        <rect x="64" y="672" width="22" height="76" rx="9" stroke={red} />
        <path d="M70 672V664H82V672M82 666C94 670 94 690 88 704" />
      </Ink>
      <text x="75" y="464" textAnchor="middle" className={styles.label}>
        {text.fireHose}
      </text>
    </g>
  );
}

// A small arrow on the floor: "up" points into the train, "down" out of it.
function FloorArrow({ x, y, direction, fill }) {
  const tip = direction === "up" ? -9 : 9;
  return (
    <path
      d={`M${x - 11} ${y - tip}L${x} ${y + tip}L${x + 11} ${y - tip}`}
      fill={fill || "none"}
      stroke="var(--sign-cream)"
      strokeWidth="2.5"
    />
  );
}

// A small warning triangle with an exclamation mark, for the yellow strip.
function WarningTriangle({ x }) {
  return (
    <path d={`M${x - 9} 831L${x} 816L${x + 9} 831ZM${x} 821V826M${x} 828.5V829`} />
  );
}

// A plain train-front pictogram for the platform sign: body, windscreen,
// red stripe with headlights, and rails running out underneath.
function TrainIcon({ x, y }) {
  return (
    <g>
      <rect x={x} y={y} width="44" height="48" rx="12" fill="var(--paper)" />
      <rect x={x + 6} y={y + 8} width="32" height="14" rx="3" fill="var(--sky)" />
      <rect x={x + 2} y={y + 28} width="40" height="6" fill="var(--line-red)" stroke="none" />
      <circle cx={x + 10} cy={y + 40} r="2.5" />
      <circle cx={x + 34} cy={y + 40} r="2.5" />
      <path d={`M${x + 10} ${y + 50}L${x + 3} ${y + 60}M${x + 34} ${y + 50}L${x + 41} ${y + 60}`} />
    </g>
  );
}

// The classic hanging platform screen: a blue header with the weather and
// the clock, the next trains on alternating bands, and a message bar.
function NextTrainScreen() {
  const rows = [56, 96];
  return (
    <g id="next-train-board">
      <rect x="1300" y="14" width="400" height="176" rx="10" fill="var(--sign-navy)" />
      <rect x="1312" y="26" width="376" height="152" fill="var(--paper)" />
      <rect x="1312" y="26" width="376" height="30" fill="var(--gate-blue)" />
      <rect x="1312" y="96" width="376" height="40" fill="var(--sky)" opacity="0.8" />
      <rect x="1312" y="136" width="376" height="42" fill="var(--sign-navy)" />
      <Ink>
        {/* Hangers and the screen's bezel */}
        <path d="M1380 0V14M1620 0V14" />
        <rect x="1300" y="14" width="400" height="176" rx="10" />
        <rect x="1312" y="26" width="376" height="152" />
        {/* Weather: a sun peeking behind a cloud */}
        <circle cx="1332" cy="38" r="6" stroke="var(--platform-yellow)" />
        <path d="M1328 48H1348A5 5 0 0 0 1344 40A6 6 0 0 0 1333 43A3 3 0 0 0 1328 48Z" fill="var(--paper)" stroke="var(--sign-cream)" />
        {rows.map((y) => (
          <circle key={y} cx="1590" cy={y + 20} r="11" fill="var(--gate-blue)" />
        ))}
      </Ink>
      {text.nextTrains.map((due, i) => (
        <g key={due}>
          <text x="1326" y={rows[i] + 28} className={styles.board}>
            {terminus}
          </text>
          <text x="1590" y={rows[i] + 25} textAnchor="middle" className={styles.screenNumber}>
            {text.platformNumber}
          </text>
          <text x="1676" y={rows[i] + 28} textAnchor="end" className={styles.board}>
            {due}
          </text>
        </g>
      ))}
      <text id="board-clock" x="1676" y="48" textAnchor="end" className={styles.clock}>
        {text.clockPlaceholder}
      </text>
      <text x="1500" y="163" textAnchor="middle" className={styles.ticker}>
        {text.mindTheGap}
      </text>
    </g>
  );
}

export default function Platform({ trainIn = false }) {
  const signRef = useRef(null);

  // The destination's width depends on the font, so measure the sign and
  // slide it to the middle of its panel (x = 960). Measure again once the
  // font has loaded, since the fallback font has a different width.
  useLayoutEffect(() => {
    const sign = signRef.current;
    let current = true;
    function center() {
      if (!current) return;
      const box = sign.getBBox();
      const shift = round(signCenter - (box.x + box.width / 2));
      sign.setAttribute("transform", `translate(${shift} 0)`);
    }
    center();
    document.fonts.ready.then(center);
    return () => {
      current = false;
    };
  }, []);

  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      className={styles.scene}
      aria-hidden="true"
      focusable="false"
    >
      {/* Track wall behind the glass: mosaic tiles and the station name. */}
      <g>
        <Wash>
          <rect x="0" y="300" width="1920" height="490" fill="var(--tile-wingyan)" opacity="0.6" />
          <rect x="0" y="740" width="1920" height="50" fill="var(--pencil)" opacity="0.25" />
        </Wash>
        <Ink className={styles.far}>
          <path d={tileJoints} opacity="0.45" />
          <line x1="0" y1="740" x2="1920" y2="740" />
        </Ink>
        {[445, 1475].map((x) => (
          <text key={x} x={x} y="580" textAnchor="middle" className={styles.stationName}>
            {text.stationName}
          </text>
        ))}
      </g>

      {/* The train. Out of sight to the right until it arrives. */}
      <g id="train" transform={trainIn ? undefined : "translate(2100 0)"}>
        <rect x="-40" y="305" width="2000" height="485" fill="var(--paper)" />
        <Wash>
          <rect x="-40" y="305" width="2000" height="485" fill="var(--pencil)" opacity="0.12" />
          {[260, 500, 1220, 1460].map((x) => (
            <rect key={x} x={x} y="392" width="200" height="150" rx="14" fill="var(--sky)" opacity="0.45" />
          ))}
          <rect x="-40" y="600" width="2000" height="22" fill="var(--line-red)" opacity="0.7" />
        </Wash>
        <Ink>
          {[260, 500, 1220, 1460].map((x) => (
            <rect key={x} x={x} y="392" width="200" height="150" rx="14" />
          ))}
          <line x1="-40" y1="600" x2="1960" y2="600" />
          <line x1="-40" y1="622" x2="1960" y2="622" />
          <line x1="140" y1="305" x2="140" y2="790" className={styles.far} />
          <line x1="1780" y1="305" x2="1780" y2="790" className={styles.far} />
        </Ink>
        <g id="train-doors">
          <TrainDoorLeaf id="train-door-left" x={800} stripeX={804} />
          <TrainDoorLeaf id="train-door-right" x={960} stripeX={1104} />
        </g>
      </g>

      {/* Solid parts that hide the wall and train behind them. */}
      <g fill="var(--paper)">
        <rect x="0" y="0" width="1920" height="300" />
        <rect x="0" y="300" width="150" height="510" />
        <rect x="1770" y="300" width="150" height="510" />
        <rect x="740" y="300" width="30" height="490" />
        <rect x="1150" y="300" width="30" height="490" />
        <rect x="770" y="300" width="380" height="30" />
        <rect x="0" y="790" width="1920" height="290" />
      </g>

      {/* Fixed station structure: colour washes, then ink lines. */}
      <Wash>
        <rect x="150" y="300" width="590" height="490" fill="var(--sky)" opacity="0.22" />
        <rect x="1180" y="300" width="590" height="490" fill="var(--sky)" opacity="0.22" />
        <rect x="0" y="790" width="1920" height="22" fill="var(--pencil)" opacity="0.25" />
        <rect x="0" y="812" width="1920" height="268" fill="var(--pencil)" opacity="0.08" />
        <rect x="0" y="812" width="1920" height="24" fill="var(--platform-yellow)" opacity="0.6" />
        <rect x="770" y="842" width="380" height="32" fill="var(--sign-navy)" opacity="0.75" />
        {boardingStrips.map(({ shape }) => (
          <path key={shape} d={shape} fill="var(--sign-navy)" opacity="0.75" />
        ))}
        <rect x="0" y="918" width="1920" height="36" fill="var(--platform-yellow)" opacity="0.35" />
      </Wash>

      <Ink>
        {/* Ceiling slats and the light strip under them */}
        <path d={slats} className={styles.far} opacity="0.6" />
        <line x1="0" y1="150" x2="1920" y2="150" />
        <line x1="0" y1="190" x2="1920" y2="190" />

        {/* Sign band: two route strips with the platform sign between */}
        <rect x="120" y="200" width="560" height="90" />
        <rect x="700" y="200" width="520" height="90" />
        <rect x="1240" y="200" width="560" height="90" />
        <line x1="0" y1="300" x2="1920" y2="300" />

        {/* Glass panels with a joint and a couple of reflection streaks each */}
        <rect x="150" y="300" width="590" height="490" />
        <rect x="1180" y="300" width="590" height="490" />
        <line x1="445" y1="300" x2="445" y2="790" className={styles.far} />
        <line x1="1475" y1="300" x2="1475" y2="790" className={styles.far} />
        <path d="M190 720L330 580M220 760L380 600M1230 700L1350 580M1600 760L1720 640" className={styles.far} />

        {/* Door frame and the door-closing light above it */}
        <rect x="740" y="300" width="440" height="490" />
        <circle cx="960" cy="315" r="6" fill="var(--platform-yellow)" />

        {/* Station columns at the edges */}
        <line x1="150" y1="300" x2="150" y2="810" />
        <line x1="1770" y1="300" x2="1770" y2="810" />

        {/* Platform edge and the grooved threshold plate under the door */}
        <line x1="0" y1="790" x2="1920" y2="790" />
        <path d="M770 795H1150M770 799H1150M770 803H1150M770 807H1150" className={styles.far} />
        <path d="M770 790V812M1150 790V812" />

        {/* Yellow mind-the-gap strip: raised edges, a warning at the door */}
        <line x1="0" y1="812" x2="1920" y2="812" />
        <line x1="0" y1="836" x2="1920" y2="836" />
        <path d="M0 815H1920M0 833H1920" className={styles.far} />
        <WarningTriangle x={862} />
        <WarningTriangle x={1058} />

        {/* Exit strip in front of the door: in at the sides, out in the middle */}
        <rect x="770" y="842" width="380" height="32" />
        <FloorArrow x={810} y={858} direction="up" />
        <FloorArrow x={870} y={858} direction="up" />
        <FloorArrow x={960} y={858} direction="down" fill="var(--hills)" />
        <FloorArrow x={1050} y={858} direction="up" />
        <FloorArrow x={1110} y={858} direction="up" />

        {/* Boarding strips beside the door, chevrons pointing in */}
        {boardingStrips.map(({ shape, chevrons }) => (
          <g key={shape}>
            <path d={shape} />
            {chevrons.map((d) => (
              <path key={d} d={d} stroke="var(--sign-cream)" strokeWidth="2.5" />
            ))}
          </g>
        ))}

        {/* Orange queue lines */}
        {queueLines.map((d) => (
          <path key={d} d={d} fill="var(--queue-orange)" stroke="none" />
        ))}

        {/* Tactile paving: rows of raised studs */}
        <line x1="0" y1="930" x2="1920" y2="930" className={styles.studs} />
        <line x1="7" y1="943" x2="1920" y2="943" className={styles.studs} />

        {/* Floor tile seams and terrazzo speckles */}
        <path d={seams} className={styles.far} />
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

      {/* Sign and floor lettering, kept out of the ink filter so it reads cleanly */}
      <RouteStrip x={120} width={560} />
      <RouteStrip x={1240} width={560} />
      {/* Platform number, arrow and destination, centred on their panel */}
      <g ref={signRef} transform={`translate(${signShift} 0)`}>
        <Ink>
          <TrainIcon x={762} y={216} />
          <circle cx="860" cy="250" r="34" fill="var(--gate-blue)" />
          <path d="M916 250H966M952 238L966 250L952 262" />
        </Ink>
        <text x="860" y="262" textAnchor="middle" className={styles.number}>
          {text.platformNumber}
        </text>
        <text x="986" y="262" className={styles.sign}>
          {text.towards} {terminus}
        </text>
      </g>
      <text x="960" y="830" textAnchor="middle" className={styles.small}>
        {text.mindTheGap}
      </text>
      <FireHoseCabinet />

      <g id="screen-doors">
        <ScreenDoorLeaf id="screen-door-left" x={770} />
        <ScreenDoorLeaf id="screen-door-right" x={960} />
      </g>

      {/* Next-train screen hanging from the ceiling, nearest the camera */}
      <NextTrainScreen />

      {/* Empty for now: the avatar stands here, by the queue lines, with
          her feet at this point. */}
      <g id="avatar-spot" transform="translate(620 1040)" />
    </svg>
  );
}
