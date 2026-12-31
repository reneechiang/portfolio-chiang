import { art, stations } from "@/content/content";
import { TrainIcon } from "./Pictograms";
import { Ink, Night, Wash, far, round, seededRandom } from "./Sketch";
import styles from "./Gate.module.css";

// The open station concourse behind the fare gates, seen straight on: a
// slatted ceiling, a long flat back wall lined with shops and machines, two
// tiled pillars carrying maps, and the terrazzo floor. Gate.js draws the
// gates in front of it, on the same 1920 × 1080 canvas.

const text = art.gate;
const shops = text.shops;
// Station names for the route board: the starting stop, then each section.
const stops = [art.platform.stationName, ...stations.map((s) => s.name)];

// Everything recedes toward this point, at the viewer's eye level.
export const vanish = { x: 960, y: 420 };

// The back wall is drawn full size, about 198 units to a metre, then shrunk
// toward the vanishing point by wallScale, which moves it further away.
// In those full-size units its ceiling line is at y 87, the shop signs at
// 200 and the floor at 681, and it runs from x -480 to 2400.
const wallScale = 2 / 3;
const band = 200;
const floor = 681;
// Where the wall's ceiling and floor lines land on the canvas.
const wallTop = round(vanish.y + (87 - vanish.y) * wallScale);
const wallBottom = round(vanish.y + (floor - vanish.y) * wallScale);

// Ceiling slats spread out toward the top, as they come closer overhead.
const slatSpread = (0 - vanish.y) / (wallTop - vanish.y);
let slats = "";
for (let x = -480; x <= 2400; x += 20) {
  const wx = round(vanish.x + (x - vanish.x) * wallScale);
  slats += `M${wx} ${wallTop}L${round(vanish.x + (wx - vanish.x) * slatSpread)} 0`;
}

// Rows of light strips across the ceiling, either side of the hanging sign.
// Rows closer to the viewer sit higher and look longer and thicker.
const lightStrips = [];
for (const y of [190, 170, 138, 90, 12]) {
  const k = (y - vanish.y) / (wallTop - vanish.y);
  for (const side of [-1, 1]) {
    const inner = round(vanish.x + side * 180 * k);
    const outer = round(vanish.x + side * 560 * k);
    const [x1, x2] = side < 0 ? [outer, inner] : [inner, outer];
    lightStrips.push(`M${x1} ${y}H${x2}V${round(y + 3 * k)}H${x1}Z`);
  }
}

// The shops along the back wall, by their left and right edges in the wall's
// full-size units. At night each is lit warm from inside and spills a pool
// of light onto the floor in front.
const litShops = [
  [-75, 340],
  [340, 690],
  [690, 1240],
  [1240, 1575],
];
const toCanvas = (x) => round(vanish.x + (x - vanish.x) * wallScale);

// Floor tile seams: rows close together far away, wider near the viewer,
// and lines running toward the vanishing point.
let seams = "";
for (const y of [602, 614, 630, 652, 682, 724, 784, 870, 990]) seams += `M0 ${y}H1920`;
for (let x = -1920; x <= 3840; x += 240) {
  const farX = vanish.x + ((x - vanish.x) * (wallBottom - vanish.y)) / (1080 - vanish.y);
  seams += `M${round(farX)} ${wallBottom}L${x} 1080`;
}

const random = seededRandom(7);
// Terrazzo speckles across the whole floor, smaller further away.
const speckles = Array.from({ length: 1100 }, () => {
  const t = random();
  return {
    x: round(random() * 1920),
    y: round(wallBottom + (1080 - wallBottom) * t),
    r: round(0.8 + t * 2.2),
    red: random() < 0.35,
  };
});

// Tactile paving from the back wall, through the middle gate, to the viewer:
// a strip of raised studs that widens as it comes closer.
function pavingX(x, y) {
  return round(vanish.x + ((x - vanish.x) * (y - vanish.y)) / (1080 - vanish.y));
}
const paving = `M${pavingX(910, wallBottom)} ${wallBottom}H${pavingX(1010, wallBottom)}L1010 1080H910Z`;
// Its studs sit on an even grid on the floor: seven columns running toward
// the vanishing point, and rows evenly spaced along the floor, so on screen
// they close up with distance (1 / (y - eye level) steps evenly). Each stud
// is a small square, smaller further away.
const studGap = 100 / 7;
let studs = "";
for (let row = 0.5; ; row++) {
  const y = vanish.y + 1 / (1 / (1080 - vanish.y) + (row * studGap) / (1080 - vanish.y) ** 2);
  const size = (6 * (y - vanish.y)) / (1080 - vanish.y);
  if (y < wallBottom || size < 1.2) break;
  for (let col = 0; col < 7; col++) {
    const x = pavingX(910 + studGap * (col + 0.5), y);
    studs += `M${round(x - size / 2)} ${round(y - size / 2)}h${round(size)}v${round(size)}h${round(-size)}Z`;
  }
}

// A shop's sign band, with what it sells in cream.
function SignBand({ x, width, colour, name }) {
  return (
    <g>
      <Wash>
        <rect x={x} y={band} width={width} height="48" fill={colour} opacity="0.85" />
      </Wash>
      <Ink>
        <rect x={x} y={band} width={width} height="48" />
      </Ink>
      <text x={x + width / 2} y={band + 33} textAnchor="middle" className={styles.shopName}>
        {name}
      </text>
    </g>
  );
}

// A round sign sticking out from the wall at a shop's edge.
function BladeSign({ x, colour, children }) {
  return (
    <g>
      <Ink>
        <path d={`M${x} ${band + 48}V${band + 64}`} />
      </Ink>
      <circle cx={x} cy={band + 90} r="26" fill="var(--paper)" />
      <Wash>
        <circle cx={x} cy={band + 90} r="26" fill={colour} opacity="0.85" />
      </Wash>
      <Ink>
        <circle cx={x} cy={band + 90} r="26" />
        <circle cx={x} cy={band + 90} r="20" className={far} />
      </Ink>
      {children}
    </g>
  );
}

// A shop's open front: a soft wash of its colour behind everything inside.
function ShopFront({ x, width, colour, opacity = 0.3 }) {
  return (
    <Wash>
      <rect x={x} y={band + 52} width={width} height={floor - band - 52} fill={colour} opacity={opacity} />
    </Wash>
  );
}

