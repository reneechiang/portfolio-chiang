"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import RecruiterView from "@/components/RecruiterView";
import Gate from "@/components/scenes/Gate";
import Platform from "@/components/scenes/Platform";
import Station from "@/components/scenes/Station";
import Train from "@/components/scenes/Train";
import { ui } from "@/content/content";
import { useHasRidden } from "@/hooks/useHasRidden";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { useRecruiter } from "@/hooks/useRecruiter";
import styles from "./page.module.css";

// True in the browser, false on the server and while the page first loads
const noChanges = () => () => {};
function useInBrowser() {
  return useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
}

// How long the paper takes to close, how long it stays closed (on top of
// the moment the next scene takes to draw), and how long it takes to lift,
// in ms, for each change of scene. Stepping aboard is slower, like pausing
// in the doorway before the carriage appears.
const PAPER = {
  toPlatform: { close: 350, hold: 0, open: 450 },
  toTrain: { close: 500, hold: 250, open: 600 },
};

export default function Home() {
  const inBrowser = useInBrowser();
  const { recruiter } = useRecruiter();
  const { hasRidden, setHasRidden } = useHasRidden();
  const motion = useMotionAllowed();
  // Through the gate and waiting on the platform. Not saved: a reload
  // mid-intro starts again at the gate.
  const [atPlatform, setAtPlatform] = useState(false);
  // The paper that briefly covers the screen between intro scenes:
  // "closing" (fading in), "closed" (the scenes swap under it), "opening"
  // (fading away), or null when there is none
  const [cover, setCover] = useState(null);
  // The swap to make once the paper has closed, and the paper's timing
  const swapRef = useRef(null);
  const [paper, setPaper] = useState(PAPER.toPlatform);
  // The station being shown, or null while on the train.
  const [station, setStation] = useState(null);
  // The last station visited, so the train can put focus back on its stop.
  const [cameFrom, setCameFrom] = useState(null);

  function backToTrain() {
    setCameFrom(station);
    setStation(null);
  }

  // Once the scenes have swapped, wait two frames, so the new one has been
  // drawn, and then the paper's hold, before it lifts
  useEffect(() => {
    if (cover !== "closed") return;
    let second;
    let hold;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        hold = setTimeout(() => setCover("opening"), paper.hold);
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      clearTimeout(hold);
    };
  }, [cover, paper]);

  // The saved choices live in the browser, so the server can't know which
  // screen to show. Waiting keeps returning visitors from seeing the gate
  // flash before the train.
  if (!inBrowser) return <main />;
  if (recruiter) return <RecruiterView />;

  // The intro plays once: through the fare gate, then the train arrives and
  // the avatar boards. Boarding or skipping saves that it's been ridden.
  // With reduced motion it's left out, and the ride starts on the train.
  const intro = !hasRidden && motion;
  const skip = () => setHasRidden(true);

  // Between scenes the view keeps moving while the paper closes over it.
  // The next scene is only drawn once the paper covers everything, so the
  // browser never has to show two sketched scenes at once, and the moment it
  // takes to draw the new one is hidden.
  function coverThen(swap, timing) {
    swapRef.current = swap;
    setPaper(timing);
    setCover("closing");
  }
  // Moves the paper on when its fade ends (but not when the end of some
  // other animation bubbles up)
  function coverMoved(event) {
    if (event.target !== event.currentTarget) return;
    if (cover === "closing") {
      swapRef.current?.();
      swapRef.current = null;
      setCover("closed");
    } else if (cover === "opening") {
      setCover(null);
    }
  }

  return (
    <>
      {intro ? (
        <main className={styles.intro}>
          <h1 className="visuallyHidden">{ui.ride.title}</h1>
          {atPlatform ? (
            <Platform onBoarded={() => coverThen(() => setHasRidden(true), PAPER.toTrain)} onSkip={skip} />
          ) : (
            <Gate onPassed={() => coverThen(() => setAtPlatform(true), PAPER.toPlatform)} onSkip={skip} />
          )}
        </main>
      ) : station ? (
        <Station id={station} onSelect={setStation} onBack={backToTrain} />
      ) : (
        <Train onSelect={setStation} cameFrom={cameFrom} />
      )}
      {cover && (
        <div
          className={`${styles.cover} ${styles[cover]}`}
          style={{ animationDuration: `${cover === "opening" ? paper.open : paper.close}ms` }}
          onAnimationEnd={coverMoved}
          aria-hidden="true"
        />
      )}
    </>
  );
}
