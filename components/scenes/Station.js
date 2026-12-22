import { stations } from "@/content/content";
import styles from "./Station.module.css";

// One stop on the line: the station's name on its tile wall, then its section.
export default function Station({ id }) {
  const station = stations.find((s) => s.id === id);
  return (
    <main className={styles.page}>
      <div
        className={styles.wall}
        style={{ "--tile": `var(--tile-${station.id})` }}
      >
        <h1>{station.name}</h1>
      </div>
    </main>
  );
}
