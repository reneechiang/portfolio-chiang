import { stations, ui } from "@/content/content";
import styles from "./RouteMap.module.css";

// The line with one button per stop. `current` is the station being shown,
// or null on the train. "mini" is the small version that sits on stations.
export default function RouteMap({ current = null, onSelect, size = "full" }) {
  return (
    <nav aria-label={ui.station.routeMap} className={styles[size]}>
      <ol className={styles.line}>
        {stations.map((station) => (
          <li key={station.id}>
            <button
              type="button"
              className={styles.stop}
              data-station={station.id}
              // Screen readers announce this stop as the current location.
              aria-current={station.id === current ? "location" : undefined}
              onClick={() => onSelect(station.id)}
            >
              <span
                className={styles.dot}
                style={{ "--tile": `var(--tile-${station.id})` }}
                aria-hidden="true"
              />
              <span className={styles.name}>{station.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
