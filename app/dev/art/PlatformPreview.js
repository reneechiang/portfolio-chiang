"use client";

import { useState } from "react";
import Platform from "@/components/art/Platform";
import styles from "./page.module.css";

// The platform scene, with a switch to show it with or without the train.
export default function PlatformPreview() {
  const [trainIn, setTrainIn] = useState(false);

  return (
    <>
      <label className={styles.option}>
        <input
          type="checkbox"
          checked={trainIn}
          onChange={(event) => setTrainIn(event.target.checked)}
        />{" "}
        Train at the platform
      </label>
      <div className={styles.scene}>
        <Platform trainIn={trainIn} />
      </div>
    </>
  );
}
