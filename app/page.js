"use client";

import { useState, useSyncExternalStore } from "react";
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

export default function Home() {
  const inBrowser = useInBrowser();
  const { recruiter } = useRecruiter();
  const { hasRidden, setHasRidden } = useHasRidden();
  const motion = useMotionAllowed();
  // Through the gate and waiting on the platform. Not saved: a reload
  // mid-intro starts again at the gate.
  const [atPlatform, setAtPlatform] = useState(false);
  // The intro screen fading out over the next one ("gate" or "platform"),
  // or null
  const [leaving, setLeaving] = useState(null);
  // The station being shown, or null while on the train.
  const [station, setStation] = useState(null);
  // The last station visited, so the train can put focus back on its stop.
  const [cameFrom, setCameFrom] = useState(null);

  function backToTrain() {
    setCameFrom(station);
    setStation(null);
  }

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
  function passGate() {
    setAtPlatform(true);
    setLeaving("gate");
  }
  function board() {
    setHasRidden(true);
    setLeaving("platform");
  }
  // Ends a fade, but not when the end of some animation inside bubbles up
  function faded(event) {
    if (event.target === event.currentTarget) setLeaving(null);
  }

  // Each screen is drawn under the one fading out above it, so they blend
  // into each other instead of through blank paper. The next screen is drawn
  // early, hidden underneath (and inert, so it can't be reached), because
  // drawing a sketched scene the first time takes the browser a moment, and
  // that pause would otherwise eat into the fade. (The train waits until
  // the gate has faded, while the board counts down, so the two pauses
  // don't land together.) The slots stay in the same
  // order, so React keeps each scene running as the next one appears.
  return (
    <>
      {(!intro || (atPlatform && leaving !== "gate")) && (
        <div className={styles.contents} inert={intro}>
          {station ? (
            <Station id={station} onSelect={setStation} onBack={backToTrain} />
          ) : (
            <Train onSelect={setStation} cameFrom={cameFrom} />
          )}
        </div>
      )}
      {(intro || leaving === "platform") && (
        <main
          className={`${styles.intro} ${leaving === "platform" ? styles.fading : ""}`}
          inert={leaving === "platform"}
          onAnimationEnd={faded}
        >
          <h1 className="visuallyHidden">{ui.ride.title}</h1>
          <div className={styles.screen} inert={!atPlatform}>
            <Platform playing={atPlatform} onBoarded={board} onSkip={skip} />
          </div>
          {(!atPlatform || leaving === "gate") && (
            <div
              className={`${styles.screen} ${leaving === "gate" ? styles.fading : ""}`}
              inert={leaving === "gate"}
              onAnimationEnd={faded}
            >
              <Gate onPassed={passGate} onSkip={skip} />
            </div>
          )}
        </main>
      )}
    </>
  );
}
