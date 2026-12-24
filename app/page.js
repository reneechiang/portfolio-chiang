"use client";

import { useState, useSyncExternalStore } from "react";
import RecruiterView from "@/components/RecruiterView";
import Gate from "@/components/scenes/Gate";
import Station from "@/components/scenes/Station";
import Train from "@/components/scenes/Train";
import { ui } from "@/content/content";
import { useHasRidden } from "@/hooks/useHasRidden";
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
  if (!hasRidden) {
    return (
      <main className={styles.gate}>
        <h1 className="visuallyHidden">{ui.ride.title}</h1>
        <Gate onPassed={() => setHasRidden(true)} onSkip={() => setHasRidden(true)} />
      </main>
    );
  }
  if (station) {
    return <Station id={station} onSelect={setStation} onBack={backToTrain} />;
  }
  return <Train onSelect={setStation} cameFrom={cameFrom} />;
}
