"use client";

import { memo, useEffect } from "react";
import { animate } from "animejs";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { Ink } from "./Sketch";
import art from "./avatarArt";
import styles from "./Avatar.module.css";

// Renee's avatar: long, wavy, blue-black hair, a big navy puffer jacket over a
// light grey hoodie, very wide dark green pleated trousers and brown shoes.
// She is the one fully coloured figure in the scenes.
//
// <Avatar pose="back" />           standing from behind, hands in her pockets
// <Avatar pose="threeQuarter" />   standing, turned toward the viewer's right
// <Avatar pose="walk" frame={1} /> walking away; all six frames of the step
//                                  cycle are drawn as #walk-1 to #walk-6 and
//                                  only `frame` shows
//
// The shapes come from avatarArt.js, traced from her reference sheet: for
// each part, its flat colour, darker and lighter wash patches, and the ink
// lines. Here they are drawn in the scenes' ink-and-wash style. She is drawn
// in a 260 × 580 box (the sketch filters only cover positive coordinates),
// then moved up so (0, 0) falls between her feet and scaled to about 466
// units tall, the right size at the front of the platform. A scene places her
// by drawing <Avatar /> inside its #avatar-spot group.
//
// Ids start with `id` (default "avatar"), so pass a different one when more
// than one avatar is on a page. Standing, her hair and hoodie hem
// (`${id}-hair`, `${id}-hem`) sway slowly, unless motion is turned off.

// Back to front. Each part is traced whole, as if her hair were lifted off,
// so the hair covers what lies under it and nothing opens up as it sways.
const PARTS = [
  ["pants", "var(--avatar-pants)"],
  ["shoe", "var(--avatar-shoes)"],
  ["skin", "var(--avatar-skin)"],
  ["hoodie", "var(--avatar-hoodie)"],
  ["hem", "var(--avatar-hoodie)"],
  ["jacket", "var(--avatar-jacket)"],
  ["hair", "var(--avatar-hair)"],
];

// Turns traced loops back into smooth SVG paths. Each loop is a start point
// and then steps from point to point, in tenths of a unit; loops are split by
// "|". The curve runs through the middle of each step, bending at the points.
function toPath(text) {
  if (!text) return null;
  return text
    .split("|")
    .map((loop) => {
      let x = 0;
      let y = 0;
      const pts = loop.split(" ").map((step) => {
        const [dx, dy] = step.split(",");
        x += Number(dx);
        y += Number(dy);
        return [x / 10, y / 10];
      });
      const mid = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
      let d = `M${mid(pts[pts.length - 1], pts[0])}`;
      pts.forEach((p, i) => {
        d += `Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % pts.length])}`;
      });
      return d + "Z";
    })
    .join("");
}

// One part: a flat colour wash with a soft shadow wash, then its ink outline
// in the scene's ink colour. Inner lines (seams, pockets, hair over her face)
// are traced shapes, so they are filled, and stay dark by day and night like
// her colours.
function Part({ name, shapes, color, id, children }) {
  const fill = toPath(shapes.fill);
  return (
    <g id={id} className={id ? styles.sways : undefined} fillRule="evenodd">
      <g filter="url(#wash)">
        <path d={fill} fill={color} />
        {shapes.shade && <path d={toPath(shapes.shade)} className={styles.shade} />}
      </g>
      {/* Hair and hoodie surround her skin and are drawn over it, so their
          outlines are its edge; a second line there would look doubled */}
      {name !== "skin" && (
        <Ink>
          <path d={fill} />
        </Ink>
      )}
      {/* Her face is too small for the ink wobble, so its lines stay exact */}
      {shapes.lines && (
        <g filter={name === "skin" ? undefined : "url(#ink)"}>
          {/* On the trousers these are folds, so they stay soft */}
          <path d={toPath(shapes.lines)} className={name === "pants" ? styles.fold : styles.detail} />
        </g>
      )}
      {children}
    </g>
  );
}

