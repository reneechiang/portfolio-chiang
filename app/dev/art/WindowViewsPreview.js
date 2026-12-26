"use client";

import { useEffect, useRef, useState } from "react";
import TrainInterior from "@/components/art/TrainInterior";
import WindowViews, { TILE, outsideBox, views } from "@/components/art/WindowViews";
import styles from "./page.module.css";

// The train interior with its doors closed and the station hidden, looking
// out on one of the views between stations. "Scroll" slides every layer at
// its full speed, as in the middle of a ride towards Contact.
export default function WindowViewsPreview() {
  const [view, setView] = useState("tunnel");
  const [scroll, setScroll] = useState(false);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (!scroll) return;
    const moves = [...sceneRef.current.querySelectorAll("[data-speed]")]
      .filter((strip) => strip.dataset.speed > 0)
      .map((strip) =>
        strip.animate([{ transform: "translateX(-50%)" }, { transform: "translateX(0)" }], {
          duration: (TILE / strip.dataset.speed) * 1000,
          iterations: Infinity,
        }),
      );
    return () => moves.forEach((move) => move.cancel());
  }, [scroll, view]);

  return (
    <>
      <p className={styles.option}>
        {Object.keys(views).map((name) => (
          <label key={name}>
            <input type="radio" name="window-view" checked={view === name} onChange={() => setView(name)} /> {name}{" "}
          </label>
        ))}
      </p>
      <label className={styles.option}>
        <input type="checkbox" checked={scroll} onChange={(event) => setScroll(event.target.checked)} /> Scroll
      </label>
      <div ref={sceneRef} className={`${styles.scene} ${styles.riding}`}>
        <WindowViews
          view={view}
          style={{
            left: `${(outsideBox.x / 1920) * 100}%`,
            top: `${(outsideBox.y / 1080) * 100}%`,
            width: `${(outsideBox.width / 1920) * 100}%`,
            height: `${(outsideBox.height / 1080) * 100}%`,
          }}
        />
        <div className={styles.layer}>
          <TrainInterior />
        </div>
      </div>
    </>
  );
}
