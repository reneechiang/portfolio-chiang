import { useEffect, useRef } from "react";
import { createTimeline, splitText, stagger, utils } from "animejs";
import Avatar from "@/components/art/Avatar";
import PlatformArt, { ScreenDoorLeaf, screenDoorLeafSize, screenDoorLeaves } from "@/components/art/Platform";
import Train, { TrainDoorLeaf, boardingDoorway, trainDoorLeafSize, trainStart } from "@/components/art/Train";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { art } from "@/content/content";
import styles from "./Platform.module.css";

const countdown = art.platform.countdown;

// The train's own layer is wider than the scene, so the whole train fits
// on it: it runs from x = 0 to 5120 in the scene's units.
const trainLayer = { left: 0, width: 5120 };
// A distance in scene units, as a share of the train layer's width, for
// moving the layer with a CSS transform
const alongLayer = (units) => `${(units / trainLayer.width) * 100}%`;

// CSS for a box placed at (x, y) with size (width, height) in scene units,
// inside a parent that is `outerWidth` by 1080 units
function placed({ x, y, width, height }, outerWidth) {
  return {
    left: `${(x / outerWidth) * 100}%`,
    top: `${(y / 1080) * 100}%`,
    width: `${(width / outerWidth) * 100}%`,
    height: `${(height / 1080) * 100}%`,
  };
}

// One door leaf drawn on its own small layer, so opening it only slides
// that picture
function LeafLayer({ id, style, size, children }) {
  return (
    <div id={id} className={styles.leaf} style={style}>
      <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true" focusable="false">
        {children}
      </svg>
    </div>
  );
}

// The arrival, as one timeline:
// 1. The board counts down. `words` are the countdown's words, split into
//    letters: each tick, the shown word's letters rise out of the board's
//    row and the next word's letters rise in after them.
// 2. As it reaches "Arriving", the train rushes in from the left, slows to
//    a crawl, and rocks back a touch as it stops.
// 3. The light above the door blinks twice, then the screen doors and the
//    train doors slide open together.
// With motion off, the board shows the last word and the train is already
// in with its doors open. Returns the timeline, or null.
function playArrival(stage, train, words, motion) {
  const last = words.length - 1;
  const light = stage.querySelector("#door-light");
  // Each leaf and which way it slides open, by its own width
  const leaves = [
    [stage.querySelector("#screen-door-left"), "-100%"],
    [stage.querySelector("#screen-door-right"), "100%"],
    [stage.querySelector("#train-door-left"), "-100%"],
    [stage.querySelector("#train-door-right"), "100%"],
  ];
  // Every letter starts below its row (out of sight), except the first word
  words.forEach((word, i) => utils.set(word.chars, { y: i === 0 ? "0%" : "100%" }));

  if (!motion) {
    words.forEach((word, i) => utils.set(word.chars, { y: i === last ? "0%" : "-100%" }));
    utils.set(train, { x: 0 });
    leaves.forEach(([leaf, open]) => utils.set(leaf, { x: open }));
    return null;
  }
  utils.set(train, { x: alongLayer(trainStart) });

  const tick = 800;
  const flip = { duration: 350, ease: "outCubic", delay: stagger(35) };
  const timeline = createTimeline();
  for (let i = 1; i <= last; i++) {
    timeline
      .add(words[i - 1].chars, { y: "-100%", ...flip }, i * tick)
      .add(words[i].chars, { y: ["100%", "0%"], ...flip }, i * tick + 120);
  }
  timeline.add(
    train,
    {
      x: [
        { to: alongLayer(6), duration: 3800, ease: "outCubic" },
        { to: alongLayer(0), duration: 500, ease: "inOutSine" },
      ],
    },
    last * tick - 300,
  );

  const stopped = last * tick - 300 + 4300;
  timeline.add(light, { opacity: [1, 0.15, 1, 0.15, 1], duration: 900, ease: "steps(1)" }, stopped);
  leaves.forEach(([leaf, open]) => {
    timeline.add(leaf, { x: ["0%", open], duration: 1100, ease: "inOutSine" }, stopped + 1000);
  });
  return timeline;
}

// The platform: the avatar waits at the screen doors while the next-train
// board counts down to the train. The board's clock shows the visitor's own
// time.
export default function Platform() {
  const stageRef = useRef(null);
  const trainRef = useRef(null);
  const motion = useMotionAllowed();

  useEffect(() => {
    const stage = stageRef.current;

    const clock = stage.querySelector("#board-clock");
    function showTime() {
      clock.textContent = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    }
    showTime();
    const clockTimer = setInterval(showTime, 15000);

    // Each word split into letters, each letter clipped to its row so it can
    // rise in from below
    const words = [...stage.querySelectorAll(`.${styles.word}`)].map((word) =>
      splitText(word, { chars: { wrap: "clip" }, accessible: false }),
    );
    const arrival = playArrival(stage, trainRef.current, words, motion);

    return () => {
      clearInterval(clockTimer);
      arrival?.revert();
      words.forEach((word) => word.revert());
    };
  }, [motion]);

  return (
    <div className={styles.screen}>
      <div ref={stageRef} className={styles.stage}>
        {/* Layers, back to front: the track wall, the train, the screen door
            leaves, then everything else in front. The parts that move (the
            train and each door leaf) have their own layers so the browser
            can slide them as pictures, instead of redrawing the sketched
            platform each frame. */}
        <div className={styles.layer}>
          <PlatformArt layer="back" />
        </div>
        <div ref={trainRef} className={styles.trainLayer}>
          <svg
            viewBox={`${trainLayer.left} 0 ${trainLayer.width} 1080`}
            aria-hidden="true"
            focusable="false"
          >
            <g id="train">
              <Train boardingLeaves={false} />
            </g>
          </svg>
          {/* The train door leaves, clipped to their doorway so they slide
              into the body */}
          <div className={styles.doorway} style={placed(boardingDoorway, trainLayer.width)}>
            <LeafLayer id="train-door-left" style={{ left: 0 }} size={trainDoorLeafSize}>
              <TrainDoorLeaf sealX={156} />
            </LeafLayer>
            <LeafLayer id="train-door-right" style={{ left: "50%" }} size={trainDoorLeafSize}>
              <TrainDoorLeaf sealX={0} />
            </LeafLayer>
          </div>
        </div>
        {screenDoorLeaves.map((leaf) => (
          <LeafLayer
            key={leaf.id}
            id={leaf.id}
            style={placed({ ...leaf, ...screenDoorLeafSize }, 1920)}
            size={screenDoorLeafSize}
          >
            <ScreenDoorLeaf numbered={leaf.numbered} />
          </LeafLayer>
        ))}
        <div className={styles.layer}>
          <PlatformArt layer="front" liveBoard avatar={<Avatar id="platform-avatar" />} />
        </div>
        <div className={styles.due} aria-hidden="true">
          {countdown.map((word) => (
            <span key={word} className={styles.word}>
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
