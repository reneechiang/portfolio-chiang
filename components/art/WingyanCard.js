import { art } from "@/content/content";
import { Ink, Wash } from "./Sketch";
import styles from "./WingyanCard.module.css";

// The Wingyan card: a transit card of my own design, at the shape of a real
// card. It is centred on (0, 0), so a scene places it with one translate.
// Inside, it is drawn from its top left corner, because the sketch filters
// only reach a little way into negative coordinates. The front and back are separate groups (#card-front and
// #card-back) so the card can flip; `side` picks which one shows. `id` keeps
// the ids unique when more than one card is on a page.

const width = 428;
const height = 270;
// Paths written around the card's centre are moved there with this
const centre = `translate(${width / 2} ${height / 2})`;
const corner = 24;

// The cream ribbon: it sweeps in from the left, loops once, and runs off the
// top right edge. The card's clip path trims both ends.
const ribbon =
  "M-250 95C-150 120-80 60-10 15C60-30 95 45 40 55C-15 65 10-35 90-60C150-80 200-75 260-110";

function Outline() {
  return <rect width={width} height={height} rx={corner} />;
}

function Front({ id, hidden }) {
  return (
    <g id={`${id}-front`} display={hidden ? "none" : undefined}>
      <Wash>
        <rect
                    width={width}
          height={height}
          rx={corner}
          fill="var(--line-red)"
          opacity="0.85"
        />
      </Wash>

      {/* The ribbon is a thick ink stroke with a thinner cream stroke on
          top, so its two edges show as ink lines and the loop crosses itself
          cleanly */}
      <g clipPath={`url(#${id}-clip)`} filter="url(#ink)" fill="none" strokeLinecap="round">
        <path d={ribbon} transform={centre} stroke="var(--ink)" strokeWidth="27" />
        <path d={ribbon} transform={centre} stroke="var(--sign-cream)" strokeWidth="24" />
      </g>

      <text x="30" y="56" className={styles.name}>
        {art.card.name}
      </text>

      {/* A generic contactless mark: three short arcs */}
      <Ink>
        <path
          d="M150 88a14 14 0 0 1 0 22M158 81a24 24 0 0 1 0 36M166 74a34 34 0 0 1 0 50"
          transform={centre}
          stroke="var(--sign-cream)"
          strokeWidth="2.5"
        />
        <Outline />
      </Ink>
    </g>
  );
}

function Back({ id, hidden }) {
  return (
    <g id={`${id}-back`} display={hidden ? "none" : undefined}>
      <Wash>
        <rect
                    width={width}
          height={height}
          rx={corner}
          fill="var(--sign-cream)"
        />
      </Wash>

      {/* A red band across the top with the card's name, and a small loop
          that echoes the ribbon on the front */}
      <g clipPath={`url(#${id}-clip)`}>
        <Wash>
          <rect width={width} height="64" fill="var(--line-red)" opacity="0.85" />
        </Wash>
      </g>
      <text x="30" y="43" className={styles.backName}>
        {art.card.name}
      </text>
      <Ink>
        <path
          d="M140-95C160-90 175-105 170-115C165-125 150-115 160-100C168-90 185-92 192-100"
          transform={centre}
          stroke="var(--sign-cream)"
          strokeWidth="3"
        />
        {/* Ruled lines where the contact details will be written */}
        <path
          d={[125, 170, 215].map((y) => `M30 ${y}H${width - 30}`).join("")}
          className={styles.rule}
        />
        <path d={`M0 64H${width}`} />
        <Outline />
      </Ink>
    </g>
  );
}

export default function WingyanCard({ id = "card", side = "front" }) {
  return (
    <g transform={`translate(${-width / 2} ${-height / 2})`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width={width} height={height} rx={corner} />
        </clipPath>
      </defs>
      {/* Paper under the washes, so nothing behind shows through */}
      <rect width={width} height={height} rx={corner} fill="var(--paper)" />
      <Front id={id} hidden={side !== "front"} />
      <Back id={id} hidden={side !== "back"} />
    </g>
  );
}