// A bank kiosk: two cash machines set into a white wall.
function Bank({ x }) {
  return (
    <g>
      <SignBand x={x} width={170} colour="var(--gate-blue)" name={shops.bank} />
      {[x + 12, x + 92].map((mx) => (
        <g key={mx}>
          <Wash>
            <rect x={mx} y="360" width="68" height="321" fill="var(--pencil)" opacity="0.3" />
            <rect x={mx + 10} y="390" width="48" height="40" fill="var(--sky)" />
          </Wash>
          <Ink>
            <rect x={mx} y="360" width="68" height="321" />
            <rect x={mx + 10} y="390" width="48" height="40" />
            <path d={`M${mx + 4} 376H${mx + 64}`} className={far} />
            {/* Keypad and card slot */}
            <path d={`M${mx + 16} 452H${mx + 52}M${mx + 16} 462H${mx + 52}M${mx + 16} 472H${mx + 52}M${mx + 28} 446V478M${mx + 40} 446V478`} className={far} />
            <path d={`M${mx + 22} 496H${mx + 46}`} />
          </Ink>
        </g>
      ))}
    </g>
  );
}

// Pastries for the bakery's glass case, each sitting on the tray line at y.
// A croissant: a golden crescent with the curved lines of its rolled layers.
function Croissant({ x, y }) {
  const shape = `M${x - 17} ${y}Q${x - 15} ${y - 9} ${x - 8} ${y - 11}Q${x} ${y - 15} ${x + 8} ${y - 11}Q${x + 15} ${y - 9} ${x + 17} ${y}Q${x} ${y - 4} ${x - 17} ${y}Z`;
  return (
    <g>
      <path d={shape} fill={colour("queue-orange")} opacity="0.85" />
      <path d={shape} fill="none" className={product} />
      <path
        d={`M${x - 9} ${y - 2}Q${x - 11} ${y - 7} ${x - 8} ${y - 11}M${x} ${y - 3}V${y - 14}M${x + 9} ${y - 2}Q${x + 11} ${y - 7} ${x + 8} ${y - 11}`}
        fill="none"
        className={product}
      />
    </g>
  );
}

// A pineapple bun: a round dome with the crackled sugar crust on top.
function PineappleBun({ x, y }) {
  const dome = `M${x - 15} ${y}Q${x - 15} ${y - 17} ${x} ${y - 17}Q${x + 15} ${y - 17} ${x + 15} ${y}Z`;
  return (
    <g>
      <path d={dome} fill={colour("tile-skills")} />
      <path d={dome} fill="none" className={product} />
      <path
        d={`M${x - 9} ${y - 12}L${x - 3} ${y - 6}M${x - 3} ${y - 16}L${x + 7} ${y - 6}M${x + 5} ${y - 16}L${x + 11} ${y - 10}M${x + 8} ${y - 15}L${x - 2} ${y - 5}M${x} ${y - 16}L${x - 10} ${y - 6}`}
        fill="none"
        className={product}
        opacity="0.6"
      />
    </g>
  );
}

// An egg tart: a fluted pastry shell with the yellow custard on top.
function EggTart({ x, y }) {
  const shell = `M${x - 15} ${y - 9}L${x - 11} ${y}H${x + 11}L${x + 15} ${y - 9}Z`;
  return (
    <g>
      <path d={shell} fill={colour("queue-orange")} opacity="0.75" />
      <ellipse cx={x} cy={y - 9} rx="15" ry="4.5" fill={colour("platform-yellow")} />
      <path d={shell} fill="none" className={product} />
      <ellipse cx={x} cy={y - 9} rx="15" ry="4.5" fill="none" className={product} />
      {/* Flutes around the shell */}
      <path
        d={`M${x - 7} ${y - 7}V${y}M${x} ${y - 7}V${y}M${x + 7} ${y - 7}V${y}`}
        fill="none"
        className={product}
        opacity="0.6"
      />
    </g>
  );
}

const pastries = [PineappleBun, Croissant, EggTart];

// A bakery: a menu board, loaves and buns on three shelves, and a glass case
// of pastries at the front.
function Bakery({ x }) {
  const width = 405;
  return (
    <g>
      <SignBand x={x} width={width} colour="var(--queue-orange)" name={shops.bakery} />
      <ShopFront x={x} width={width} colour="var(--tile-skills)" opacity={0.35} />
      <rect x={x + 110} y="264" width="180" height="40" fill="var(--sign-navy)" />
      <path d={`M${x + 124} 276H${x + 200}M${x + 124} 288H${x + 180}M${x + 222} 276H${x + 274}M${x + 222} 288H${x + 266}`} stroke="var(--sign-cream)" opacity="0.7" />
      {[330, 395, 460].map((y) => (
        <g key={y}>
          <Wash>
            {[30, 110, 190, 270, 350].map((dx) => (
              <rect key={dx} x={x + dx} y={y - 20} width="36" height="18" rx="9" fill="var(--queue-orange)" opacity="0.7" />
            ))}
            {[80, 160, 240, 320].map((dx) => (
              <circle key={dx} cx={x + dx} cy={y - 10} r="10" fill="var(--tile-skills)" />
            ))}
          </Wash>
          <Ink>
            <path d={`M${x + 14} ${y}H${x + width - 14}`} />
            {[30, 110, 190, 270, 350].map((dx) => (
              <g key={dx}>
                <rect x={x + dx} y={y - 20} width="36" height="18" rx="9" />
                {/* Score marks across the top of each loaf */}
                <path d={`M${x + dx + 9} ${y - 17}l6 6M${x + dx + 18} ${y - 17}l6 6M${x + dx + 27} ${y - 17}l5 5`} className={far} />
              </g>
            ))}
            {[80, 160, 240, 320].map((dx) => (
              <circle key={dx} cx={x + dx} cy={y - 10} r="10" />
            ))}
          </Ink>
        </g>
      ))}
      {/* Glass case of pastries, on a counter: pineapple buns, croissants
          and egg tarts on two trays */}
      <Wash>
        <rect x={x + 30} y="510" width="345" height="110" fill="var(--sky)" opacity="0.35" />
      </Wash>
      <Goods>
        {[60, 105, 150, 195, 240, 285, 330].map((dx, i) => {
          const Pastry = pastries[i % 3];
          return <Pastry key={dx} x={x + dx} y={562} />;
        })}
        {[82, 127, 172, 217, 262, 307].map((dx, i) => {
          const Pastry = pastries[(i + 2) % 3];
          return <Pastry key={dx} x={x + dx} y={612} />;
        })}
      </Goods>
      <Ink>
        <rect x={x + 30} y="510" width="345" height="110" rx="6" />
        <path d={`M${x + 30} 570H${x + 375}`} className={far} />
        <path d={`M${x + 46} 526L${x + 70} 510`} className={far} />
        <rect x={x + 20} y="620" width="365" height="61" />
      </Ink>
      <BladeSign x={x} colour="var(--queue-orange)">
        {/* A loaf */}
        <rect x={x - 14} y={band + 83} width="28" height="15" rx="7" fill="var(--sign-cream)" />
      </BladeSign>
    </g>
  );
}

