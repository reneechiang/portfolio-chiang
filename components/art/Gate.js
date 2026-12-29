import { memo } from "react";
import Concourse, { vanish } from "./Concourse";
import { Ink, Night, Wash, far, round } from "./Sketch";
import styles from "./Gate.module.css";

// The fare gates, seen from the passenger side: a row of gate cabinets with
// yellow swing paddles, in front of the station concourse (Concourse.js).
// Drawn on a 1920 × 1080 canvas, with the middle gate straight ahead.
//
// Parts that move later have ids: #gate-reader and #gate-reader-light (the
// card reader for the middle gate, and the light above it that flashes),
// #gate-reader-glow (the soft green glow behind the reader that marks it as
// the one to use), and #gate-paddle-left and #gate-paddle-right (they swing
// open). The Wingyan card is not part of the art: the gate screen lays it
// on top as a button.

// Where (x, y) on the front of the gates lands `depth` of the way to the
// vanishing point's distance: 1 is the front, smaller is further away.
function at(x, y, depth) {
  return [round(vanish.x + (x - vanish.x) * depth), round(vanish.y + (y - vanish.y) * depth)];
}

// Gate cabinets, by the x of their front face. Each is 170 wide, and the
// middle one in front of the viewer is between the cabinets at 600 and 1150.
const cabinets = [70, 600, 1150, 1680];
const cabinetWidth = 170;
const front = { top: 560, bottom: 1000 };
// How far back the cabinets reach, and where the paddles sit along them.
const backDepth = 0.72;
const paddleDepth = 0.88;

// The side of a cabinet that faces the middle of the view, and its top.
function cabinetBody(x) {
  const x2 = x + cabinetWidth;
  // Left of the middle we see a cabinet's right side, and the other way round.
  const edge = x2 < vanish.x ? x2 : x;
  const [backEdge, backTop] = at(edge, front.top, backDepth);
  const [, backBottom] = at(edge, front.bottom, backDepth);
  const [backX1] = at(x, front.top, backDepth);
  const [backX2] = at(x2, front.top, backDepth);
  // A point on the side, `t` of the way back and at height y on the front.
  const side = (t, y) => {
    const depth = 1 - (1 - backDepth) * t;
    return at(edge, y, depth).join(" ");
  };
  return {
    side: `M${edge} ${front.top}L${backEdge} ${backTop}V${backBottom}L${edge} ${front.bottom}Z`,
    top: `M${x} ${front.top}H${x2}L${backX2} ${backTop}H${backX1}Z`,
    // The yellow band under the top, running back along the side
    band: `M${edge} ${front.top + 56}L${side(1, front.top + 56)}`,
    // Two dark slots in the stainless steel, like the real gates
    slots: [700, 780].map((y) => `M${side(0.25, y)}L${side(0.75, y)}`).join(""),
    seam: `M${side(0.5, front.top)}L${side(0.5, front.bottom)}`,
  };
}

// A pair of yellow swing paddles across the aisle between two cabinets,
// meeting in the middle. `ids` marks the middle gate's pair, which opens.
function Paddles({ left, right, ids = false }) {
  const [hingeLeft, top] = at(left, 720, paddleDepth);
  const [hingeRight, bottom] = at(right, 900, paddleDepth);
  const middle = (hingeLeft + hingeRight) / 2;
  const height = bottom - top;
  const paddle = (x, width, id, origin) => (
    <g id={ids ? id : undefined} className={ids ? origin : undefined}>
      <Wash>
        <rect x={x} y={top} width={width} height={height} rx="16" fill="var(--sky)" opacity="0.3" />
      </Wash>
      <rect
        x={x + 7}
        y={top + 7}
        width={width - 14}
        height={height - 14}
        rx="12"
        fill="none"
        stroke="var(--platform-yellow)"
        strokeWidth="14"
      />
      <Ink>
        <rect x={x} y={top} width={width} height={height} rx="16" />
        <rect x={x + 14} y={top + 14} width={width - 28} height={height - 28} rx="6" className={far} />
      </Ink>
    </g>
  );
  return (
    <g>
      {paddle(hingeLeft, middle - hingeLeft - 3, "gate-paddle-left", styles.hingeLeft)}
      {paddle(middle + 3, hingeRight - middle - 3, "gate-paddle-right", styles.hingeRight)}
    </g>
  );
}

