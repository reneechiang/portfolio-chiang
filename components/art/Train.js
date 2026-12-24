import { art } from "@/content/content";
import { Ink, Wash, far } from "./Sketch";
import styles from "./Train.module.css";

// The train seen from the platform, side on: two stainless steel cars joined
// by a gangway, with the cab's rounded nose at the front (the left end, since
// it arrives from the right). Drawn where it stops: the second car's doors
// (#train-doors, with #train-door-left and #train-door-right) line up with
// the platform's screen doors, and the first car has already passed out of
// sight to the left.
//
// Only the band between the platform sign and the platform edge (y 305 to
// 790) shows through the screen doors, so the roof and wheels aren't drawn.
// Each car is drawn from x = 0 and moved into place, because the sketch
// filters only reach a little way past the canvas on either side.

const top = 305;
const bottom = 790;
const carLength = 2480;
const gangway = 40;
// The second car starts just right of the gangway, and the first car ends
// at its left
const secondCar = gangway;
const firstCar = -carLength;

// How far right the train starts, so even its nose is off-screen
export const trainStart = carLength + 1920 + 100;

// Along each car, from its left end: two door pairs, and the windows between
// and around them
const doorPairs = [760, 1660];
const windows = [220, 460, 1180, 1420, 2120];

// Black chevrons down a yellow warning stripe, as on the door pillars inside
function warningChevrons(x) {
  let d = "";
  for (let y = 338; y < 780; y += 16) d += `M${x + 2} ${y}L${x + 6} ${y + 5}L${x + 10} ${y}`;
  return d;
}

// One leaf of a train door, the outside of the leaves in the train interior:
// a steel panel with a riveted rounded window, a rubber seal where the leaves
// meet, and a yellow chevron warning stripe along its outer edge.
function TrainDoorLeaf({ id, x, stripeX, sealX }) {
  const rivets = [];
  for (let y = 424; y <= 608; y += 17) rivets.push(y);
  return (
    <g id={id}>
      <rect x={x} y={330} width={160} height={460} fill="var(--paper)" />
      <Wash>
        <rect x={x} y={330} width={160} height={460} fill="var(--pencil)" opacity="0.14" />
        <rect x={x + 35} y={413} width={90} height={202} rx="14" fill="var(--sky)" opacity="0.45" />
        <rect x={stripeX} y={334} width={12} height={452} fill="var(--platform-yellow)" opacity="0.8" />
      </Wash>
      <rect x={sealX} y={330} width={4} height={460} fill="var(--sign-navy)" opacity="0.5" />
      <Ink>
        <rect x={x} y={330} width={160} height={460} />
        <rect x={x + 27} y={405} width={106} height={218} rx="18" />
        <rect x={x + 35} y={413} width={90} height={202} rx="14" />
        {rivets.map((y) => (
          <g key={y}>
            <circle cx={x + 31} cy={y} r="1.3" />
            <circle cx={x + 129} cy={y} r="1.3" />
          </g>
        ))}
        <path d={warningChevrons(stripeX)} />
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

// The body's outline. The cab's nose curves back at the top and bottom, like
// the rounded fronts of the real trains.
function bodyShape(x, cab) {
  const end = x + carLength;
  if (!cab) return `M${x} ${top}H${end}V${bottom}H${x}Z`;
  return (
    `M${x + 110} ${top}H${end}V${bottom}H${x + 40}` +
    `C${x + 14} ${bottom} ${x} ${bottom - 30} ${x} ${bottom - 90}V${top + 210}` +
    `C${x} ${top + 110} ${x + 40} ${top + 20} ${x + 110} ${top}Z`
  );
}

function Car({ at, cab = false, number, doorIds = false }) {
  const x = 0;
  const body = bodyShape(x, cab);
  // Faint vertical ribs on the stainless steel under the stripe
  let ribs = "";
  for (let rx = x + (cab ? 60 : 20); rx < x + carLength; rx += 26) ribs += `M${rx} 632V${bottom - 4}`;

  const doors = doorPairs.map((d, i) => {
    const ids = doorIds && i === 0;
    const leaves = (
      <>
        <TrainDoorLeaf id={ids ? "train-door-left" : undefined} x={x + d} stripeX={x + d + 4} sealX={x + d + 156} />
        <TrainDoorLeaf
          id={ids ? "train-door-right" : undefined}
          x={x + d + 160}
          stripeX={x + d + 304}
          sealX={x + d + 160}
        />
      </>
    );
    return ids ? (
      <g key={d} id="train-doors">
        {leaves}
      </g>
    ) : (
      <g key={d}>{leaves}</g>
    );
  });

  return (
    <g transform={`translate(${at} 0)`}>
      <path d={body} fill="var(--paper)" />
      <Wash>
        <path d={body} fill="var(--pencil)" opacity="0.14" />
        <rect x={x} y="600" width={carLength} height="22" fill="var(--line-red)" opacity="0.75" />
      </Wash>
      {/* The cab: a dark windscreen raked back with the nose, and a
          headlight in the stripe */}
      {cab && (
        <>
          <Wash>
            <path
              d={`M${x + 30} 392H${x + 190}V542H${x + 8}V470C${x + 8} 430 ${x + 16} 404 ${x + 30} 392Z`}
              fill="var(--sign-navy)"
              opacity="0.7"
            />
          </Wash>
          <circle cx={x + 26} cy="611" r="7" fill="var(--platform-yellow)" />
        </>
      )}
      {windows
        .filter((w) => !(cab && w < 400))
        .map((w) => (
          <Window key={w} x={x + w} />
        ))}
      <Ink>
        <path d={body} />
        <path d={`M${x} 600H${x + carLength}M${x} 622H${x + carLength}`} />
        <path d={ribs} className={far} opacity="0.5" />
        {cab && (
          <>
            <path
              d={`M${x + 30} 392H${x + 190}V542H${x + 8}V470C${x + 8} 430 ${x + 16} 404 ${x + 30} 392Z`}
            />
            <circle cx={x + 26} cy="611" r="7" />
          </>
        )}
      </Ink>
      {doors}
      <text x={x + 1300} y="370" textAnchor="middle" className={styles.carNumber}>
        {number}
      </text>
    </g>
  );
}

export default function Train() {
  const [firstNumber, secondNumber] = art.platform.carNumbers;
  return (
    <g>
      <Car at={firstCar} cab number={firstNumber} />
      {/* The gangway between the cars: dark rubber bellows */}
      <Wash>
        <rect x="0" y={top + 40} width={gangway} height={bottom - top - 40} fill="var(--sign-navy)" opacity="0.75" />
      </Wash>
      <Ink>
        <path d={`M8 ${top + 40}V${bottom}M20 ${top + 40}V${bottom}M32 ${top + 40}V${bottom}`} className={far} />
      </Ink>
      <Car at={secondCar} number={secondNumber} doorIds />
    </g>
  );
}
