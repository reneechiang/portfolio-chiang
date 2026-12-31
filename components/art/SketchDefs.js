// Shared SVG filters for the sketchbook look. Rendered once in the layout, so
// any SVG on the page can use them with filter="url(#ink)" or "url(#wash)".
export default function SketchDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute" }}
    >
      <defs>
        {/* Ink: slow, smooth noise bends every line by a pixel or
            two, so strokes look hand-drawn instead of ruler-straight. The fixed
            seed keeps the wobble the same on every visit. userSpaceOnUse sizes
            the filter by the whole drawing, not the shape, so a perfectly
            straight line (zero height) isn't cut away. The region reaches
            well past the sides, for drawings like the concourse's back wall
            that are drawn wider than the canvas and then scaled down. */}
        <filter
          id="ink"
          filterUnits="userSpaceOnUse"
          x="-30%"
          y="-5%"
          width="160%"
          height="110%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.01"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Fine ink: the same wobble at half strength, for small things
            drawn close up (like the Wingyan card), where the full wobble
            would make their outlines lumpy. */}
        <filter
          id="ink-fine"
          filterUnits="userSpaceOnUse"
          x="-30%"
          y="-5%"
          width="160%"
          height="110%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.01"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Wash: softens the edges of flat fills, like watercolour. */}
        <filter
          id="wash"
          filterUnits="userSpaceOnUse"
          x="-30%"
          y="-5%"
          width="160%"
          height="110%"
        >
          <feGaussianBlur stdDeviation="1.5" />
        </filter>

        {/* Glow: a wide blur for the few lit things, like the gate reader.
            The region is twice the shape's size so the blur isn't cut off. */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>

        {/* Light pool: warm light fading out from the middle, for the soft
            pools lamps and lit windows cast at night. Used as a fill on an
            ellipse, so it needs no blur. */}
        <radialGradient id="light-pool">
          <stop offset="0" stopColor="var(--window-light)" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="var(--window-light)" stopOpacity="0.25" />
          <stop offset="1" stopColor="var(--window-light)" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
