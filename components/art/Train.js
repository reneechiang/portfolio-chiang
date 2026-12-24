import { art } from "@/content/content";
import { Ink, Wash, far } from "./Sketch";
import styles from "./Train.module.css";

// The train seen from the platform, side on: two stainless steel cars joined
// by a gangway, with the cab's rounded nose at the front (the right end,
// since it arrives from the left, heading towards Contact). Drawn where it
// stops: the rear car's doors (#train-doors, with #train-door-left and
// #train-door-right) line up with the platform's screen doors, and the cab
// car has already passed out of sight to the right.
//
// Only the band between the platform sign and the platform edge (y 305 to
// 790) shows through the screen doors, so the roof and wheels aren't drawn.
// Each car is drawn from x = 0 and moved into place, because the sketch
// filters only reach a little way past the canvas on either side.

const top = 305;
const bottom = 790;
const carLength = 2480;
const gangway = 40;
// The rear car starts just right of the platform's left edge, then the
// gangway, then the cab car
const rearCar = gangway;
const cabCar = rearCar + carLength + gangway;
const nose = cabCar + carLength;

// How far left the train starts, so even its nose is off-screen
export const trainStart = -(nose + 100);

// Along each car, from its left end: two door pairs, and the windows between
// and around them
const doorPairs = [760, 1660];
const windows = [220, 460, 1180, 1420, 2120];

// One leaf of a train door, the outside of the leaves in the train interior:
// a steel panel with a riveted rounded window, and a rubber seal where the
// leaves meet. (The yellow warning stripes are only on the inside.) Drawn
// from (0, 0), 160 wide and 460 tall; `sealX` is 0 or 156.
export const trainDoorLeafSize = { width: 160, height: 460 };
export function TrainDoorLeaf({ id, sealX }) {
  const rivets = [];
  for (let y = 94; y <= 278; y += 17) rivets.push(y);
  return (
    <g id={id}>
      <rect x="0" y="0" width="160" height="460" fill="var(--paper)" />
      <Wash>
        <rect x="0" y="0" width="160" height="460" fill="var(--pencil)" opacity="0.14" />
        <rect x="35" y="83" width="90" height="202" rx="14" fill="var(--sky)" opacity="0.45" />
      </Wash>
      <rect x={sealX} y="0" width="4" height="460" fill="var(--sign-navy)" opacity="0.85" />
      <Ink>
        <rect x="0" y="0" width="160" height="460" />
        <rect x="27" y="75" width="106" height="218" rx="18" />
        <rect x="35" y="83" width="90" height="202" rx="14" />
        {rivets.map((y) => (
          <g key={y}>
            <circle cx="31" cy={y} r="1.3" />
            <circle cx="129" cy={y} r="1.3" />
          </g>
        ))}
      </Ink>
    </g>
  );
}

// A blue handle on its strap, hanging from the rail at (x, 409): the same
// rounded triangle as in the train interior, smaller
function Handle({ x }) {
  return (
    <g>
      <rect x={x - 2} y="409" width="4" height="10" rx="1" fill="var(--gate-blue)" />
      <path
        d={`M${x - 2} 419L${x - 9} 432Q${x - 10} 435 ${x - 7} 435H${x + 7}Q${x + 10} 435 ${x + 9} 432L${x + 2} 419Z
            M${x} 423L${x - 5} 432H${x + 5}Z`}
        fill="var(--gate-blue)"
        fillRule="evenodd"
      />
    </g>
  );
}

