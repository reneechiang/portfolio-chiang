import { Ink } from "./Sketch";

// Pictograms shared by the station signs.

// A plain train front: body, light blue windscreen, red stripe with
// headlights, and rails running out underneath. 44 wide and 60 tall. The
// colours sit outside the ink wobble so the stripe stays straight; `rails`
// sets the rails' colour, so they show on a dark sign too.
export function TrainIcon({ x, y, rails = "var(--ink)" }) {
  return (
    <g>
      <rect x={x} y={y} width="44" height="48" rx="12" fill="var(--paper)" />
      <rect x={x + 6} y={y + 8} width="32" height="14" rx="3" fill="var(--sky)" />
      <rect x={x + 2} y={y + 28} width="40" height="6" fill="var(--line-red)" />
      <Ink>
        <rect x={x} y={y} width="44" height="48" rx="12" />
        <rect x={x + 6} y={y + 8} width="32" height="14" rx="3" />
        <circle cx={x + 10} cy={y + 40} r="2.5" />
        <circle cx={x + 34} cy={y + 40} r="2.5" />
        <path d={`M${x + 10} ${y + 50}L${x + 3} ${y + 60}M${x + 34} ${y + 50}L${x + 41} ${y + 60}`} stroke={rails} strokeWidth="2.5" />
      </Ink>
    </g>
  );
}
