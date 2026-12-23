import { useEffect, useRef } from "react";
import TrainInterior from "@/components/art/TrainInterior";
import RouteMap from "@/components/ui/RouteMap";
import { ui } from "@/content/content";
import styles from "./Train.module.css";

// Inside the carriage: the train interior art fills the screen behind, and
// a card holds the route map to pick a stop and ride there.
// `cameFrom` is the station just left, so focus can return to its stop.
export default function Train({ onSelect, cameFrom }) {
  const pageRef = useRef(null);

  useEffect(() => {
    if (!cameFrom) return;
    pageRef.current.querySelector(`[data-station="${cameFrom}"]`).focus();
  }, [cameFrom]);

  return (
    <main ref={pageRef} className={styles.page}>
      <div className={styles.backdrop}>
        <TrainInterior />
      </div>
      <div className={styles.card}>
        <h1>{ui.ride.title}</h1>
        <p className={styles.intro}>{ui.train.intro}</p>
        <RouteMap onSelect={onSelect} />
      </div>
    </main>
  );
}
