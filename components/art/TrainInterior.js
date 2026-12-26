import { memo } from "react";
import { art, stations } from "@/content/content";
import { Ink, Wash, far, round, seededRandom } from "./Sketch";
import styles from "./TrainInterior.module.css";

// Inside the carriage, a few steps back from one set of doors, where the
// avatar stands. The side wall faces the camera: ceiling at the top, the doors
// in the middle with a window and a steel bench on each side, floor below.
// Drawn on a 1920 × 1080 canvas.
//
// The carriage is solid but for its windows and doorway, so the outside
// view (components/art/WindowViews.js) can sit behind it. The station views
// (marked data-station-view) cover the holes while the train is at a station,
// and are hidden to show the outside while it rides.
// The door leaves are drawn here only with `leaves` (for the art preview):
// the train scene puts each `DoorLeaf` on its own layer, so it can slide.
// Behind them, through the doorway, is the station the train is at (`at`,
// a station id, or null for Wingyan, where the ride starts).
// Parts that move later have ids: #handle-1 to #handle-10 (sway), #route-map (the display above the doors,
// whose stops are buttons laid over it by the train scene, at `routeStops`),
// #window-left and #window-right (what each side window looks out on) and
// #avatar-spot (where the avatar stands).

const text = art.train;
const random = seededRandom(7);
const speckles = Array.from({ length: 180 }, () => {
  const y = 912 + 168 * Math.sqrt(random());
  return {
    x: round(random() * 1920),
    y: round(y),
    r: round(0.8 + ((y - 912) / 168) * 1.6),
  };
});

// The ceiling's rows of LED light panels, and the vent grilles beside them.
const lightPanels = Array.from({ length: 8 }, (_, i) => 20 + i * 240);
let ventSlats = "";
for (let start = 140; start < 1920; start += 240) {
  for (let x = start + 6; x < start + 160; x += 8) ventSlats += `M${x} 70V96`;
}

// Hanging handles: five over each bench, clear of the route map display.
const handleXs = [80, 200, 320, 440, 560, 1360, 1480, 1600, 1720, 1840];

// Seats on each bench, counted outward from the door.
const seatWidth = 106;
const leftSeats = Array.from({ length: 6 }, (_, i) => 640 - (i + 1) * seatWidth);
const rightSeats = Array.from({ length: 6 }, (_, i) => 1280 + i * seatWidth);
// The two seats nearest the door on the right are priority seats.
const prioritySeats = rightSeats.slice(0, 2);

// A rounded rectangle as path commands, to cut holes with
const roundedRect = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

// The carriage, in solid paper, with holes for the side windows' glass and
// the doorway: whatever is outside shows through them only
const wall =
  "M0 0H1920V1080H0Z" + roundedRect(244, 354, 372, 222, 24) + roundedRect(1304, 354, 372, 222, 24) + "M760 250H1160V900H760Z";

// Mosaic tile joints on the wall seen through the doorway, smaller than
// the platform's (the wall is further off), and on a window's view of it
let doorwayTiles = "";
for (let x = 760; x <= 1160; x += 20) doorwayTiles += `M${x} 310V700`;
for (let y = 310; y <= 700; y += 20) doorwayTiles += `M760 ${y}H1160`;
function windowTiles(left) {
  let d = "";
  for (let x = left; x <= left + 400; x += 20) d += `M${x} 340V530`;
  for (let y = 340; y <= 530; y += 20) d += `M${left} ${y}H${left + 400}`;
  return d;
}

// The route map display above the doors, big enough to read and click,
// and its stops, evenly spaced along the line at `lineY`
export const routeDisplay = { x: 604, y: 96, width: 712, height: 150 };
const stopGap = 118;
const stopX = (i) => 665 + i * stopGap;
export const lineY = 212;
export const routeStops = stations.map((station, i) => ({ id: station.id, x: stopX(i) }));

// A strap and a rounded triangle handle, hanging from the rail at (x, 209).
// The group's top is its pivot, so it can swing from there later.
function Handle({ id, x }) {
  return (
    <g id={id}>
      <rect x={x - 5} y="209" width="10" height="34" rx="3" fill="var(--gate-blue)" />
      <path
        d={`M${x - 6} 243L${x - 24} 280Q${x - 27} 288 ${x - 18} 288H${x + 18}Q${x + 27} 288 ${x + 24} 280L${x + 6} 243Z
            M${x} 254L${x - 12} 278H${x + 12}Z`}
        fill="var(--gate-blue)"
        fillRule="evenodd"
      />
    </g>
  );
}

