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
import { useAmbience } from "@/hooks/useSound";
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

// How long the paper takes to close and to lift, in ms
const PAPER = { close: 350, open: 450 };

export default function Home() {
  const inBrowser = useInBrowser();
  const { recruiter } = useRecruiter();
  const { hasRidden, setHasRidden } = useHasRidden();
  const motion = useMotionAllowed();
  // Through the gate and waiting on the platform. Not saved: a reload
  // mid-intro starts again at the gate.
  const [atPlatform, setAtPlatform] = useState(false);
  // The paper that briefly covers the screen between scenes:
  // "closing" (fading in), "closed" (the scenes swap under it), "opening"
  // (fading away), or null when there is none
  const [cover, setCover] = useState(null);
  // The swap to make once the paper has closed
  const swapRef = useRef(null);
  // The station being shown, or null while on the train.
  const [station, setStation] = useState(null);
  // The station the train is at: the last one visited, or null at Wingyan,
  // where the ride starts. Not saved: a reload starts at Wingyan.
  const [at, setAt] = useState(null);

  // The station's murmur loops on the concourse, the platform and every
  // station, but not on the train, where the ride has its own sounds. It
  // starts only once the card tap (or a stop picked) turns sound on.
  const onFoot = (!hasRidden && motion) || station !== null;
  useAmbience(!recruiter && onFoot ? "station" : null);

  function backToTrain() {
    setAt(station);
    setStation(null);
  }

  // Once the scenes have swapped, wait two frames, so the new one has been
  // drawn, before the paper lifts
  useEffect(() => {
    if (cover !== "closed") return;
    let second;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setCover("opening"));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [cover]);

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
  function coverThen(swap) {
    swapRef.current = swap;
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
            <Platform onBoarded={() => coverThen(() => setHasRidden(true))} onSkip={skip} />
          ) : (
            <Gate onPassed={() => coverThen(() => setAtPlatform(true))} onSkip={skip} />
          )}
        </main>
      ) : station ? (
        <Station id={station} onSelect={setStation} onBack={() => coverThen(backToTrain)} />
      ) : (
        <Train onSelect={setStation} onArrive={(id) => coverThen(() => setStation(id))} at={at} />
      )}
      {cover && (
        <div
          className={`${styles.cover} ${styles[cover]}`}
          style={{ animationDuration: `${cover === "opening" ? PAPER.open : PAPER.close}ms` }}
          onAnimationEnd={coverMoved}
          aria-hidden="true"
        />
      )}
    </>
  );
}
