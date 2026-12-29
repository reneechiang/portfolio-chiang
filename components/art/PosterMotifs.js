import { Ink, Wash, far } from "./Sketch";

// Small sketches for the advert lightboxes at About, one per poster, each
// drawn in a 160 × 90 box: piano keys, a Rubik's cube, a chequered flag and
// an open book. A poster whose id has no sketch shows none.

function Piano() {
  const white = [0, 1, 2, 3, 4, 5, 6].map((i) => 24 + i * 16);
  const black = [0, 1, 3, 4, 5].map((i) => 36 + i * 16);
  return (
    <>
      <Wash>
        <rect x="20" y="18" width="120" height="60" fill="var(--sky)" opacity="0.5" />
      </Wash>
      <Ink fine>
        <rect x="20" y="14" width="120" height="66" rx="4" />
        <path d={white.map((x) => `M${x} 22V78`).join("")} />
        <path d="M20 22H140" />
        {black.map((x) => (
          <rect key={x} x={x - 4} y="22" width="8" height="34" fill="var(--sign-navy)" />
        ))}
      </Ink>
    </>
  );
}

function Cube() {
  const colours = ["var(--line-red)", "var(--platform-yellow)", "var(--hills)"];
  // The front face: a 3 × 3 grid of stickers
  const stickers = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      stickers.push({ x: 52 + col * 18, y: 30 + row * 18, fill: colours[(row + col * 2) % 3] });
    }
  }
  return (
    <>
      <Wash>
        <path d="M52 30L70 12H124L106 30Z" fill="var(--sky)" opacity="0.8" />
        <path d="M106 30L124 12V66L106 84Z" fill="var(--gate-blue)" opacity="0.45" />
      </Wash>
      <Ink fine>
        {stickers.map((s) => (
          <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width="16" height="16" rx="2" fill={s.fill} />
        ))}
        <path d="M52 30L70 12H124L106 30M106 84L124 66V12M61 21H115M70 12L88 30M88 12L106 30M115 21V75M106 48L124 30M106 66L124 48" />
      </Ink>
    </>
  );
}

function Flag() {
  const squares = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      if ((row + col) % 2 === 0) squares.push(`M${50 + col * 14} ${16 + row * 12}h14v12h-14Z`);
    }
  }
  return (
    <Ink fine>
      <path d="M48 12V84" strokeWidth="2.5" />
      <rect x="50" y="16" width="84" height="48" />
      <path d={squares.join("")} fill="var(--lit-ink)" />
    </Ink>
  );
}

function Book() {
  return (
    <>
      <Wash>
        <path d="M80 26C64 18 42 18 28 24V76C42 70 64 70 80 78Z" fill="var(--terrazzo)" opacity="0.8" />
        <path d="M80 26C96 18 118 18 132 24V76C118 70 96 70 80 78Z" fill="var(--terrazzo)" opacity="0.8" />
      </Wash>
      <Ink fine>
        <path d="M80 26C64 18 42 18 28 24V76C42 70 64 70 80 78C96 70 118 70 132 76V24C118 18 96 18 80 26V78" />
        <path d="M108 20V42L114 37L120 42V21" fill="var(--line-red)" />
      </Ink>
      {/* Lines of text on the pages */}
      <Ink fine className={far}>
        <path d="M38 36H70M38 46H70M38 56H64M90 36H122M90 46H122M90 56H114" />
      </Ink>
    </>
  );
}

const motifs = { piano: Piano, cube: Cube, f1: Flag, reading: Book };

export default function PosterMotif({ id }) {
  const Motif = motifs[id];
  if (!Motif) return null;
  return (
    <svg viewBox="0 0 160 90" aria-hidden="true" focusable="false">
      <Motif />
    </svg>
  );
}