// The two door leaves: where each one's left edge is and where its rubber
// seal is, in scene units. Each is 200 by 650, from y = 250.
export const doorLeaves = [
  { id: "door-left", x: 760, sealX: 955 },
  { id: "door-right", x: 960, sealX: 960 },
];
export const doorway = { x: 760, y: 250, width: 400, height: 650 };

// One door leaf: steel panel, a riveted window, the mind-the-gap decal, and
// a no-leaning sticker on the glass.
export function DoorLeaf({ id, x, sealX }) {
  const rivets = [];
  for (let y = 372; y <= 648; y += 23) rivets.push(y);
  const panel = `M${x} 250H${x + 200}V900H${x}Z` + roundedRect(x + 44, 366, 112, 288, 18);
  return (
    <g id={id}>
      <Ink>
      {/* The steel panel, with a hole where its window is */}
      <path d={panel} fill="var(--paper)" fillRule="evenodd" />
      <path d={panel} fill="var(--pencil)" fillRule="evenodd" opacity="0.14" stroke="none" />
      <rect x={x + 14} y="296" width="172" height="30" rx="3" fill="var(--platform-yellow)" opacity="0.75" stroke="none" />
      {/* Rubber seal where the two leaves meet */}
      <rect x={sealX} y="250" width="5" height="650" fill="var(--ink)" opacity="0.55" stroke="none" />
      <rect x={x + 34} y="356" width="132" height="308" rx="24" />
      <rect x={x + 44} y="366" width="112" height="288" rx="18" fill="var(--sky)" fillOpacity="0.15" />
      {rivets.map((y) => (
        <g key={y}>
          <circle cx={x + 39} cy={y} r="1.6" />
          <circle cx={x + 161} cy={y} r="1.6" />
        </g>
      ))}
      {/* Mind-the-gap icon: a foot stepping over a gap */}
      <circle cx={x + 30} cy="311" r="10" fill="var(--paper)" />
      <path d={`M${x + 24} 315H${x + 29}M${x + 31} 315H${x + 36}M${x + 26} 312L${x + 30} 305L${x + 34} 309`} />
      {/* No-leaning sticker: a red circle with a slash */}
      <circle cx={x + 100} cy="404" r="15" fill="var(--paper)" stroke="var(--line-red)" />
      <path d={`M${x + 90} 394L${x + 110} 414`} stroke="var(--line-red)" />
      <path d={`M${x + 100} 396V412M${x + 96} 412H${x + 104}`} />
      </Ink>
      <text x={x + 46} y="316" className={styles.decal}>
        {text.mindTheGap}
      </text>
    </g>
  );
}

// What the open doors look out on: the station the train is at, a little
// way off, so drawn lighter and sparser. Through the doorway, the platform
// screen doors' frame, the platform floor and the tile wall in the
// station's colour with its name, high enough to show above the avatar.
function DoorwayView({ name, tile }) {
  return (
    <g data-station-view>
      <rect x="760" y="250" width="400" height="650" fill="var(--paper)" />
      <Wash>
        <rect x="760" y="250" width="400" height="60" fill="var(--pencil)" opacity="0.14" />
        <rect x="760" y="310" width="400" height="390" fill={tile} opacity="0.6" />
        <rect x="760" y="700" width="400" height="200" fill="var(--pencil)" opacity="0.2" />
        <rect x="760" y="846" width="400" height="16" fill="var(--platform-yellow)" opacity="0.8" />
        {/* The screen doors' header, navy like the platform's signs */}
        <rect x="776" y="262" width="368" height="26" fill="var(--sign-navy)" opacity="0.7" />
      </Wash>
      <Ink className={far}>
        <path d={doorwayTiles} opacity="0.45" />
        <path d="M760 310H1160M760 700H1160M760 846H1160M760 862H1160" />
        {/* A strip light along the platform ceiling */}
        <path d="M800 286H1120" />
        {/* The screen doors' frame, just outside the train doors */}
        <path d="M776 262H1144V288H776ZM790 288V880M1130 288V880" />
      </Ink>
      <text x="960" y="420" textAnchor="middle" className={styles.wallName}>
        {name}
      </text>
    </g>
  );
}