// Shelves, counters and the goods on them are small at this distance, so
// they're drawn with steady lines (`fitting` and `product`) and flat colour,
// not the ink wobble and offset wash, which would blur them.
const fitting = styles.fitting;
const product = styles.product;
const colour = (name) => `var(--${name})`;

// The goods on the shelves are drawn once and shown twice, to match the
// scene's ink and wash: first their colours as a soft wash, then their
// outlines in wobbly ink on top (Gate.module.css hides the other part of
// each copy).
function Goods({ children }) {
  return (
    <g>
      <g filter="url(#wash)" transform="translate(1.5 1)" className={styles.goodsWash}>
        {children}
      </g>
      <g filter="url(#ink)" className={styles.goodsInk}>
        {children}
      </g>
    </g>
  );
}

// A shop counter with a lighter top, standing on the floor.
function Counter({ x, width, children }) {
  return (
    <g>
      <rect x={x} y="494" width={width} height={floor - 494} fill="var(--paper)" />
      <rect x={x} y="494" width={width} height={floor - 494} fill={colour("pencil")} opacity="0.3" />
      <rect x={x - 4} y="486" width={width + 8} height="10" rx="2" fill={colour("pencil")} opacity="0.55" className={fitting} />
      <rect x={x} y="494" width={width} height={floor - 494} fill="none" className={fitting} />
      <path d={`M${x + 8} 520H${x + width - 8}`} className={product} />
      {children}
    </g>
  );
}

// A till on a counter top at y 486: a screen on a short stand, a keypad
// base and a card terminal beside it.
function Register({ x }) {
  return (
    <g>
      <rect x={x} y="474" width="34" height="12" rx="2" fill={colour("pencil")} className={product} />
      <rect x={x + 15} y="462" width="4" height="12" fill={colour("pencil")} className={product} />
      <rect x={x + 1} y="438" width="32" height="24" rx="2" fill={colour("sign-navy")} className={product} />
      <rect x={x + 4} y="441" width="26" height="17" fill={colour("sky")} />
      <rect x={x + 40} y="468" width="12" height="18" rx="2" fill={colour("sign-navy")} className={product} />
      <rect x={x + 42} y="471" width="8" height="5" fill={colour("gate-green")} />
    </g>
  );
}

// A packaged sandwich wedge standing on its crust, its cut face toward us:
// bread with two layers of filling, in a clear plastic box.
const fillings = [
  ["hills", "line-red"],
  ["platform-yellow", "hills"],
  ["tile-about", "hills"],
];
function Sandwich({ x, y, filling }) {
  const w = 30;
  const h = 38;
  // The top of the cut face, dx along from its upright edge
  const top = (dx) => round(y - h * (1 - dx / w));
  const layer = (a, b) => `M${x + a} ${y}V${top(a)}L${x + b} ${top(b)}V${y}Z`;
  return (
    <g>
      <path d={`M${x - 3} ${y}V${y - h - 6}L${x + w + 6} ${y}Z`} fill={colour("sky")} opacity="0.35" />
      <path d={`M${x} ${y}V${y - h}L${x + w} ${y}Z`} fill={colour("sign-cream")} />
      <path d={layer(9, 14)} fill={colour(filling[0])} />
      <path d={layer(14, 19)} fill={colour(filling[1])} />
      {/* Crust along the slanted edge */}
      <path d={`M${x} ${y - h}L${x + w} ${y}`} stroke={colour("queue-orange")} strokeWidth="3" />
      <path d={`M${x} ${y}V${y - h}L${x + w} ${y}Z`} fill="none" className={product} />
      <path d={`M${x - 3} ${y}V${y - h - 6}L${x + w + 6} ${y}`} fill="none" className={product} opacity="0.5" />
    </g>
  );
}