// A window, with the carriage seen through it as the train interior draws
// it: the steel bench's backrest with one dimpled seat per person, a grab
// pole with its soft red sleeve, and the rail with blue hanging handles.
function Window({ x }) {
  const pole = x + 100;
  let seats = "";
  for (let sx = x + 54; sx < x + 192; sx += 46) seats += `M${sx} 502V536`;
  return (
    <g>
      <Wash>
        <rect x={x} y="392" width="200" height="150" rx="14" fill="var(--sky)" opacity="0.45" />
        <rect x={x + 8} y="498" width="184" height="40" rx="6" fill="var(--pencil)" opacity="0.25" />
      </Wash>
      <Handle x={x + 46} />
      <Handle x={x + 154} />
      {/* The pole: steel, a soft red sleeve, and a flange under the rail */}
      <rect x={pole - 4} y="412" width="8" height="128" fill="var(--paper)" />
      <rect x={pole - 4} y="446" width="8" height="70" fill="var(--line-red)" opacity="0.6" />
      <rect x={pole - 6} y="409" width="12" height="4" rx="1" fill="var(--paper)" />
      <Ink>
        <rect x={x} y="392" width="200" height="150" rx="14" />
        <rect x={x + 8} y="498" width="184" height="40" rx="6" className={far} />
        <path d={seats} className={far} />
        <path d={`M${x + 10} 404H${x + 190}M${x + 10} 409H${x + 190}`} className={far} />
        <rect x={pole - 4} y="412" width="8" height="128" />
        <path d={`M${pole - 4} 446H${pole + 4}M${pole - 4} 516H${pole + 4}`} />
        <rect x={pole - 6} y="409" width="12" height="4" rx="1" />
      </Ink>
      <path d={`M${pole - 2} 414V538`} className={styles.highlight} />
    </g>
  );
}

// The body's outline. The cab's nose (the right end) curves back at the top
// and bottom, like the rounded fronts of the real trains.
function bodyShape(cab) {
  const end = carLength;
  if (!cab) return `M0 ${top}H${end}V${bottom}H0Z`;
  return (
    `M0 ${top}H${end - 110}` +
    `C${end - 40} ${top + 20} ${end} ${top + 110} ${end} ${top + 210}V${bottom - 90}` +
    `C${end} ${bottom - 30} ${end - 14} ${bottom} ${end - 40} ${bottom}H0Z`
  );
}

// The cab's dark windscreen, raked back with the nose
const windscreen = `M${carLength - 30} 392H${carLength - 190}V542H${carLength - 8}V470C${carLength - 8} 430 ${carLength - 16} 404 ${carLength - 30} 392Z`;

// Inside the car, seen through the open doorway (0 to 320 across): the
// doors on the far side, drawn like the ones in the train interior but
// smaller, with the route display above them, red handles on the walls
// beside them, and the floor with its yellow edge.
const farLeaves = [66, 160];
const farTop = 366;
const farBottom = 742;

// Chevrons down one of the far door's narrow warning stripes
function farChevrons(x) {
  let d = "";
  for (let y = farTop + 4; y < farBottom - 4; y += 8) d += `M${x + 1} ${y}L${x + 4} ${y + 4}L${x + 7} ${y}`;
  return d;
}

function FarDoorLeaf({ x }) {
  let rivets = "";
  for (let y = 424; y <= 528; y += 13) rivets += `M${x + 16.5} ${y}h0.1M${x + 77.5} ${y}h0.1`;
  return (
    <g>
      <Wash>
        <rect x={x + 6} y="380" width="82" height="13" rx="2" fill="var(--platform-yellow)" opacity="0.75" />
        <rect x={x + 18} y="416" width="58" height="120" rx="8" fill="var(--sky)" opacity="0.45" />
      </Wash>
      <Ink fine>
        <rect x={x + 6} y="380" width="82" height="13" rx="2" className={far} />
        {/* Mind-the-gap icon and a line of lettering */}
        <circle cx={x + 14} cy="386.5" r="4.5" fill="var(--paper)" />
        <path d={`M${x + 11} 389H${x + 13.5}M${x + 14.5} 389H${x + 17}M${x + 12} 388L${x + 14} 384.5L${x + 16} 386.5`} strokeWidth="1" />
        <path d={`M${x + 22} 386.5H${x + 80}`} className={far} />
        <rect x={x + 13} y="411" width="68" height="130" rx="11" />
        <rect x={x + 18} y="416" width="58" height="120" rx="8" />
        <path d={rivets} strokeLinecap="round" strokeWidth="2.2" />
        {/* No-leaning sticker on the glass */}
        <circle cx={x + 47} cy="434" r="6" fill="var(--paper)" stroke="var(--line-red)" />
        <path d={`M${x + 43} 430L${x + 51} 438`} stroke="var(--line-red)" />
      </Ink>
    </g>
  );
}

