"use client";

import { useState } from "react";
import Platform from "@/components/scenes/Platform";
import { unlockSound } from "@/hooks/useSound";
import styles from "./page.module.css";

// The platform scene playing the arrival. "Replay" draws it from scratch
// (a new key), which starts the arrival again. It also turns sound on, as
// tapping the card does at the gate.
export default function ArrivalPreview() {
  const [round, setRound] = useState(0);

  function replay() {
    unlockSound();
    setRound((count) => count + 1);
  }

  return (
    <>
      <p className={styles.option}>
        <button type="button" onClick={replay}>
          Replay
        </button>
      </p>
      <div className={styles.scene}>
        <Platform key={round} />
      </div>
    </>
  );
}
