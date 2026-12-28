import { notFound } from "next/navigation";
import Avatar from "@/components/art/Avatar";
import TrainInterior from "@/components/art/TrainInterior";
import WingyanCard from "@/components/art/WingyanCard";
import ArrivalPreview from "./ArrivalPreview";
import GatePreview from "./GatePreview";
import PlatformPreview from "./PlatformPreview";
import StationPlatformPreview from "./StationPlatformPreview";
import WindowViewsPreview from "./WindowViewsPreview";
import styles from "./page.module.css";

// A workbench for the art, only in `npm run dev`. Its labels are tools for
// building, not site copy, so they live here instead of content.js.

const palette = [
  "--paper",
  "--ink",
  "--pencil",
  "--line-red",
  "--platform-yellow",
  "--gate-blue",
  "--sign-navy",
  "--sign-cream",
  "--sky",
  "--hills",
  "--window-light",
  "--neon-red",
  "--neon-teal",
  "--avatar-jacket",
  "--avatar-hoodie",
  "--avatar-pants",
  "--avatar-shoes",
  "--avatar-hair",
  "--avatar-skin",
  "--avatar-eyes",
  "--tile-about",
  "--tile-experience",
  "--tile-projects",
  "--tile-skills",
  "--tile-resume",
  "--tile-contact",
  "--tile-wingyan",
  "--queue-orange",
  "--gate-green",
  "--terrazzo",
];

// Set only at night, so their chips are empty by day.
const nightOnly = ["--window-light", "--neon-red", "--neon-teal"];

// The same small drawing, so the plain and sketched versions can be compared:
// a washed wall, a door frame, a floor line and a platform number circle.
function Sample({ sketched }) {
  return (
    <svg viewBox="0 0 400 240" className={styles.sample}>
      <g filter={sketched ? "url(#wash)" : undefined} opacity="0.45">
        <rect x="40" y="40" width="320" height="140" fill="var(--sky)" />
        <rect x="150" y="60" width="100" height="120" fill="var(--gate-blue)" />
        <rect x="40" y="180" width="320" height="12" fill="var(--platform-yellow)" />
      </g>
      <g
        filter={sketched ? "url(#ink)" : undefined}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.5"
      >
        <rect x="40" y="40" width="320" height="140" />
        <rect x="150" y="60" width="100" height="120" />
        <line x1="200" y1="60" x2="200" y2="180" />
        <line x1="20" y1="192" x2="380" y2="192" />
        <circle cx="90" cy="90" r="22" stroke="var(--line-red)" />
      </g>
    </svg>
  );
}

export default function ArtPreview() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className={styles.page}>
      <h1>Art preview</h1>
      <p>Switch day and night with the clock. Grain shows in Ride view.</p>

      <h2>Palette</h2>
      <ul className={styles.swatches}>
        {palette.map((name) => (
          <li key={name}>
            <span className={styles.chip} style={{ background: `var(${name})` }} />
            <code>{name}</code>
            {nightOnly.includes(name) && <small>(night only)</small>}
          </li>
        ))}
      </ul>

      <h2>Line filter</h2>
      <div className={styles.compare}>
        <figure>
          <Sample sketched={false} />
          <figcaption>Plain</figcaption>
        </figure>
        <figure>
          <Sample sketched />
          <figcaption>#ink + #wash</figcaption>
        </figure>
      </div>

      <h2>Avatar</h2>
      {/* Each avatar gets its own id, so none clash with the one on the platform */}
      <div className={styles.avatars}>
        <figure>
          <svg viewBox="-110 -590 220 600" className={styles.avatar}>
            <Avatar id="preview-back" />
          </svg>
          <figcaption>Standing, from behind</figcaption>
        </figure>
        <figure>
          <svg viewBox="-110 -590 220 600" className={styles.avatar}>
            <Avatar id="preview-three-quarter" pose="threeQuarter" />
          </svg>
          <figcaption>Standing, three-quarter</figcaption>
        </figure>
      </div>

      <h3>Walking from behind, frames 1 to 6</h3>
      <div className={styles.avatars}>
        {[1, 2, 3, 4, 5, 6].map((frame) => (
          <figure key={frame}>
            <svg viewBox="-110 -590 220 600" className={styles.walkFrame}>
              <Avatar id={`preview-walk-${frame}`} pose="walk" frame={frame} />
            </svg>
            <figcaption>{frame}</figcaption>
          </figure>
        ))}
      </div>

      <h2>Wingyan card</h2>
      {/* Own ids, so they don't clash with the card resting on the gate */}
      <div className={styles.avatars}>
        <figure>
          <svg viewBox="-230 -150 460 300" className={styles.card}>
            <WingyanCard id="preview-card" />
          </svg>
          <figcaption>Front</figcaption>
        </figure>
        <figure>
          <svg viewBox="-230 -150 460 300" className={styles.card}>
            <WingyanCard id="preview-card-back" side="back" />
          </svg>
          <figcaption>Back</figcaption>
        </figure>
      </div>

      <h2>Fare gate</h2>
      <GatePreview />

      <h2>Platform</h2>
      <PlatformPreview />

      <h3>Arrival</h3>
      <ArrivalPreview />

      <h2>Train interior</h2>
      <div className={styles.scene}>
        <TrainInterior />
      </div>

      <h3>Between stations</h3>
      <WindowViewsPreview />

      <h2>Station platform</h2>
      <StationPlatformPreview />
    </main>
  );
}