function FarWallHandle({ x }) {
  return (
    <g>
      <rect x={x - 2.5} y="456" width="5" height="86" rx="2.5" fill="var(--line-red)" opacity="0.65" stroke="none" />
      <rect x={x - 2.5} y="456" width="5" height="86" rx="2.5" />
      <path d={`M${x} 452V456M${x} 542V546M${x - 4} 452H${x + 4}M${x - 4} 546H${x + 4}`} />
    </g>
  );
}

function Doorway() {
  return (
    <g>
      <rect x="0" y="330" width="320" height="460" fill="var(--paper)" />
      <Wash>
        {/* Dimmer inside the car, the steel doors, and the floor */}
        <rect x="0" y="330" width="320" height="460" fill="var(--pencil)" opacity="0.12" />
        <rect x="66" y={farTop} width="188" height={farBottom - farTop} fill="var(--pencil)" opacity="0.14" />
        <rect x="0" y={farBottom} width="320" height={790 - farBottom} fill="var(--pencil)" opacity="0.28" />
        {/* Yellow warning stripes on the far door's pillars, and the yellow
            edges of both doorways */}
        <rect x="58" y={farTop} width="8" height={farBottom - farTop} fill="var(--platform-yellow)" opacity="0.85" />
        <rect x="254" y={farTop} width="8" height={farBottom - farTop} fill="var(--platform-yellow)" opacity="0.85" />
        <rect x="66" y={farBottom} width="188" height="6" fill="var(--platform-yellow)" opacity="0.8" />
        <rect x="0" y="780" width="320" height="10" fill="var(--platform-yellow)" opacity="0.8" />
        {/* The route display's screen */}
        <rect x="88" y="341" width="144" height="18" rx="4" fill="var(--sky)" opacity="0.4" />
      </Wash>
      {farLeaves.map((x) => (
        <FarDoorLeaf key={x} x={x} />
      ))}
      <Ink fine>
        {/* Ceiling line, the door header and the floor line */}
        <path d={`M0 338H320M40 ${farTop}H280M0 ${farBottom}H320`} className={far} />
        <path d={`M40 338V${farBottom}M280 338V${farBottom}`} className={far} />
        {/* Route display: the red line with its stops */}
        <rect x="84" y="338" width="152" height="24" rx="5" fill="var(--paper)" />
        <rect x="88" y="341" width="144" height="18" rx="4" />
        <path d="M100 351H220" stroke="var(--line-red)" strokeWidth="2.5" />
        {[100, 124, 148, 172, 196, 220].map((cx) => (
          <circle key={cx} cx={cx} cy="351" r="2.6" fill="var(--paper)" stroke="var(--line-red)" />
        ))}
        {/* Door pillars with chevrons, the leaves and the seal between them */}
        <rect x="58" y={farTop} width="8" height={farBottom - farTop} />
        <rect x="254" y={farTop} width="8" height={farBottom - farTop} />
        <path d={farChevrons(58) + farChevrons(254)} strokeWidth="1.2" />
        <rect x="66" y={farTop} width="94" height={farBottom - farTop} />
        <rect x="160" y={farTop} width="94" height={farBottom - farTop} />
        <rect x="158.5" y={farTop} width="3" height={farBottom - farTop} fill="var(--ink)" opacity="0.55" stroke="none" />
        <path d={`M66 ${farBottom + 6}H254`} className={far} />
        {/* Handles on the walls beside the door */}
        <FarWallHandle x={49} />
        <FarWallHandle x={271} />
        {/* No-smoking sticker on the left wall, green exit sign on the right */}
        <circle cx="49" cy="390" r="6" fill="var(--paper)" stroke="var(--line-red)" />
        <path d="M45 386L53 394" stroke="var(--line-red)" />
        <rect x="265" y="383" width="12" height="12" rx="1" fill="var(--hills)" />
        <path d="M268 389H274M272 387L274 389L272 391" stroke="var(--sign-cream)" />
      </Ink>
      {/* A few speckles on the floor */}
      {[
        [30, 760],
        [96, 772],
        [150, 756],
        [214, 768],
        [286, 758],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="1.4" fill="var(--pencil)" opacity="0.5" />
      ))}
    </g>
  );
}

