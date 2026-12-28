import { useEffect, useRef } from "react";
import { createTimeline, splitText, stagger, steps, utils, waapi } from "animejs";
import Avatar from "@/components/art/Avatar";
import PlatformArt, { ScreenDoorLeaf, screenDoorLeafSize, screenDoorLeaves } from "@/components/art/Platform";
import Train, { TrainDoorLeaf, boardingDoorway, trainDoorLeafSize, trainStart } from "@/components/art/Train";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { useSound } from "@/hooks/useSound";
import { art, ui } from "@/content/content";
import styles from "./Platform.module.css";

const countdown = art.platform.countdown;

// The train's own layer is wider than the scene, so the whole train fits
// on it: it runs from x = 0 to 5120 in the scene's units.
const trainLayer = { left: 0, width: 5120 };
// A distance in scene units, as a share of the train layer's width, for
// moving the layer with a CSS transform
const alongLayer = (units) => `${(units / trainLayer.width) * 100}%`;

// Where the avatar stands (her feet), where she reaches the doorway, and
// where she is once she's stepped inside, smaller as she gets further from
// the camera
const standing = { x: 620, y: 1040 };
const doorway = { x: 960, y: 806, scale: 0.72 };
const aboard = { x: 960, y: 776, scale: 0.64 };
// Her layer: a box round her, in scene units, with her feet at (0, 0)
const avatarBox = { left: -140, top: -550, width: 280, height: 560 };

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
// 0. The view settles back as if just stepped onto the platform (the fare
//    gate's walk-through fades into this).
// 1. The board counts down. `words` are the countdown's words, split into
//    letters: each tick, the shown word's letters rise out of the board's
//    row and the next word's letters rise in after them.
// 2. As it reaches "Arriving", the train rushes in from the left, slows to
//    a crawl, and rocks back a touch as it stops.
// 3. The light above the door blinks twice, then the screen doors and the
//    train doors slide open together.
// 4. The avatar walks to the doorway, getting smaller as she goes, and fades
//    as she steps inside. The view follows her into the doorway, and
//    `onBoarded` is called on the way, so the page can fade to paper while
//    the view is still moving.
// Sounds play along through `sound(name, options)`: the train's rumble as it
// slides in (fading as it stops), the announcement as the board says
// "Arriving", and the chime with the doors sliding as they open.
// With motion off, the board shows the last word and the train is already
// in with its doors open, and the avatar waits. Returns something to
// revert, or null.
//
// The view's two moves (settling back at the start, following her into the
// doorway at the end) are handed to the browser's own animation engine
// (waapi) as plain transforms. The browser runs those apart from the page's
// scripts, so they stay smooth even while the page is busy, as it is just
// before and after a scene changes.
function playArrival({ stage, train, avatar, words, motion, sound, onBoarded }) {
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
  // The view starts a little closer, and settles back once it plays
  stage.style.transform = "scale(1.15)";

  const camera = [waapi.animate(stage, { transform: ["scale(1.15)", "scale(1)"], duration: 1400, ease: "outCubic" })];
  const tick = 800;
  const flip = { duration: 350, ease: "outCubic", delay: stagger(35) };
  const timeline = createTimeline();
  for (let i = 1; i <= last; i++) {
    timeline
      .add(words[i - 1].chars, { y: "-100%", ...flip }, i * tick)
      .add(words[i].chars, { y: ["100%", "0%"], ...flip }, i * tick + 120);
  }
  const slideStart = last * tick - 300;
  const slide = 4300;
  timeline
    .add(
      train,
      {
        x: [
          { to: alongLayer(6), duration: 3800, ease: "outCubic" },
          { to: alongLayer(0), duration: 500, ease: "inOutSine" },
        ],
      },
      slideStart,
    )
    // The rumble is a steady recording, so only the slide's length of it
    // plays, softer than the other sounds: it swells as the train comes
    // into the station and dies away as it stops
    .call(() => sound("arrival", { duration: slide / 1000, level: 0.6, fadeIn: 1.2, fadeOut: 1.5 }), slideStart)
    .call(() => sound("mindTheGap"), last * tick + 400);

  const stopped = slideStart + slide;
  const doorsOpen = stopped + 1000;
  timeline.add(light, { opacity: [1, 0.15, 1, 0.15, 1], duration: 900, ease: steps(1) }, stopped);
  leaves.forEach(([leaf, open]) => {
    timeline.add(leaf, { x: ["0%", open], duration: 1100, ease: "inOutSine" }, doorsOpen);
  });
  timeline.call(() => {
    sound("chime");
    // Only the doors sliding: from where they start moving in the
    // recording to just after they thud open, which lands as the leaves
    // finish opening
    sound("doorOpen", { offset: 1.3, duration: 2.4, fadeOut: 0.8 });
  }, doorsOpen);

  // The paper starts to close halfway through the view's move into the
  // doorway, so it covers the view before the move ends, as at the gate
  const inDoorway = walkAboard(timeline, avatar, stopped + 1700);
  timeline
    .call(() => {
      camera.push(waapi.animate(stage, { transform: ["scale(1)", "scale(1.9)"], duration: 1000, ease: "inQuad" }));
    }, inDoorway - 200)
    .call(onBoarded, inDoorway + 300);
  return {
    revert() {
      timeline.revert();
      camera.forEach((move) => move.revert());
      stage.style.transform = "";
    },
  };
}