// The face of a cabinet toward the viewer: the passenger display, the yellow
// band, the card reader with its light, and the entry panel. `main` is the
// gate in front of the viewer: its reader gets the ids and a glow, and its
// panel shows a green arrow into the aisle. The others show a red cross,
// as closed gates do, so only one reader looks usable.
function CabinetFront({ x, main = false }) {
  const x2 = x + cabinetWidth;
  // The arrow panel's arrow, pointing down and to the left
  const ax = x + 85;
  const ay = 812;
  const arrow = `M${ax + 22} ${ay - 30}L${ax - 12} ${ay + 4}M${ax - 18} ${ay - 18}V${ay + 10}H${ax + 10}`;
  const cross = `M${ax - 22} ${ay - 32}L${ax + 22} ${ay + 12}M${ax + 22} ${ay - 32}L${ax - 22} ${ay + 12}`;
  return (
    <g>
      <rect x={x} y={front.top} width={cabinetWidth} height={front.bottom - front.top} fill="var(--paper)" />
      <Wash>
        <rect x={x} y={front.top} width={cabinetWidth} height={front.bottom - front.top} fill="var(--gate-blue)" opacity="0.75" />
        <rect x={x + 45} y={574} width={80} height={32} fill="var(--sign-navy)" opacity="0.9" />
        <rect x={x} y={612} width={cabinetWidth} height={10} fill="var(--platform-yellow)" />
        <rect x={x + 45} y={762} width={80} height={80} fill="var(--sign-navy)" />
        <rect x={x} y={982} width={cabinetWidth} height={18} fill="var(--pencil)" opacity="0.6" />
      </Wash>
      {/* At night the closed gates' readers glow yellow; the open gate's
          reader has its own green glow */}
      {!main && (
        <Night>
          <rect x={x + 22} y={646} width={126} height={90} rx="14" fill="var(--platform-yellow)" filter="url(#glow)" opacity="0.75" />
        </Night>
      )}
      {main && (
        <rect
          id="gate-reader-glow"
          x={x + 8}
          y={622}
          width={154}
          height={124}
          rx="24"
          fill="var(--gate-green)"
          filter="url(#glow)"
          opacity="0.4"
        />
      )}
      <g id={main ? "gate-reader" : undefined}>
        <rect
          id={main ? "gate-reader-light" : undefined}
          x={x + 50}
          y={636}
          width={70}
          height={7}
          rx="3"
          fill="var(--sky)"
        />
        <Wash>
          <rect x={x + 28} y={652} width={114} height={78} rx="10" fill="var(--sky)" />
        </Wash>
        <Night>
          <rect x={x + 28} y={652} width={114} height={78} rx="10" fill="var(--platform-yellow)" opacity="0.3" />
        </Night>
        <Ink>
          <rect x={x + 28} y={652} width={114} height={78} rx="10" />
          <rect x={x + 50} y={636} width={70} height={7} rx="3" className={far} />
          {/* A generic contactless mark: a card with waves beside it */}
          <rect x={x + 58} y={674} width={24} height={34} rx="3" />
          <path d={`M${x + 92} 682Q${x + 98} 691 ${x + 92} 700M${x + 100} 676Q${x + 109} 691 ${x + 100} 706M${x + 108} 670Q${x + 120} 691 ${x + 108} 712`} />
        </Ink>
      </g>
      {/* The arrow and crosses glow at night, like lit panels */}
      <Night>
        <path
          d={main ? arrow : cross}
          fill="none"
          stroke={main ? "var(--gate-green)" : "var(--line-red)"}
          strokeWidth="24"
          strokeLinecap="round"
          filter="url(#glow)"
          opacity={main ? 1 : 0.6}
        />
      </Night>
      <path
        d={main ? arrow : cross}
        fill="none"
        stroke={main ? "var(--gate-green)" : "var(--line-red)"}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Ink>
        <rect x={x} y={front.top} width={cabinetWidth} height={front.bottom - front.top} />
        <rect x={x + 45} y={574} width={80} height={32} />
        <path d={`M${x} 612H${x2}M${x} 622H${x2}`} />
        <rect x={x + 45} y={762} width={80} height={80} />
        <path d={`M${x + 30} 880H${x2 - 30}M${x + 30} 900H${x2 - 30}`} className={far} />
        <path d={`M${x} 982H${x2}`} />
        {/* Glint on the passenger display */}
        <path d={`M${x + 52} 600L${x + 66} 580`} className={far} />
      </Ink>
    </g>
  );
}

function Gate() {
  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      className={styles.scene}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <Concourse />

        {/* Gate cabinets: sides and tops first, then the paddles, then the
            faces toward the viewer */}
        {cabinets.map((x) => {
          const body = cabinetBody(x);
          return (
            <g key={x}>
              <path d={body.side} fill="var(--paper)" />
              <path d={body.top} fill="var(--paper)" />
              <Wash>
                <path d={body.side} fill="var(--pencil)" opacity="0.35" />
                <path d={body.top} fill="var(--gate-blue)" opacity="0.9" />
              </Wash>
              <path d={body.band} stroke="var(--platform-yellow)" strokeWidth="10" />
              <Ink>
                <path d={body.side} />
                <path d={body.top} />
                <path d={body.slots} />
                <path d={body.seam} className={far} />
              </Ink>
            </g>
          );
        })}
        <Paddles left={240} right={600} />
        <Paddles left={770} right={1150} ids />
        <Paddles left={1320} right={1680} />
        {cabinets.map((x) => (
          <CabinetFront key={x} x={x} main={x === 1150} />
        ))}
      </g>
    </svg>
  );
}

// Memoised: a big drawing that React can skip redrawing when the page around
// it changes (for example as one scene hands over to the next), as long as
// its props are the same
export default memo(Gate);
