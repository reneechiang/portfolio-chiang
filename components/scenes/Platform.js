import { useEffect, useRef } from "react";
import { createTimeline, splitText, stagger, utils } from "animejs";
import Avatar from "@/components/art/Avatar";
import PlatformArt from "@/components/art/Platform";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { art } from "@/content/content";
import styles from "./Platform.module.css";

const countdown = art.platform.countdown;

// The arrival, as one timeline. `words` are the countdown's words, split
// into letters: each tick, the shown word's letters rise out of the board's
// row and the next word's letters rise in after them. With motion off, the
// board simply shows the last word. Returns the timeline, or null.
function playArrival(words, motion) {
  const last = words.length - 1;
  // Every letter starts below its row (out of sight), except the first word
  words.forEach((word, i) => utils.set(word.chars, { y: i === 0 ? "0%" : "100%" }));

  if (!motion) {
    words.forEach((word, i) => utils.set(word.chars, { y: i === last ? "0%" : "-100%" }));
    return null;
  }

  const tick = 800;
  const flip = { duration: 350, ease: "outCubic", delay: stagger(35) };
  const timeline = createTimeline();
  for (let i = 1; i <= last; i++) {
    timeline
      .add(words[i - 1].chars, { y: "-100%", ...flip }, i * tick)
      .add(words[i].chars, { y: ["100%", "0%"], ...flip }, i * tick + 120);
  }
  return timeline;
}

// The platform: the avatar waits at the screen doors while the next-train
// board counts down to the train. The board's clock shows the visitor's own
// time.
export default function Platform() {
  const stageRef = useRef(null);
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
    const arrival = playArrival(words, motion);

    return () => {
      clearInterval(clockTimer);
      arrival?.revert();
      words.forEach((word) => word.revert());
    };
  }, [motion]);

  return (
    <div className={styles.screen}>
      <div ref={stageRef} className={styles.stage}>
        <PlatformArt liveBoard avatar={<Avatar id="platform-avatar" />} />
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
