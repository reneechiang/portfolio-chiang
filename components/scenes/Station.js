import { useEffect, useRef, useState } from "react";
import { waapi } from "animejs";
import Avatar from "@/components/art/Avatar";
import StationPlatform, { avatarSpot } from "@/components/art/StationPlatform";
import About from "@/components/stations/About";
import Contact from "@/components/stations/Contact";
import Experience from "@/components/stations/Experience";
import Projects from "@/components/stations/Projects";
import Resume from "@/components/stations/Resume";
import Skills from "@/components/stations/Skills";
import RouteMap from "@/components/ui/RouteMap";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { stations, ui } from "@/content/content";
import styles from "./Station.module.css";

// Which section each station shows
const sections = {
  about: About,
  experience: Experience,
  projects: Projects,
  skills: Skills,
  resume: Resume,
  contact: Contact,
};

// The avatar's layer: a box round her, in scene units, with her feet at
// (0, 0), drawn at her size on this platform
const avatarBox = { left: -140, top: -550, width: 280, height: 560 };
const avatarLayer = {
  x: avatarSpot.x + avatarBox.left * avatarSpot.scale,
  y: avatarSpot.y + avatarBox.top * avatarSpot.scale,
  width: avatarBox.width * avatarSpot.scale,
  height: avatarBox.height * avatarSpot.scale,
};

// The first-person view: the camera a step past where she stands, so the
// wall fills more of the screen. The stage's transform-origin (in the CSS)
// is the point it moves towards.
const firstPerson = "scale(1.2)";

// CSS for a box at (x, y) with size (width, height), in the scene's
// 1920 by 1080 units
function placed({ x, y, width, height }) {
  return {
    left: `${(x / 1920) * 100}%`,
    top: `${(y / 1080) * 100}%`,
    width: `${(width / 1920) * 100}%`,
    height: `${(height / 1080) * 100}%`,
  };
}

// The avatar as the camera passes her. She is much nearer the camera than
// the wall, so she slides and grows much faster than it does, and fades
// only once she's well on her way.
const passingBy = [
  { transform: "translateX(0%) scale(1)", opacity: 1 },
  { transform: "translateX(-70%) scale(1.35)", opacity: 1, offset: 0.45 },
  { transform: "translateX(-190%) scale(1.9)", opacity: 0 },
];

// Stepping onto the platform: after a beat (while the paper lifts), the
// camera moves forward past her right shoulder into first person. She
// passes out of the view to the left, growing as the camera goes by her
// and fading, and the wall settles a little bigger. Both moves run on the
// browser's own animation engine (waapi). `onDone` is called once the view
// has settled. Returns something to revert.
function playStepOff({ stage, avatar, onDone }) {
  const beat = 500;
  const camera = waapi.animate(stage, {
    transform: ["scale(1)", firstPerson],
    duration: 1400,
    delay: beat,
    ease: "inOutSine",
    onComplete: onDone,
  });
  const passing = avatar.animate(passingBy, {
    duration: 1100,
    delay: beat + 100,
    easing: "ease-in",
    fill: "forwards",
  });
  return {
    revert() {
      camera.revert();
      passing.cancel();
    },
  };
}

// Heading back to the train: the zoom in reverse. The camera pulls back out
// of first person and she slides back into view from the left, seen from
// behind again. `onBack` is called on the way, so the page can fade to
// paper while the view is still moving. Returns something to revert.
function playStepBack({ stage, avatar, onBack }) {
  const camera = waapi.animate(stage, {
    transform: [firstPerson, "scale(1)"],
    duration: 1200,
    delay: 150,
    ease: "inOutSine",
  });
  const returning = avatar.animate([...passingBy].reverse(), {
    duration: 1000,
    delay: 150,
    easing: "ease-out",
    fill: "forwards",
  });
  const handOver = setTimeout(onBack, 950);
  return {
    revert() {
      camera.revert();
      returning.cancel();
      clearTimeout(handOver);
    },
  };
}

// One stop on the line, after stepping off the train: the platform with the
// station's tile wall and name, the station's section once in first person,
// the mini route map and a way back to the train. The zoom into first person
// plays once, on stepping off: picking another stop on the mini map
// (`onSelect`) swaps in that station's wall and section, staying in first
// person. With motion off it starts in first person, and going back to the
// train doesn't zoom out.
export default function Station({ id, onSelect, onBack }) {
  const station = stations.find((s) => s.id === id);
  const Section = sections[id];
  const motion = useMotionAllowed();
  const stageRef = useRef(null);
  const avatarRef = useRef(null);
  const headingRef = useRef(null);
  // Whether the zoom has finished, so the section can show
  const [zoomed, setZoomed] = useState(false);
  const settled = !motion || zoomed;
  // Heading back to the train, while the view zooms back out
  const [leaving, setLeaving] = useState(false);
  // The latest onBack, kept in a ref so the page drawing a new one doesn't
  // restart the zoom out
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  });

  useEffect(() => {
    if (!motion) return;
    const stepOff = playStepOff({
      stage: stageRef.current,
      avatar: avatarRef.current,
      onDone: () => setZoomed(true),
    });
    return () => stepOff.revert();
  }, [motion]);

  useEffect(() => {
    if (!leaving) return;
    const stepBack = playStepBack({
      stage: stageRef.current,
      avatar: avatarRef.current,
      onBack: () => onBackRef.current(),
    });
    return () => stepBack.revert();
  }, [leaving]);

  function back() {
    if (motion) setLeaving(true);
    else onBack();
  }

  // Once the section shows, move keyboard and screen reader focus to the
  // station's name, so visitors land at the top of what just appeared
  useEffect(() => {
    if (settled) headingRef.current.focus();
  }, [settled, id]);

  return (
    // --tile is this station's colour, for anything inside it
    <main className={styles.page} style={{ "--tile": `var(--tile-${station.id})` }}>
      <div className={styles.screen}>
        <div
          ref={stageRef}
          className={styles.stage}
          // Settled in first person, it stays there
          style={settled ? { transform: firstPerson } : undefined}
        >
          <div className={`${styles.layer} ${styles.backdrop}`}>
            <StationPlatform id={id} />
          </div>
          {(!settled || leaving) && (
            <div ref={avatarRef} className={styles.avatar} style={placed(avatarLayer)}>
              <svg
                viewBox={`${avatarBox.left} ${avatarBox.top} ${avatarBox.width} ${avatarBox.height}`}
                aria-hidden="true"
                focusable="false"
              >
                <Avatar id="station-avatar" />
              </svg>
            </div>
          )}
        </div>
      </div>
      {settled && (
        // The section, in its station furniture, mounted over the middle of
        // the wall: the column scrolls, the wall stays put
        <div className={styles.content} data-scroller>
          {/* A new column for each station, so it rises in afresh */}
          <div key={id} className={leaving ? `${styles.column} ${styles.leaving}` : styles.column}>
            <div className={styles.mapSign}>
              <RouteMap current={id} onSelect={onSelect} size="mini" />
            </div>
            <h1 ref={headingRef} tabIndex={-1} className={styles.name}>
              {station.name}
            </h1>
            {Section && <Section />}
          </div>
        </div>
      )}
      <button type="button" className={styles.back} onClick={back} disabled={leaving}>
        {ui.station.backToTrain}
      </button>
    </main>
  );
}