// What a side window looks out on, at a station: the screen doors' fixed
// glass panels close outside, and the tile wall beyond, with the station's
// name once along it. `x` is the window's left edge.
function WindowView({ id, x, name, tile }) {
  return (
    <g id={id} clipPath={`url(#${id}-glass)`} data-station-view>
      <clipPath id={`${id}-glass`}>
        <rect x={x + 14} y="354" width="372" height="222" rx="24" />
      </clipPath>
      <rect x={x} y="340" width="400" height="250" fill="var(--paper)" />
      <Wash>
        <rect x={x} y="340" width="400" height="190" fill={tile} opacity="0.6" />
        <rect x={x} y="530" width="400" height="60" fill="var(--pencil)" opacity="0.2" />
      </Wash>
      <Ink className={far}>
        <path d={windowTiles(x)} opacity="0.45" />
        <path d={`M${x} 530H${x + 400}M${x + 130} 340V590M${x + 270} 340V590`} />
      </Ink>
      <text x={x + 200} y="456" textAnchor="middle" className={styles.windowName}>
        {name}
      </text>
    </g>
  );
}

// A one-piece stainless steel bench, seen from the front: a backrest moulded
// into one dimpled seat per person, the rounded front edge, the shadow under
// the seat, a skirt with a vent grille at the door end, and the kick plinth.
// `doorEnd` is the x of the end nearest the doors.
function Bench({ seats, from, to, doorEnd }) {
  const ordered = [...seats].sort((a, b) => a - b);
  // Each seat's backrest top bulges up a little, so the edge is wavy.
  let backTop = `M${from} 612`;
  let frontEdge = `M${from} 744`;
  for (const x of ordered) {
    backTop += `Q${x + 53} 600 ${x + seatWidth} 612`;
    frontEdge += `Q${x + 53} 756 ${x + seatWidth} 744`;
  }
  const grilleX = doorEnd < 960 ? doorEnd - 150 : doorEnd + 60;
  let grille = "";
  for (let x = grilleX + 6; x < grilleX + 90; x += 8) grille += `M${x} 814V858`;
  return (
    <g>
      <Wash>
        <rect x={from} y="606" width={to - from} height="94" fill="var(--pencil)" opacity="0.26" />
        <rect x={from} y="700" width={to - from} height="60" fill="var(--pencil)" opacity="0.16" />
        <rect x={from} y="760" width={to - from} height="40" fill="var(--ink)" opacity="0.22" />
        <rect x={from} y="800" width={to - from} height="100" fill="var(--pencil)" opacity="0.22" />
      </Wash>
      {/* Priority seats: red backrests, shaped to the same curves as the
          seat's lines (the bulging top and the curved join with the seat),
          and drawn right on the lines rather than offset like the wash. */}
      {ordered
        .filter((x) => prioritySeats.includes(x))
        .map((x) => (
          <path
            key={x}
            d={`M${x} 612Q${x + 53} 600 ${x + seatWidth} 612V700Q${x + 53} 706 ${x} 700Z`}
            fill="var(--line-red)"
            opacity="0.5"
          />
        ))}
      <Ink>
        <path d={backTop} />
        <path d={frontEdge} />
        {ordered.map((x) => (
          <g key={x}>
            {/* Moulded dimples in the backrest and the seat */}
            <path d={`M${x + 16} 618Q${x + 53} 694 ${x + 90} 618`} className={far} />
            <path d={`M${x + 14} 714Q${x + 53} 734 ${x + 92} 714`} className={far} />
            <path d={`M${x} 700Q${x + 53} 706 ${x + seatWidth} 700`} />
          </g>
        ))}
        <path d={`M${from} 750H${to}`} className={styles.highlight} />
        <path d={`M${from} 760H${to}M${from} 800H${to}M${from} 872H${to}`} />
        <path d={`M${from} 876H${to}`} className={styles.highlight} />
        <rect x={grilleX} y="808" width="90" height="56" rx="4" />
        <path d={grille} className={far} />
      </Ink>
    </g>
  );
}

