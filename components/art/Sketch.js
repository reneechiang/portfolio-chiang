import styles from "./Sketch.module.css";

// Building blocks every scene shares: the ink and wash groups that give lines
// and fills their hand-drawn look, and helpers for placing random details.

// Class for lighter, thinner lines (things further away or less important).
export const far = styles.far;

// Watercolour fills sit slightly off their lines, like a wash that misses.
export function Wash({ children }) {
  return (
    <g filter="url(#wash)" transform="translate(4 3)">
      {children}
    </g>
  );
}

// `fine` uses a gentler wobble, for small things drawn close up.
export function Ink({ children, className = "", fine = false }) {
  return (
    <g filter={fine ? "url(#ink-fine)" : "url(#ink)"} className={`${styles.ink} ${className}`}>
      {children}
    </g>
  );
}

// Drawing that only shows at night: lit windows, glows, light pools. The
// colours already swap through the CSS variables; this is for the extra
// things that are only there after dark.
export function Night({ children }) {
  return <g className={styles.night}>{children}</g>;
}

// A tiny seeded random number generator, so scattered details (like floor
// speckles) land in the same places on the server and in the browser.
export function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Rounds to one decimal place, to keep generated SVG paths short.
export const round = (n) => Math.round(n * 10) / 10;