// A sandwich and coffee counter: menu boards, an open chiller of sandwiches,
// and a counter with the coffee machine, cups and the till.
function Cafe({ x }) {
  const width = 340;
  const shelves = [410, 490, 570];
  return (
    <g>
      <SignBand x={x} width={width} colour="var(--tile-about)" name={shops.cafe} />
      <ShopFront x={x} width={width} colour="var(--tile-about)" opacity={0.2} />
      {[20, 125, 230].map((dx) => (
        <g key={dx}>
          <rect x={x + dx} y="264" width="90" height="44" rx="2" fill={colour("sign-navy")} className={fitting} />
          <path d={`M${x + dx + 10} 278H${x + dx + 56}M${x + dx + 10} 288H${x + dx + 50}M${x + dx + 10} 298H${x + dx + 60}`} stroke={colour("sign-cream")} opacity="0.7" />
          <path d={`M${x + dx + 70} 278H${x + dx + 80}M${x + dx + 70} 288H${x + dx + 80}M${x + dx + 70} 298H${x + dx + 80}`} stroke={colour("platform-yellow")} />
        </g>
      ))}
      {/* Open chiller: a lit canopy and three shelves of sandwiches */}
      <rect x={x + 20} y="330" width="150" height="270" fill="var(--paper)" />
      <rect x={x + 20} y="330" width="150" height="270" fill={colour("sky")} opacity="0.3" />
      <rect x={x + 20} y="330" width="150" height="18" fill={colour("tile-about")} />
      <Goods>
        {shelves.map((y, i) =>
          [34, 78, 122].map((dx, j) => (
            <Sandwich key={`${y}-${dx}`} x={x + dx} y={y} filling={fillings[(i + j) % fillings.length]} />
          )),
        )}
      </Goods>
      {shelves.map((y) => (
        <rect key={y} x={x + 22} y={y} width="146" height="6" fill={colour("sign-cream")} className={product} />
      ))}
      <rect x={x + 20} y="330" width="150" height="270" fill="none" className={fitting} />
      <Counter x={x + 182} width={150}>
        {/* Coffee machine with a cup under the spout */}
        <rect x={x + 192} y="428" width="54" height="58" rx="4" fill={colour("pencil")} className={product} />
        <rect x={x + 204} y="448" width="30" height="30" fill={colour("sign-navy")} />
        <path d={`M${x + 214} 486L${x + 216} 474H${x + 224}L${x + 226} 486Z`} fill={colour("sign-cream")} className={product} />
        <rect x={x + 198} y="434" width="16" height="8" rx="2" fill={colour("gate-green")} />
        {/* A stack of cups with lids */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${x + 252} ${486 - i * 12}L${x + 254} ${474 - i * 12}H${x + 266}L${x + 268} ${486 - i * 12}Z`} fill={colour("sign-cream")} className={product} />
        ))}
        <rect x={x + 251} y="446" width="18" height="4" rx="1" fill={colour("ink")} />
        <Register x={x + 278} />
      </Counter>
      <BladeSign x={x + width} colour="var(--tile-about)">
        {/* A cup */}
        <path d={`M${x + width - 9} ${band + 80}H${x + width + 9}L${x + width + 6} ${band + 100}H${x + width - 6}Z`} fill="var(--sign-cream)" />
      </BladeSign>
    </g>
  );
}

// Goods for the convenience store's shelves. Each stands on a shelf at y.
function Bottle({ x, y, fill }) {
  return (
    <g>
      <path d={`M${x} ${y}V${y - 22}Q${x} ${y - 28} ${x + 4} ${y - 30}V${y - 34}H${x + 10}V${y - 30}Q${x + 14} ${y - 28} ${x + 14} ${y - 22}V${y}Z`} fill={fill} opacity="0.85" className={product} />
      <rect x={x + 3} y={y - 38} width="8" height="4" rx="1" fill={colour("ink")} />
      <rect x={x} y={y - 18} width="14" height="8" fill={colour("sign-cream")} className={product} />
    </g>
  );
}

function ChipBag({ x, y, fill }) {
  // A pillow-shaped bag with crimped seams top and bottom and a round window
  let crimp = "";
  for (let dx = 3; dx < 34; dx += 5) crimp += `M${x + dx} ${y - 44}V${y - 40}M${x + dx} ${y - 4}V${y}`;
  return (
    <g>
      <path d={`M${x} ${y}V${y - 44}H${x + 34}V${y}Z`} fill={fill} className={product} />
      <path d={`M${x} ${y - 40}Q${x + 17} ${y - 36} ${x + 34} ${y - 40}M${x} ${y - 4}Q${x + 17} ${y - 8} ${x + 34} ${y - 4}`} fill="none" className={product} />
      <path d={crimp} className={product} />
      <circle cx={x + 17} cy={y - 21} r="8" fill={colour("sign-cream")} className={product} />
      <circle cx={x + 17} cy={y - 21} r="4" fill={colour("platform-yellow")} />
    </g>
  );
}

function CandyJar({ x, y }) {
  const sweets = [["line-red", 7, 8], ["platform-yellow", 15, 6], ["hills", 23, 9], ["gate-blue", 11, 16], ["tile-about", 20, 17]];
  return (
    <g>
      <rect x={x} y={y - 30} width="30" height="30" rx="6" fill={colour("sky")} opacity="0.4" />
      {sweets.map(([c, dx, dy]) => (
        <circle key={c} cx={x + dx} cy={y - dy} r="3.5" fill={colour(c)} />
      ))}
      <rect x={x} y={y - 30} width="30" height="30" rx="6" fill="none" className={product} />
      <rect x={x + 3} y={y - 36} width="24" height="6" rx="2" fill={colour("line-red")} className={product} />
    </g>
  );
}

function ChocolateBars({ x, y }) {
  const wrappers = ["gate-blue", "line-red", "queue-orange"];
  return (
    <g>
      {wrappers.map((c, i) => (
        <g key={c}>
          <rect x={x} y={y - 9 * (i + 1)} width="36" height="9" rx="1" fill={colour(c)} className={product} />
          <rect x={x + 13} y={y - 9 * (i + 1) + 2} width="10" height="5" fill={colour("sign-cream")} />
        </g>
      ))}
    </g>
  );
}

function NoodleCup({ x, y, fill }) {
  return (
    <g>
      <path d={`M${x} ${y - 30}H${x + 26}L${x + 23} ${y}H${x + 3}Z`} fill={colour("sign-cream")} className={product} />
      <path d={`M${x + 1} ${y - 22}H${x + 25}L${x + 24} ${y - 12}H${x + 2}Z`} fill={fill} />
      <rect x={x - 1} y={y - 33} width="28" height="4" rx="1" fill={fill} className={product} />
    </g>
  );
}

// A small drink bottle for the fridge
function FridgeBottle({ x, y, fill }) {
  return (
    <g>
      <path d={`M${x} ${y}V${y - 16}L${x + 2} ${y - 20}V${y - 24}H${x + 6}V${y - 20}L${x + 8} ${y - 16}V${y}Z`} fill={fill} className={product} />
      <rect x={x} y={y - 12} width="8" height="5" fill={colour("sign-cream")} />
    </g>
  );
}

const drinkColours = ["sky", "hills", "line-red", "platform-yellow", "queue-orange", "gate-blue"];
const bagColours = ["line-red", "platform-yellow", "hills", "gate-blue", "queue-orange", "tile-about"];

// A convenience store: one tidy shelving unit with drinks, crisps, sweets
// and cup noodles, a drinks fridge, and the till counter with its round
// "24" sign.
function Store({ x }) {
  const width = 540;
  const left = x + 110;
  const right = x + 385;
  const shelves = [340, 400, 460, 520, 580];
  return (
    <g>
      <SignBand x={x} width={width} colour="var(--hills)" name={shops.store} />
      <ShopFront x={x} width={width} colour="var(--sky)" opacity={0.15} />

      {/* Shelving unit: back panel, side uprights and shelf edges with price strips */}
      <rect x={left} y="276" width={right - left} height="324" fill="var(--paper)" />
      <rect x={left} y="276" width={right - left} height="324" fill={colour("pencil")} opacity="0.15" />
      <rect x={left} y="276" width={right - left} height="16" fill={colour("hills")} className={fitting} />
      <Goods>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Bottle key={i} x={left + 12 + i * 32} y={340} fill={colour(drinkColours[i % drinkColours.length])} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ChipBag key={i} x={left + 10 + i * 43} y={400} fill={colour(bagColours[i])} />
        ))}
        <CandyJar x={left + 10} y={460} />
        <ChocolateBars x={left + 52} y={460} />
        <CandyJar x={left + 100} y={460} />
        <ChocolateBars x={left + 142} y={460} />
        <CandyJar x={left + 190} y={460} />
        <ChocolateBars x={left + 230} y={460} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <NoodleCup key={i} x={left + 10 + i * 37} y={520} fill={colour(bagColours[(i + 2) % bagColours.length])} />
        ))}
      </Goods>
      {shelves.map((y) => (
        <g key={y}>
          <rect x={left} y={y} width={right - left} height="7" fill={colour("sign-cream")} className={fitting} />
          {[30, 110, 190].map((dx) => (
            <rect key={dx} x={left + dx} y={y + 1} width="14" height="5" fill={colour("platform-yellow")} />
          ))}
        </g>
      ))}
      <rect x={left - 6} y="276" width="6" height="324" fill={colour("pencil")} className={fitting} />
      <rect x={right} y="276" width="6" height="324" fill={colour("pencil")} className={fitting} />

      {/* Drinks fridge: three glass doors with handles and rows of bottles */}
      <rect x={x + 404} y="276" width="126" height="344" fill="var(--paper)" />
      <rect x={x + 404} y="276" width="126" height="344" fill={colour("sky")} opacity="0.35" />
      <Goods>
        {[340, 400, 460, 520].map((y, row) =>
          [0, 1, 2].map((door) =>
            [0, 1, 2].map((i) => (
              <FridgeBottle
                key={`${door}-${i}`}
                x={x + 409 + door * 42 + i * 11}
                y={y - 2}
                fill={colour(drinkColours[(door * 3 + i + row) % drinkColours.length])}
              />
            )),
          ),
        )}
      </Goods>
      {[340, 400, 460, 520].map((y) => (
        <path key={y} d={`M${x + 404} ${y}H${x + 530}`} className={fitting} />
      ))}
      <rect x={x + 404} y="276" width="126" height="344" fill="none" className={fitting} />
      <path d={`M${x + 446} 276V620M${x + 488} 276V620`} className={fitting} />
      {[440, 482, 524].map((dx) => (
        <rect key={dx} x={x + dx} y="400" width="3" height="40" rx="1" fill={colour("pencil")} className={product} />
      ))}

      <Counter x={x + 6} width={96}>
        <Register x={x + 12} />
        <Goods>
          <CandyJar x={x + 66} y={486} />
        </Goods>
      </Counter>
      <BladeSign x={x + width} colour="var(--queue-orange)">
        <text x={x + width} y={band + 99} textAnchor="middle" className={styles.badge}>
          {text.storeBadge}
        </text>
      </BladeSign>
    </g>
  );
}

// Goods for the health and beauty shelves. Each stands on a shelf at y.
function PumpBottle({ x, y, fill }) {
  return (
    <g>
      <rect x={x} y={y - 30} width="14" height="30" rx="3" fill={fill} className={product} />
      <path d={`M${x + 5} ${y - 30}V${y - 36}H${x + 9}V${y - 30}M${x + 7} ${y - 36}V${y - 40}H${x + 15}`} fill="none" className={product} />
      <rect x={x + 3} y={y - 20} width="8" height="10" fill={colour("sign-cream")} />
    </g>
  );
}

function Jar({ x, y, fill }) {
  return (
    <g>
      <rect x={x} y={y - 16} width="22" height="16" rx="4" fill={colour("sign-cream")} className={product} />
      <rect x={x - 1} y={y - 22} width="24" height="7" rx="2" fill={fill} className={product} />
    </g>
  );
}

function Tube({ x, y, fill }) {
  // Standing on its cap, widening to the crimped end at the top
  return (
    <g>
      <path d={`M${x + 2} ${y - 6}L${x - 2} ${y - 34}H${x + 14}L${x + 10} ${y - 6}Z`} fill={fill} className={product} />
      <rect x={x + 2} y={y - 6} width="8" height="6" rx="1" fill={colour("ink")} />
      <path d={`M${x - 2} ${y - 31}H${x + 14}`} className={product} />
    </g>
  );
}

function Box({ x, y, fill }) {
  return (
    <g>
      <rect x={x} y={y - 28} width="20" height="28" fill={colour("sign-cream")} className={product} />
      <rect x={x} y={y - 20} width="20" height="9" fill={fill} />
      <rect x={x} y={y - 28} width="20" height="28" fill="none" className={product} />
    </g>
  );
}

function Spray({ x, y, fill }) {
  return (
    <g>
      <rect x={x} y={y - 34} width="12" height="34" rx="2" fill={fill} className={product} />
      <rect x={x + 1} y={y - 40} width="10" height="6" rx="2" fill={colour("sign-cream")} className={product} />
      <path d={`M${x} ${y - 26}H${x + 12}`} className={product} />
    </g>
  );
}

// What stands on each shelf of each bay: a mix of shapes and colours.
const beautyShelves = [
  [[PumpBottle, "tile-about"], [PumpBottle, "sky"], [Spray, "tile-resume"]],
  [[Jar, "hills"], [Tube, "tile-about"], [Jar, "sky"]],
  [[Box, "tile-resume"], [Spray, "hills"], [Box, "line-red"]],
  [[Tube, "sky"], [PumpBottle, "platform-yellow"], [Tube, "tile-resume"]],
];

// A health and beauty shop: wooden shelving in three bays with bottles,
// jars, tubes, boxes and sprays, and the till counter in front.
function Pharmacy({ x }) {
  const width = 320;
  const left = x + 20;
  const bay = 93;
  const shelves = [330, 400, 470, 540];
  return (
    <g>
      <SignBand x={x} width={width} colour="var(--tile-resume)" name={shops.pharmacy} />
      <ShopFront x={x} width={width} colour="var(--tile-skills)" opacity={0.25} />
      <rect x={left} y="266" width={bay * 3} height="334" fill="var(--paper)" />
      <rect x={left} y="266" width={bay * 3} height="334" fill={colour("tile-skills")} opacity="0.45" />
      <Goods>
        {shelves.map((y, row) =>
          [0, 1, 2].map((b) =>
            [0, 1, 2].map((i) => {
              // Each bay starts its row with a different item, for variety
              const [Shape, shade] = beautyShelves[row][(i + b) % 3];
              return <Shape key={`${y}-${b}-${i}`} x={left + b * bay + 14 + i * 26} y={y} fill={colour(shade)} />;
            }),
          ),
        )}
      </Goods>
      {shelves.map((y) => (
        <rect key={y} x={left} y={y} width={bay * 3} height="7" fill={colour("queue-orange")} opacity="0.7" className={fitting} />
      ))}
      <rect x={left} y="266" width={bay * 3} height="334" fill="none" className={fitting} />
      <path d={`M${left + bay} 266V600M${left + bay * 2} 266V600`} className={fitting} />
      <Counter x={x + 100} width={120}>
        <Register x={x + 112} />
        <Goods>
          <PumpBottle x={x + 176} y={486} fill={colour("tile-about")} />
          <Jar x={x + 194} y={486} fill={colour("hills")} />
        </Goods>
      </Counter>
      <BladeSign x={x + width} colour="var(--hills)">
        {/* A plus sign */}
        <path d={`M${x + width} ${band + 78}V${band + 102}M${x + width - 12} ${band + 90}H${x + width + 12}`} stroke="var(--sign-cream)" strokeWidth="6" />
      </BladeSign>
    </g>
  );
}

// A lit map of all the lines on the wall, with the harbour in blue.
function SystemMap({ x }) {
  return (
    <g>
      <rect x={x} y="280" width="200" height="270" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="280" width="200" height="32" fill="var(--sign-navy)" />
        <path d={`M${x} 470Q${x + 60} 440 ${x + 110} 470T${x + 200} 460V550H${x}Z`} fill="var(--sky)" />
      </Wash>
      <Ink>
        <rect x={x} y="280" width="200" height="270" />
        <path d={`M${x + 20} 340Q${x + 80} 360 ${x + 100} 420T${x + 180} 520`} stroke="var(--line-red)" strokeWidth="3" />
        <path d={`M${x + 14} 400H${x + 186}`} stroke="var(--gate-blue)" strokeWidth="3" />
        <path d={`M${x + 140} 330V520`} stroke="var(--hills)" strokeWidth="3" />
        <path d={`M${x + 30} 520L${x + 90} 470L${x + 180} 360`} stroke="var(--platform-yellow)" strokeWidth="3" />
        {[[100, 420], [140, 400], [55, 400]].map(([dx, y]) => (
          <circle key={dx} cx={x + dx} cy={y} r="5" fill="var(--paper)" />
        ))}
      </Ink>
      <text x={x + 100} y="302" textAnchor="middle" className={styles.machineLabel}>
        {text.systemMap}
      </text>
    </g>
  );
}

// A ticket machine: header sign, a route map screen, a touch screen and the
// coin and note slots.
function TicketMachine({ x }) {
  return (
    <g>
      <rect x={x} y="378" width="178" height="303" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="378" width="178" height="303" fill="var(--pencil)" opacity="0.35" />
        <rect x={x + 14} y="428" width="150" height="78" fill="var(--sky)" />
        <rect x={x + 118} y="522" width="44" height="40" fill="var(--sign-navy)" />
      </Wash>
      <rect x={x} y="378" width="178" height="34" fill="var(--sign-navy)" />
      <rect x={x + 10} y="385" width="22" height="20" rx="2" fill="var(--line-red)" />
      <path d={`M${x + 21} 389V400M${x + 16} 396L${x + 21} 401L${x + 26} 396`} fill="none" stroke="var(--sign-cream)" strokeWidth="2" />
      <text x={x + 42} y="401" className={styles.machineLabel}>
        {text.tickets}
      </text>
      <Ink>
        <rect x={x} y="378" width="178" height="303" />
        <rect x={x + 14} y="428" width="150" height="78" />
        {/* Coloured lines on the route map screen */}
        <path d={`M${x + 22} 490Q${x + 60} 450 ${x + 100} 470T${x + 158} 440`} stroke="var(--line-red)" />
        <path d={`M${x + 24} 460H${x + 156}`} stroke="var(--gate-blue)" />
        <path d={`M${x + 70} 436V500`} stroke="var(--hills)" />
        <rect x={x + 118} y="522" width="44" height="40" />
        <rect x={x + 24} y="530" width="30" height="12" fill="var(--platform-yellow)" />
        <path d={`M${x + 64} 536H${x + 100}M${x + 30} 580H${x + 80}`} />
      </Ink>
    </g>
  );
}

// An add-value machine: a screen, a yellow card reader and a note slot.
function AddValueMachine({ x }) {
  return (
    <g>
      <rect x={x} y="420" width="100" height="261" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="420" width="100" height="261" fill="var(--pencil)" opacity="0.35" />
        <rect x={x + 16} y="462" width="68" height="46" fill="var(--sky)" />
        <rect x={x + 24} y="524" width="52" height="30" rx="4" fill="var(--platform-yellow)" />
      </Wash>
      <rect x={x} y="420" width="100" height="28" fill="var(--sign-navy)" />
      <text x={x + 50} y="439" textAnchor="middle" className={styles.machineLabel}>
        {text.addValue}
      </text>
      <Ink>
        <rect x={x} y="420" width="100" height="261" />
        <rect x={x + 16} y="462" width="68" height="46" />
        <rect x={x + 24} y="524" width="52" height="30" rx="4" />
        <path d={`M${x + 30} 572H${x + 70}`} />
      </Ink>
    </g>
  );
}

// The back wall, in its full-size units: a white soffit with downlights,
// then the shops and machines side by side.
function BackWall() {
  return (
    <g>
      <rect x="-480" y="87" width="2880" height={floor - 87} fill="var(--paper)" />
      <Wash>
        <rect x="-480" y="87" width="2880" height={band - 87} fill="var(--pencil)" opacity="0.12" />
      </Wash>
      <Ink>
        <path d={`M-480 ${band}H2400`} className={far} />
        {[-400, -160, 120, 400, 700, 960, 1220, 1520, 1820, 2120, 2340].map((x) => (
          <circle key={x} cx={x} cy={band - 16} r="7" className={far} />
        ))}
      </Ink>
      {/* Warm light inside each shop at night */}
      <Night>
        {litShops.map(([x1, x2]) => (
          <ellipse key={x1} cx={(x1 + x2) / 2} cy="470" rx={(x2 - x1) * 0.6} ry="300" fill="url(#light-pool)" />
        ))}
      </Night>
      <Bank x={-480} />
      <Bakery x={-75} />
      <Cafe x={340} />
      <Store x={690} />
      <Pharmacy x={1240} />
      <TicketMachine x={1575} />
      <AddValueMachine x={1765} />
      <AddValueMachine x={1875} />
      {/* Past the right pillar */}
      <SystemMap x={2225} />
      <Wash>
        <rect x="-480" y={floor - 12} width="2880" height="12" fill="var(--ink)" opacity="0.5" />
      </Wash>
    </g>
  );
}

// A square pillar clad in mosaic tiles, standing on the floor partway
// between the gates and the wall. We see its front and the side that faces
// the middle of the view.
const pillarBottom = 739;
function Pillar({ x, children }) {
  const width = 145;
  const edge = x + width < vanish.x ? x + width : x;
  const sideX = round(edge + (vanish.x - edge) * 0.08);
  const sideBottom = round(pillarBottom - (pillarBottom - vanish.y) * 0.08);
  const side = `M${edge} 0H${sideX}V${sideBottom}L${edge} ${pillarBottom}Z`;
  let tiles = "";
  for (let tx = x + 14.5; tx < x + width; tx += 14.5) tiles += `M${tx} 0V${pillarBottom}`;
  for (let ty = 14.5; ty < pillarBottom; ty += 14.5) tiles += `M${x} ${ty}H${x + width}`;
  // The same tiles on the side: rows slope toward the vanishing point, and
  // the columns grow narrower as the side recedes.
  for (const t of [0.3, 0.56, 0.8]) {
    const tx = round(edge + (sideX - edge) * t);
    tiles += `M${tx} 0V${round(pillarBottom + (sideBottom - pillarBottom) * t)}`;
  }
  for (let ty = 14.5; ty < pillarBottom; ty += 14.5) {
    tiles += `M${edge} ${ty}L${sideX} ${round(ty + (vanish.y - ty) * 0.08)}`;
  }
  return (
    <g>
      <path d={side} fill="var(--paper)" />
      <rect x={x} y="0" width={width} height={pillarBottom} fill="var(--paper)" />
      <Wash>
        <path d={side} fill="var(--tile-wingyan)" />
        <rect x={x} y="0" width={width} height={pillarBottom} fill="var(--tile-wingyan)" opacity="0.8" />
      </Wash>
      <Ink className={far}>
        <path d={tiles} opacity="0.4" />
      </Ink>
      <Ink>
        <path d={side} />
        <rect x={x} y="0" width={width} height={pillarBottom} />
      </Ink>
      {children}
    </g>
  );
}

// The station map on the left pillar: a navy header over a simple street
// map, the line in red, and a dot for "you are here".
function StationMap({ x }) {
  return (
    <g>
      <rect x={x} y="214" width="115" height="200" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="214" width="115" height="26" fill="var(--sign-navy)" />
        <rect x={x + 14} y="256" width="32" height="40" fill="var(--hills)" opacity="0.6" />
        <rect x={x + 64} y="330" width="38" height="54" fill="var(--sky)" />
      </Wash>
      <Ink>
        <rect x={x} y="214" width="115" height="200" />
        <path d={`M${x + 8} 312H${x + 107}M${x + 8} 360H${x + 107}M${x + 54} 246V408M${x + 88} 246V408`} className={far} />
        <path d={`M${x + 10} 400L${x + 54} 330L${x + 105} 320`} stroke="var(--line-red)" strokeWidth="3" />
        <circle cx={x + 54} cy="330" r="6" fill="var(--line-red)" />
      </Ink>
      <text x={x + 57} y="232" textAnchor="middle" className={styles.boardTitle}>
        {text.stationMap}
      </text>
    </g>
  );
}

// The route board on the right pillar: the line running down the board with
// a stop and name for each station.
function RouteBoard({ x }) {
  const top = 250;
  const gap = 32;
  return (
    <g>
      <rect x={x} y="206" width="115" height="270" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="206" width="115" height="26" fill="var(--sign-navy)" />
      </Wash>
      <Ink>
        <rect x={x} y="206" width="115" height="270" />
        <path d={`M${x + 22} ${top}V${top + gap * (stops.length - 1)}`} stroke="var(--line-red)" strokeWidth="4" />
        {stops.map((name, i) => (
          <circle key={name} cx={x + 22} cy={top + i * gap} r="5" fill="var(--paper)" />
        ))}
      </Ink>
      <text x={x + 57} y="224" textAnchor="middle" className={styles.boardTitle}>
        {text.sign}
      </text>
      {stops.map((name, i) => (
        <text key={name} x={x + 34} y={top + i * gap + 4} className={styles.boardStop}>
          {name}
        </text>
      ))}
    </g>
  );
}

// Arrows and pictograms for the hanging sign, in cream on navy.
function Arrow({ x, y, angle }) {
  return (
    <path
      d={`M${x} ${y - 24}V${y + 18}M${x - 16} ${y + 4}L${x} ${y + 20}L${x + 16} ${y + 4}`}
      transform={`rotate(${angle} ${x} ${y})`}
      fill="none"
      stroke="var(--sign-cream)"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

// A person riding an escalator, and a person climbing stairs.
function EscalatorIcon({ x, y }) {
  return (
    <g fill="none" stroke="var(--sign-cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x} ${y + 24}H${x + 10}L${x + 36} ${y}H${x + 46}`} />
      <circle cx={x + 20} cy={y - 4} r="4" fill="var(--sign-cream)" />
      <path d={`M${x + 20} ${y + 2}V${y + 14}`} />
    </g>
  );
}

