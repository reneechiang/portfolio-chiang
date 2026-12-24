"use client";

import { useState } from "react";
import Gate from "@/components/scenes/Gate";
import styles from "./page.module.css";

// The working fare gate, with a count of how many times the card has
// touched the reader.
export default function GatePreview() {
  const [taps, setTaps] = useState(0);

  return (
    <>
      <p className={styles.option}>
        Drag the card onto the reader, or click it. Reader taps: {taps}
      </p>
      <div className={styles.scene}>
        <Gate onTap={() => setTaps((count) => count + 1)} />
      </div>
    </>
  );
}
