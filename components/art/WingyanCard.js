import { art } from "@/content/content";
import { Ink } from "./Sketch";
import styles from "./WingyanCard.module.css";

// The Wingyan card: a transit card of my own design, at the shape of a real
// card. It is centred on (0, 0), so a scene places it with one translate.
// Inside, it is drawn from its top left corner, because the sketch filters
// only reach a little way into negative coordinates.
//
// The front and back are separate groups (#card-front and #card-back) so the
// card can flip; `side` picks which one shows. `id` keeps the ids unique when
// more than one card is on a page.
//
// It is small and often seen close up, so it uses the fine ink wobble, and
// its washes are clipped to the card's shape instead of drifting past the
// outline as they do on bigger things.

const width = 428;
const height = 270;
const corner = 24;
// Paths written around the card's centre are moved there with this
const centre = `translate(${width / 2} ${height / 2})`;

// The cream ribbon: it sweeps in from the left, loops once, and runs off the
// top right edge. The card's clip path trims both ends.
const ribbon =
  "M-250 95C-150 120-80 60-10 15C60-30 95 45 40 55C-15 65 10-35 90-60C150-80 200-75 260-110";

function Outline() {
  return <rect width={width} height={height} rx={corner} />;
}

// Washes inside the card's shape, softened like the rest of the art
function Fill({ id, children }) {
  return (
    <g clipPath={`url(#${id}-clip)`}>
      <g filter="url(#wash)">{children}</g>
    </g>
  );
}

function Front({ id, hidden }) {
  return (
    <g id={`${id}-front`} display={hidden ? "none" : undefined}>
      <Fill id={id}>
        <rect width={width} height={height} fill="var(--line-red)" opacity="0.85" />
      </Fill>

      {/* The ribbon is a thick ink stroke with a thinner cream stroke on
          top, so its two edges show as ink lines and the loop crosses itself
          cleanly */}
      <g clipPath={`url(#${id}-clip)`}>
        <g filter="url(#ink-fine)" fill="none" strokeLinecap="round">
          <path d={ribbon} transform={centre} stroke="var(--ink)" strokeWidth="29" />
          <path d={ribbon} transform={centre} stroke="var(--sign-cream)" strokeWidth="25" />
        </g>
      </g>

      <text x="30" y="56" className={styles.name}>
        {art.card.name}
      </text>

      <Ink fine>
        {/* A generic contactless mark: three short arcs */}
        <path
          d="M159 71a14 14 0 0 1 0 22M167 64a24 24 0 0 1 0 36M175 57a34 34 0 0 1 0 50"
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
      {/* A red band across the top with the card's name, and a small loop
          that echoes the ribbon on the front */}
      <Fill id={id}>
        <rect width={width} height={height} fill="var(--sign-cream)" />
        <rect width={width} height="64" fill="var(--line-red)" opacity="0.85" />
      </Fill>
      {/* Centred on the band's middle line, like the loop beside it */}
      <text x="30" y="32" dominantBaseline="central" className={styles.backName}>
        {art.card.name}
      </text>
      <Ink fine>
        <path
          d="M132-92C152-87 167-102 162-112C157-122 142-112 152-97C160-87 177-89 184-97"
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