// The end of a bench beside the doors: a curved end panel and a glass screen
// above it, both standing out from the wall toward the camera, so their near
// edges sit a little further from the middle. A grab pole stands at the
// near corner.
function BenchEnd({ wallX }) {
  const side = wallX < 960 ? -1 : 1;
  const nearX = wallX + side * 60;
  return (
    <g>
      <Wash>
        <path d={`M${wallX} 420L${nearX} 404V604L${wallX} 598Z`} fill="var(--sky)" opacity="0.3" />
        <path
          d={`M${wallX} 598C${wallX} 598 ${nearX} 600 ${nearX} 640V888L${wallX} 866Z`}
          fill="var(--pencil)"
          opacity="0.12"
        />
      </Wash>
      <Ink>
        <path d={`M${wallX} 420L${nearX} 404V604L${wallX} 598Z`} />
        <path d={`M${wallX + side * 10} 580L${nearX - side * 8} 560`} className={far} />
        <path
          d={`M${wallX} 598C${wallX} 598 ${nearX} 600 ${nearX} 640V888L${wallX} 866Z`}
          fill="var(--paper)"
        />
        <path d={`M${nearX - side * 8} 652V872`} className={far} />
        <Pole x={nearX} top={96} bottom={928} sleeveTop={330} sleeveBottom={800} />
      </Ink>
    </g>
  );
}

// A short red grab handle mounted on the wall beside the doors.
function WallHandle({ x }) {
  return (
    <g>
      <rect x={x - 5} y="440" width="10" height="200" rx="5" fill="var(--line-red)" opacity="0.65" stroke="none" />
      <rect x={x - 5} y="440" width="10" height="200" rx="5" />
      <path d={`M${x} 432V440M${x} 640V648M${x - 8} 432H${x + 8}M${x - 8} 648H${x + 8}`} />
    </g>
  );
}

// A vertical grab pole with a soft red sleeve over its middle.
function Pole({ x, width = 14, top = 132, bottom = 900, sleeveTop = 360, sleeveBottom = 780 }) {
  return (
    <g>
      <rect x={x - width / 2} y={top} width={width} height={bottom - top} fill="var(--paper)" />
      <rect
        x={x - width / 2}
        y={sleeveTop}
        width={width}
        height={sleeveBottom - sleeveTop}
        fill="var(--line-red)"
        opacity="0.6"
        stroke="none"
      />
      <rect x={x - width / 2} y={top} width={width} height={bottom - top} />
      <path d={`M${x - width / 2} ${sleeveTop}H${x + width / 2}M${x - width / 2} ${sleeveBottom}H${x + width / 2}`} />
      <path d={`M${x - width / 4} ${top}V${bottom}`} className={styles.highlight} />
      {/* Flanges where the pole meets the ceiling and the floor */}
      {top > 0 && <rect x={x - width / 2 - 4} y={top - 6} width={width + 8} height="6" rx="2" fill="var(--paper)" />}
      {bottom < 1080 && <rect x={x - width / 2 - 4} y={bottom} width={width + 8} height="6" rx="2" fill="var(--paper)" />}
    </g>
  );
}

// An empty window frame: an outer and an inner rounded edge. The outside
// view is layered into the opening later.
function WindowFrame({ x }) {
  return (
    <g>
      {/* The glass: a faint sheen, and the carriage's lights reflected in it */}
      <rect x={x + 14} y="354" width="372" height="222" rx="24" fill="var(--paper)" fillOpacity="0.12" stroke="none" />
      <path d={`M${x + 70} 570L${x + 170} 396M${x + 104} 570L${x + 190} 420`} stroke="var(--paper)" strokeWidth="3" opacity="0.5" />
      <rect x={x} y="340" width="400" height="250" rx="34" />
      <rect x={x + 14} y="354" width="372" height="222" rx="24" />
      {/* The rail across the top of the glass */}
      <path d={`M${x + 14} 392H${x + 386}`} />
    </g>
  );
}