// A door pair set into a recessed frame in the body: the two leaves meet at
// a dark rubber seam, and open by sliding into pockets in the body. Drawn
// from x = 0 and moved into place, so one clip (the doorway) fits every pair.
// `leaves={false}` leaves out the leaves, for a scene that draws them on
// their own layer.
function DoorPair({ x, ids, leaves: showLeaves = true }) {
  const clip = `train-doorway-${x}`;
  const leaves = showLeaves && (
    <>
      <g transform="translate(0 330)">
        <TrainDoorLeaf id={ids ? "train-door-left" : undefined} sealX={156} />
      </g>
      <g transform="translate(160 330)">
        <TrainDoorLeaf id={ids ? "train-door-right" : undefined} sealX={0} />
      </g>
    </>
  );
  return (
    <g transform={`translate(${x} 0)`}>
      <clipPath id={clip}>
        <rect x="0" y="330" width="320" height="460" />
      </clipPath>
      <Wash>
        <rect x={-8} y={322} width={336} height={468} fill="var(--pencil)" opacity="0.35" />
      </Wash>
      <Ink>
        <rect x={-8} y={322} width={336} height={468} />
      </Ink>
      <g clipPath={`url(#${clip})`}>
        <Doorway />
        {ids ? <g id="train-doors">{leaves}</g> : leaves}
      </g>
    </g>
  );
}

function Car({ at, cab = false, number, doorIds = false, doorLeaves = true }) {
  const body = bodyShape(cab);
  // Faint vertical ribs on the stainless steel under the stripe
  let ribs = "";
  for (let rx = 20; rx < carLength - (cab ? 60 : 0); rx += 26) ribs += `M${rx} 632V${bottom - 4}`;

  return (
    <g transform={`translate(${at} 0)`}>
      <path d={body} fill="var(--paper)" />
      <Wash>
        <path d={body} fill="var(--pencil)" opacity="0.14" />
        <rect x="0" y="600" width={carLength} height="22" fill="var(--line-red)" opacity="0.75" />
      </Wash>
      {/* The cab: the windscreen, and a headlight in the stripe */}
      {cab && (
        <>
          <Wash>
            <path d={windscreen} fill="var(--sign-navy)" opacity="0.7" />
          </Wash>
          <circle cx={carLength - 26} cy="611" r="7" fill="var(--platform-yellow)" />
        </>
      )}
      {windows
        .filter((w) => !(cab && w + 200 > carLength - 200))
        .map((w) => (
          <Window key={w} x={w} />
        ))}
      <Ink>
        <path d={body} />
        <path d={`M0 600H${carLength}M0 622H${carLength}`} />
        <path d={ribs} className={far} opacity="0.5" />
        {cab && (
          <>
            <path d={windscreen} />
            <circle cx={carLength - 26} cy="611" r="7" />
          </>
        )}
      </Ink>
      {doorPairs.map((d, i) => (
        <DoorPair key={d} x={d} ids={doorIds && i === 0} leaves={doorLeaves || !(doorIds && i === 0)} />
      ))}
      <text x="1300" y="370" textAnchor="middle" className={styles.carNumber}>
        {number}
      </text>
    </g>
  );
}

// Where the boarding doorway is when the train has stopped, in scene units
export const boardingDoorway = { x: rearCar + doorPairs[0], y: 330, width: 320, height: 460 };

// `boardingLeaves={false}` draws the boarding doorway without its door leaves.
export default function Train({ boardingLeaves = true }) {
  const [rearNumber, cabNumber] = art.platform.carNumbers;
  const gap = rearCar + carLength;
  return (
    <g>
      <Car at={rearCar} number={rearNumber} doorIds doorLeaves={boardingLeaves} />
      {/* The gangway between the cars: dark rubber bellows */}
      <g transform={`translate(${gap} 0)`}>
        <Wash>
          <rect x="0" y={top + 40} width={gangway} height={bottom - top - 40} fill="var(--sign-navy)" opacity="0.75" />
        </Wash>
        <Ink>
          <path d={`M8 ${top + 40}V${bottom}M20 ${top + 40}V${bottom}M32 ${top + 40}V${bottom}`} className={far} />
        </Ink>
      </g>
      <Car at={cabCar} cab number={cabNumber} />
    </g>
  );
}
