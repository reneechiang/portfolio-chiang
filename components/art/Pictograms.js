import { Ink } from "./Sketch";

// Pictograms shared by the station signs and furniture.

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

// The pictograms on the Skills station's tiles, one per exit group, drawn
// plain and crisp like real wayfinding symbols, in the text's colour. Each
// is 24 units square.
const exitIcons = {
  // Code brackets: a language
  code: <path d="M8 6L2 12L8 18M16 6L22 12L16 18M14 4L10 20" />,
  // Stacked blocks: frameworks built on one another
  blocks: <path d="M3 14H11V21H3ZM13 14H21V21H13ZM8 4H16V11H8Z" />,
  // A spanner: tools
  tools: <path d="M14.5 3.5A5 5 0 0 0 9.8 10.2L3 17V21H7L13.8 14.2A5 5 0 0 0 20.5 9.5L17 13L13 11L11 7L14.5 3.5Z" />,
  // A bar chart: data
  chart: <path d="M3 3V21H21M7 17V12M12 17V7M17 17V10" />,
};

export function ExitIcon({ icon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {exitIcons[icon]}
    </svg>
  );
}