function TrainInterior({ at = null, leaves = true }) {
  const name = at ? stations.find((s) => s.id === at).name : art.platform.stationName;
  const tile = `var(--tile-${at ?? "wingyan"})`;
  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      className={styles.scene}
      aria-hidden="true"
      focusable="false"
    >
      <path d={wall} fill="var(--paper)" fillRule="evenodd" />

      {/* Ceiling: a row of LED light panels, vent grilles, the edge to the wall */}
      <Wash>
        <rect x="0" y="0" width="1920" height="132" fill="var(--pencil)" opacity="0.12" />
        <rect x="0" y="912" width="1920" height="168" fill="var(--pencil)" opacity="0.28" />
        {/* The left advert: a harbour poster, hills and sea beside a panel
            of writing */}
        <rect x="240" y="142" width="230" height="44" fill="var(--sky)" opacity="0.5" />
        <path d="M240 172Q270 154 300 166Q330 150 370 164Q410 152 470 168V192H240Z" fill="var(--hills)" opacity="0.35" />
        <path d="M240 182Q280 170 320 180Q360 168 400 178L470 182V192H240Z" fill="var(--hills)" opacity="0.6" />
        <rect x="240" y="184" width="230" height="8" fill="var(--sky)" opacity="0.8" />
        <path d="M281 187V173L292 184Z" fill="var(--line-red)" opacity="0.7" />
        <rect x="1360" y="142" width="320" height="50" fill="var(--sky)" opacity="0.5" />
      </Wash>
      {lightPanels.map((x) => (
        <rect key={x} x={x} y="18" width="190" height="26" rx="3" fill="var(--sign-cream)" />
      ))}
      <Ink>
        {lightPanels.map((x) => (
          <rect key={x} x={x} y="18" width="190" height="26" rx="3" />
        ))}
        {lightPanels.map((x) => (
          <rect key={x} x={x + 120} y="66" width="160" height="34" rx="3" className={far} />
        ))}
        <path d={ventSlats} className={far} />
        <path d="M0 122H1920M0 132H1920" />

        {/* Advert frames in the curve above the windows */}
        <rect x="240" y="142" width="320" height="50" rx="3" />
        <rect x="1360" y="142" width="320" height="50" rx="3" />
        <g className={far}>
          <path d="M240 172Q270 154 300 166Q330 150 370 164Q410 152 470 168M240 182Q280 170 320 180Q360 168 400 178L470 182" />
          <circle cx="440" cy="155" r="7" />
          {/* Towers along the shore, and a junk boat with a red sail */}
          <path d="M332 184V170H340V184M344 184V164H352V184M356 184V172H363V184" />
          <path d="M270 188H294L290 192H274ZM281 188V173L292 184" />
          <path d="M470 142V192M482 156H546M482 166H536M482 176H542" />
        </g>
        <path d="M482 184H502" stroke="var(--line-red)" strokeWidth="2" />
        <path d="M1380 158H1520M1380 170H1600M1380 182H1560" className={far} />

      </Ink>

      {/* Windows on both sides of the doors, looking out on the station */}
      <WindowView id="window-left" x={230} name={name} tile={tile} />
      <WindowView id="window-right" x={1290} name={name} tile={tile} />
      <Ink>
        <WindowFrame x={230} />
        <WindowFrame x={1290} />
      </Ink>

      {/* Priority seat panel above the right-hand window */}
      <g>
        <Wash>
          <rect x="1300" y="296" width="230" height="36" rx="4" fill="var(--line-red)" opacity="0.8" />
        </Wash>
        <Ink>
          <rect x="1300" y="296" width="230" height="36" rx="4" />
          {/* Its icon: a seat with a heart above it */}
          <path d="M1316 323V311M1316 323H1332V327M1316 317H1330" stroke="var(--sign-cream)" />
          <path d="M1329 305C1327 301 1321 302 1323 307L1329 312L1335 307C1337 302 1331 301 1329 305Z" fill="var(--sign-cream)" stroke="none" />
        </Ink>
        <text x="1350" y="320" className={styles.signLabel}>
          {text.prioritySeat}
        </text>
      </g>

      {/* Benches under the windows */}
      <Bench seats={leftSeats} from={4} to={640} doorEnd={640} />
      <Bench seats={rightSeats} from={1280} to={1916} doorEnd={1280} />


      {/* Door frame pillars with yellow-and-black warning stripes */}
      <Wash>
        <rect x="740" y="250" width="20" height="650" fill="var(--platform-yellow)" opacity="0.85" />
        <rect x="1160" y="250" width="20" height="650" fill="var(--platform-yellow)" opacity="0.85" />
      </Wash>
      <Ink>
        <path d="M700 132V900M1220 132V900" />
        <rect x="740" y="250" width="20" height="650" />
        <rect x="1160" y="250" width="20" height="650" />
        <path d={warningChevrons(740)} strokeWidth="2.5" />
        <path d={warningChevrons(1160)} strokeWidth="2.5" />
        <path d="M700 250H1220" />
        <WallHandle x={720} />
        <WallHandle x={1200} />
        {/* No-smoking sticker on the left pillar */}
        <circle cx="720" cy="300" r="12" fill="var(--paper)" stroke="var(--line-red)" />
        <path d="M712 292L728 308" stroke="var(--line-red)" />
        <path d="M713 302H725" />
        {/* Green emergency sign on the right pillar */}
        <rect x="1188" y="288" width="24" height="24" rx="2" fill="var(--hills)" />
        <path d="M1194 300H1206M1202 296L1206 300L1202 304" stroke="var(--sign-cream)" />
      </Ink>

      {/* Through the doorway, the station; then the doors, if drawn here */}
      <DoorwayView name={name} tile={tile} />
      {leaves && doorLeaves.map((leaf) => <DoorLeaf key={leaf.id} {...leaf} />)}

      {/* Route map display above the doors: the Wingyan Line and its stops.
          The stops' names and lights are the train scene's buttons, laid
          over this drawing. */}
      <g id="route-map">
        <rect x="604" y="96" width="712" height="150" rx="14" fill="var(--paper)" />
        <Wash>
          <rect x="616" y="108" width="688" height="126" rx="8" fill="var(--sky)" opacity="0.35" />
        </Wash>
        <Ink>
          <rect x="604" y="96" width="712" height="150" rx="14" />
          <rect x="616" y="108" width="688" height="126" rx="8" className={far} />
          <path d={`M${stopX(0)} ${lineY}H${stopX(stations.length - 1)}`} stroke="var(--line-red)" strokeWidth="7" />
          {/* Small arrows between stops show the direction of travel */}
          {stations.slice(1).map((s, i) => (
            <path
              key={s.id}
              d={`M${stopX(i) + 56} ${lineY - 5}L${stopX(i) + 62} ${lineY}L${stopX(i) + 56} ${lineY + 5}`}
              stroke="var(--paper)"
              strokeWidth="2"
            />
          ))}
        </Ink>
        {stations.map((station, i) => (
          <circle
            key={station.id}
            cx={stopX(i)}
            cy={lineY}
            r="12"
            fill="var(--paper)"
            stroke="var(--line-red)"
            strokeWidth="3"
          />
        ))}
      </g>

      {/* Handrails over the benches, and the handles hanging from them */}
      <Ink>
        <path d="M0 201H560M0 209H560M1360 201H1920M1360 209H1920" />
        {handleXs.map((x, i) => (
          <Handle key={x} id={`handle-${i + 1}`} x={x} />
        ))}
      </Ink>

      {/* Floor: speckled, with a yellow edge at the doorway */}
      <Wash>
        <rect x="760" y="900" width="400" height="14" fill="var(--platform-yellow)" opacity="0.8" />
      </Wash>
      <Ink>
        <path d="M0 900H1920" />
        <path d="M760 914H1160" className={far} />
      </Ink>
      <g>
        {speckles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="var(--pencil)" opacity="0.5" />
        ))}
      </g>

      {/* Bench ends beside the doors, and poles partway along each bench */}
      <BenchEnd wallX={640} />
      <BenchEnd wallX={1280} />
      <Ink>
        <Pole x={360} top={96} bottom={928} sleeveTop={330} sleeveBottom={800} />
        <Pole x={1560} top={96} bottom={928} sleeveTop={330} sleeveBottom={800} />
      </Ink>
      {/* Two more poles, close to the camera on each side */}
      <Ink className={styles.near}>
        <Pole x={118} width={28} top={0} bottom={1080} sleeveTop={280} sleeveBottom={900} />
        <Pole x={1802} width={28} top={0} bottom={1080} sleeveTop={280} sleeveBottom={900} />
      </Ink>

      {/* Empty for now: the avatar stands here, in front of the doors, with
          her feet at this point. */}
      <g id="avatar-spot" transform="translate(960 1050)" />
    </svg>
  );
}

// Stacked black chevrons down a 20px-wide warning stripe.
function warningChevrons(x) {
  let d = "";
  for (let y = 256; y < 890; y += 14) d += `M${x + 2} ${y}L${x + 10} ${y + 8}L${x + 18} ${y}`;
  return d;
}

// Memoised: a big drawing that React can skip redrawing when the page around
// it changes (for example as one scene hands over to the next), as long as
// its props are the same
export default memo(TrainInterior);
