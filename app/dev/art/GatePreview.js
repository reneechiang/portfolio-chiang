"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Gate from "@/components/scenes/Gate";
import { useHasRidden } from "@/hooks/useHasRidden";
import styles from "./page.module.css";

// The working fare gate. Passing through counts once; "Reset" puts a fresh
// gate back (a new key makes React draw it from scratch).
export default function GatePreview() {
  const [passes, setPasses] = useState(0);
  const [round, setRound] = useState(0);
  const { setHasRidden } = useHasRidden();
  const router = useRouter();

  // Forgets that the intro was played, so the home page starts at the gate again
  function replay() {
    setHasRidden(false);
    router.push("/");
  }

  return (
    <>
      <p className={styles.option}>
        Drag the card onto the reader, or click it. Passed through: {passes}{" "}
        <button type="button" onClick={() => setRound((count) => count + 1)}>
          Reset
        </button>{" "}
        <button type="button" onClick={replay}>
          Replay the intro on the home page
        </button>
      </p>
      <div className={styles.scene}>
        <Gate key={round} onPassed={() => setPasses((count) => count + 1)} />
      </div>
    </>
  );
}