// Adds the avatar's walk to the doorway to `timeline`, starting at `start`.
// She swaps her standing pose for the walking one, steps through its six
// frames about eight times a second while her layer moves and shrinks, and
// fades as she steps in. Returns when she reaches the doorway.
function walkAboard(timeline, avatar, start) {
  const toDoor = 1800;
  const stepIn = 500;
  const walk = toDoor + stepIn;
  // A point as her layer's offset from where she stands, in percentages of
  // the layer, which is one box in scene units
  const offset = (point) => ({
    x: `${((point.x - standing.x) / avatarBox.width) * 100}%`,
    y: `${((point.y - standing.y) / avatarBox.height) * 100}%`,
  });
  const standingPose = avatar.querySelector("#platform-avatar");
  const frames = [...avatar.querySelectorAll("[id^='platform-walker-walk-']")];
  const show = (el, shown) => el.setAttribute("display", shown ? "inline" : "none");
  const step = { count: 0 };

  timeline
    .call(() => {
      show(standingPose, false);
      show(avatar.querySelector("#platform-walking"), true);
    }, start)
    .add(
      step,
      {
        count: walk / 125,
        duration: walk,
        ease: "linear",
        onUpdate: () => {
          const frame = Math.floor(step.count) % frames.length;
          frames.forEach((el, i) => show(el, i === frame));
        },
      },
      start,
    )
    .add(avatar, { ...offset(doorway), scale: doorway.scale, duration: toDoor, ease: "inSine" }, start)
    .add(avatar, { ...offset(aboard), scale: aboard.scale, duration: stepIn, ease: "outSine" }, start + toDoor)
    .add(avatar, { opacity: 0, duration: stepIn, ease: "linear" }, start + toDoor);
  return start + toDoor;
}

// The platform: the avatar waits at the screen doors while the next-train
// board counts down to the train. The board's clock shows the visitor's own
// time.
// With onSkip, a "Skip intro" button lets the visitor go straight aboard.
export default function Platform({ onBoarded, onSkip }) {
  const stageRef = useRef(null);
  const trainRef = useRef(null);
  const avatarRef = useRef(null);
  const motion = useMotionAllowed();
  const { play } = useSound();
  // Kept in refs so a new callback, or a new volume, doesn't restart the
  // arrival
  const onBoardedRef = useRef(onBoarded);
  const playRef = useRef(play);
  useEffect(() => {
    onBoardedRef.current = onBoarded;
    playRef.current = play;
  });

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
    // Each sound that starts, so leaving the scene early (Skip) can stop it
    const stops = [];
    const sound = (name, options) => stops.push(playRef.current(name, 0, options));
    const arrival = playArrival({
      stage,
      train: trainRef.current,
      avatar: avatarRef.current,
      words,
      motion,
      sound,
      onBoarded: () => onBoardedRef.current?.(),
    });

    return () => {
      clearInterval(clockTimer);
      arrival?.revert();
      stops.forEach((stop) => stop());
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
          <PlatformArt layer="front" liveBoard />
        </div>
        {/* The avatar on her own layer, standing, with her walking pose
            hidden until she boards */}
        <div
          ref={avatarRef}
          className={styles.avatar}
          style={placed({ ...avatarBox, x: standing.x + avatarBox.left, y: standing.y + avatarBox.top }, 1920)}
        >
          <svg
            viewBox={`${avatarBox.left} ${avatarBox.top} ${avatarBox.width} ${avatarBox.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <Avatar id="platform-avatar" />
            <g id="platform-walking" display="none">
              <Avatar id="platform-walker" pose="walk" />
            </g>
          </svg>
        </div>
        <div className={styles.due} aria-hidden="true">
          {countdown.map((word) => (
            <span key={word} className={styles.word}>
              {word}
            </span>
          ))}
        </div>
      </div>
      {onSkip && (
        <button type="button" className={styles.skip} onClick={onSkip}>
          {ui.platform.skip}
        </button>
      )}
    </div>
  );
}