function StairsIcon({ x, y }) {
  return (
    <g fill="none" stroke="var(--sign-cream)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x} ${y + 24}H${x + 12}V${y + 14}H${x + 24}V${y + 4}H${x + 36}V${y - 6}`} />
      <circle cx={x + 14} cy={y - 10} r="4" fill="var(--sign-cream)" />
      <path d={`M${x + 14} ${y - 4}L${x + 18} ${y + 6}M${x + 18} ${y + 6}L${x + 12} ${y + 12}M${x + 18} ${y + 6}L${x + 24} ${y + 4}`} />
    </g>
  );
}

// A lift: a person inside the car, with up and down arrows beside it.
function ElevatorIcon({ x, y }) {
  return (
    <g fill="var(--sign-cream)" stroke="var(--sign-cream)" strokeLinecap="round" strokeLinejoin="round">
      <rect x={x} y={y} width="26" height="40" rx="2" fill="none" strokeWidth="4" />
      <circle cx={x + 13} cy={y + 11} r="4" stroke="none" />
      <path d={`M${x + 13} ${y + 17}V${y + 31}M${x + 8} ${y + 22}H${x + 18}`} fill="none" strokeWidth="4" />
      <path d={`M${x + 33} ${y + 16}L${x + 39} ${y + 8}L${x + 45} ${y + 16}ZM${x + 33} ${y + 24}L${x + 39} ${y + 32}L${x + 45} ${y + 24}Z`} strokeWidth="1" />
    </g>
  );
}

