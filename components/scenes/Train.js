import RouteMap from "@/components/ui/RouteMap";
import { ui } from "@/content/content";
import styles from "./Train.module.css";

// Inside the carriage: pick a stop on the route map to ride there.
export default function Train({ onSelect }) {
  return (
    <main className={styles.page}>
      <h1>{ui.ride.title}</h1>
      <p className={styles.intro}>{ui.train.intro}</p>
      <RouteMap onSelect={onSelect} />
    </main>
  );
}
