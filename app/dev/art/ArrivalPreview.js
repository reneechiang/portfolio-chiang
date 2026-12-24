"use client";

import { useState } from "react";
import Platform from "@/components/scenes/Platform";
import styles from "./page.module.css";

// The platform scene playing the arrival. "Replay" draws it from scratch
// (a new key), which starts the arrival again.
export default function ArrivalPreview() {
  const [round, setRound] = useState(0);

  return (
    <>
      <p className={styles.option}>
        <button type="button" onClick={() => setRound((count) => count + 1)}>
          Replay
        </button>
      </p>
      <div className={styles.scene}>
        <Platform key={round} />
      </div>
    </>
  );
}