// The two-row sign hanging over the gates: the way to the trains on top,
// the way out below. Each row is centred on the sign; the top row is the
// wider one, so it sets the sign's width.
const signText = 250; // about how wide the line's name is at 40px
const signRow = 40 + 24 + 44 + 24 + 68 + 24 + signText;
const signLeft = round(vanish.x - signRow / 2);
// Arrow, exit and its letter, escalator, stairs and lift
const exitRow = 40 + 24 + 100 + 8 + 50 + 30 + 46 + 24 + 36 + 24 + 46;
const exitLeft = round(vanish.x - exitRow / 2);
function HangingSign() {
  const x = signLeft;
  const b = exitLeft;
  return (
    <g>
      <Ink>
        <path d={`M${x + 40} 0V14M${x + signRow - 40} 0V14`} />
      </Ink>
      <rect x={x - 36} y="14" width={signRow + 72} height="172" rx="6" fill="var(--pencil)" />
      <rect x={x - 28} y="22" width={signRow + 56} height="76" fill="var(--sign-navy)" />
      <rect x={x - 28} y="104" width={signRow + 56} height="74" fill="var(--sign-navy)" />
      <Arrow x={x + 20} y={60} angle={0} />
      {/* The same train and number circle as the platform sign */}
      <TrainIcon x={x + 64} y={30} rails="var(--sign-cream)" />
      <Ink>
        <circle cx={x + 166} cy="60" r="34" fill="var(--gate-blue)" />
      </Ink>
      <text x={x + 166} y="73" textAnchor="middle" className={styles.lineNumber}>
        {art.platform.platformNumber}
      </text>
      <text x={x + 224} y="74" className={styles.sign}>
        {text.sign}
      </text>
      <Arrow x={b + 20} y={141} angle={90} />
      <rect x={b + 64} y="112" width="100" height="58" fill="var(--gate-green)" />
      <text x={b + 114} y="150" textAnchor="middle" className={styles.exitLarge}>
        {text.exit}
      </text>
      <rect x={b + 172} y="116" width="50" height="50" fill="var(--sign-cream)" />
      <text x={b + 197} y="153" textAnchor="middle" className={styles.exitLetterLarge}>
        {text.exitLetter}
      </text>
      <EscalatorIcon x={b + 252} y={132} />
      <StairsIcon x={b + 322} y={138} />
      <ElevatorIcon x={b + 382} y={121} />
      <Ink>
        <rect x={x - 36} y="14" width={signRow + 72} height="172" rx="6" />
      </Ink>
    </g>
  );
}

