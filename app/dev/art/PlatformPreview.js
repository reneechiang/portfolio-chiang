"use client";

import { useState } from "react";
import Avatar from "@/components/art/Avatar";
import Platform from "@/components/art/Platform";
import styles from "./page.module.css";

// The platform scene, with switches for the train and the avatar.
export default function PlatformPreview() {
  const [trainIn, setTrainIn] = useState(false);
  const [showAvatar, setShowAvatar] = useState(true);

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
      <label className={styles.option}>
        <input
          type="checkbox"
          checked={showAvatar}
          onChange={(event) => setShowAvatar(event.target.checked)}
        />{" "}
        Avatar waiting
      </label>
      <div className={styles.scene}>
        <Platform trainIn={trainIn} avatar={showAvatar ? <Avatar /> : null} />
      </div>
    </>
  );
}
