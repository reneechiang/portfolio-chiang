"use client";

import { useState } from "react";
import Avatar from "@/components/art/Avatar";
import StationPlatform from "@/components/art/StationPlatform";
import { stations } from "@/content/content";
import styles from "./page.module.css";

// A section station's platform, with a picker for the station and a switch
// for the avatar standing where she steps off.
export default function StationPlatformPreview() {
  const [id, setId] = useState(stations[0].id);
  const [showAvatar, setShowAvatar] = useState(true);

  return (
    <>
      <p className={styles.option}>
        {stations.map((station) => (
          <label key={station.id}>
            <input type="radio" name="station" checked={id === station.id} onChange={() => setId(station.id)} />{" "}
            {station.name}{" "}
          </label>
        ))}
      </p>
      <label className={styles.option}>
        <input type="checkbox" checked={showAvatar} onChange={(event) => setShowAvatar(event.target.checked)} />{" "}
        Avatar stepped off
      </label>
      <div className={styles.scene}>
        <StationPlatform id={id} avatar={showAvatar ? <Avatar id="station-preview-avatar" /> : null} />
      </div>
    </>
  );
}