// Her eyes and nose, drawn by hand where the reference has them, so both
// eyes carry the same weight: a lash line with a small flick, an iris with a
// pupil and catchlight, a faint lower lid and brow. The far eye is narrower,
// as her face turns away from us.
function Features() {
  const eyes = [
    { lash: "M116.4 121.9Q122.8 118.6 130.4 120.8L130.2 121.9Q122.8 120 116.8 122.9Z", flick: "M117 122.2L114.6 123.6", iris: [125.4, 124, 2.9, 2.9], lid: "M119 126.4Q124.5 127.2 129.4 126", brow: "M119.8 118.2Q122.6 117.2 125.4 117.6" },
    { lash: "M142.4 121Q146.6 119.4 150.8 121.2L150.6 122.2Q146.6 120.6 142.6 122Z", flick: "M150.4 121.6L152.4 122.8", iris: [146.6, 124, 2.3, 2.8], lid: "M143.6 126.2Q146.8 126.9 149.8 126", brow: "M143.6 118.2Q145.8 117.2 148 117.6" },
  ];
  return (
    <g className={styles.features}>
      {eyes.map(({ lash, flick, iris: [cx, cy, rx, ry], lid, brow }) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--avatar-eyes)" />
          <ellipse cx={cx} cy={cy + 0.2} rx={rx * 0.45} ry={ry * 0.45} className={styles.pupil} />
          <circle cx={cx + rx * 0.35} cy={cy - ry * 0.4} r="0.55" fill="#fff" />
          <path d={lash} className={styles.lash} />
          <path d={flick} />
          <path d={lid} className={styles.faint} />
          <path d={brow} className={styles.faint} />
        </g>
      ))}
      <path d="M144.6 129.2Q145.9 131.3 143.9 132.6" className={styles.faint} />
      {/* Her jaw, from the edge of her face below her ear, round her chin to
          her far cheek where the neck begins, so her face reads apart from
          her neck */}
      <path d="M104 132.5Q116 148 132 153.6Q139 154.8 144 150.2" />
    </g>
  );
}

// A few lines over her hair that show the round shape of her head: the
// parting at her crown and strands curving away from it.
function HeadLines() {
  return (
    <g className={`${styles.features} ${styles.hairLines}`}>
      <path d="M121.5 76.5Q125.5 86 128.5 99" />
      <path d="M118.5 78Q109 84 104.5 97" className={styles.faint} />
      <path d="M125 77Q138 80 146.5 92" className={styles.faint} />
    </g>
  );
}

function Figure({ shapes, id, face }) {
  return PARTS.map(([part, color]) =>
    shapes[part] ? (
      <Part
        key={part}
        name={part}
        shapes={shapes[part]}
        color={color}
        id={id && (part === "hair" || part === "hem") ? `${id}-${part}` : undefined}
      >
        {face && part === "skin" && <Features />}
        {face && part === "hair" && <HeadLines />}
      </Part>
    ) : null
  );
}

// A slow back-and-forth turn around the part's top edge. It starts halfway,
// where the part is at rest, so nothing jumps when it begins.
function sway(target, angle, duration) {
  return animate(target, {
    rotate: [-angle, angle],
    duration,
    ease: "inOutSine",
    loop: true,
    alternate: true,
  }).seek(duration / 2);
}

function Avatar({ id = "avatar", pose = "back", frame = 1 }) {
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion || pose === "walk") return;
    // different lengths, so hair and hem drift in and out of step
    const hair = sway(`#${id}-hair`, 1.2, 3600);
    const hem = sway(`#${id}-hem`, 1, 4300);
    // revert puts both parts back at rest
    return () => {
      hair.revert();
      hem.revert();
    };
  }, [motion, pose, id]);

  return (
    <g id={id} transform="scale(0.92) translate(-130 -580)">
      {pose === "walk" ? (
        [1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n} id={`${id}-walk-${n}`} display={n === frame ? undefined : "none"}>
            <Figure shapes={art[`walk${n}`]} />
          </g>
        ))
      ) : (
        <Figure shapes={art[pose]} id={id} face={pose === "threeQuarter"} />
      )}
    </g>
  );
}

// Memoised: a big drawing that React can skip redrawing when the page around
// it changes (for example as one scene hands over to the next), as long as
// its props are the same
export default memo(Avatar);