export default function Concourse() {
  return (
    <g>
      {/* Ceiling: slats and rows of light strips */}
      <rect x="0" y="0" width="1920" height={wallTop} fill="var(--paper)" />
      <Wash>
        <rect x="0" y="0" width="1920" height={wallTop} fill="var(--pencil)" opacity="0.2" />
      </Wash>
      <Ink className={far}>
        <path d={slats} opacity="0.45" />
      </Ink>
      {/* At night the strips glow; one blurred shape for all of them */}
      <Night>
        <path d={lightStrips.join("")} fill="var(--window-light)" filter="url(#glow)" opacity="0.9" />
      </Night>
      {lightStrips.map((d) => (
        <path key={d} d={d} fill="var(--sign-cream)" />
      ))}
      <Ink>
        {lightStrips.map((d) => (
          <path key={d} d={d} />
        ))}
      </Ink>

      {/* The back wall, moved away from the viewer */}
      <g transform={`translate(${vanish.x} ${vanish.y}) scale(${wallScale}) translate(${-vanish.x} ${-vanish.y})`}>
        <BackWall />
      </g>

      {/* Floor: warm terrazzo with speckles, seams and tactile paving */}
      <rect x="0" y={wallBottom} width="1920" height={1080 - wallBottom} fill="var(--paper)" />
      <Wash>
        <rect x="0" y={wallBottom} width="1920" height={1080 - wallBottom} fill="var(--terrazzo)" opacity="0.6" />
      </Wash>
      {speckles.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill={s.red ? "var(--line-red)" : "var(--pencil)"}
          opacity={s.red ? 0.35 : 0.5}
        />
      ))}
      <Night>
        {litShops.map(([x1, x2]) => (
          <ellipse
            key={x1}
            cx={(toCanvas(x1) + toCanvas(x2)) / 2}
            cy={wallBottom + 14}
            rx={(toCanvas(x2) - toCanvas(x1)) * 0.6}
            ry="44"
            fill="url(#light-pool)"
          />
        ))}
      </Night>
      <Ink className={far}>
        <path d={seams} opacity="0.5" />
        <line x1="0" y1={wallBottom} x2="1920" y2={wallBottom} />
      </Ink>
      {/* Solid, so the floor seams don't show through */}
      <path d={paving} fill="var(--paper)" />
      <path d={paving} fill="var(--pencil)" opacity="0.4" />
      <path d={studs} fill="var(--ink)" opacity="0.45" />
      <Ink>
        <path d={paving} />
      </Ink>

      {/* Pillars, then the sign hanging nearer still */}
      <Pillar x={120}>
        <StationMap x={135} />
      </Pillar>
      <Pillar x={1655}>
        <RouteBoard x={1670} />
      </Pillar>
      <HangingSign />
    </g>
  );
}
