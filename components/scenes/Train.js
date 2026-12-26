import { useEffect, useRef } from "react";
import Avatar from "@/components/art/Avatar";
import TrainInterior, {
  DoorLeaf,
  doorLeaves,
  doorway,
  lineY,
  routeDisplay,
  routeStops,
} from "@/components/art/TrainInterior";
import { stations, ui } from "@/content/content";
import styles from "./Train.module.css";

// Where the avatar stands (her feet), in front of the doors, and her layer:
// a box round her, in scene units, with her feet at (0, 0)
const standing = { x: 960, y: 1050 };
const avatarBox = { left: -140, top: -550, width: 280, height: 560 };
// She is drawn bigger than on the platform, to scale with the carriage: the
// doorway is about 1.9 m tall, and she stands in front of it with her head
// near the camera's eye level
const avatarScale = 1.25;

// Each stop's button: a box round its name and its dot on the display
const stopBox = { width: 116, top: 152, height: 80 };

// CSS for a box at (x, y) with size (width, height), in the scene's
// 1920 by 1080 units
function placed({ x, y, width, height }) {
  return {
    left: `${(x / 1920) * 100}%`,
    top: `${(y / 1080) * 100}%`,
    width: `${(width / 1920) * 100}%`,
    height: `${(height / 1080) * 100}%`,
  };
}

// Inside the carriage, behind the avatar as she stands at the doors. The
// route map display above the doors is how to pick a stop: each stop on it
// is a button. `at` is the station the train is at (null at Wingyan, where
// the ride starts), and focus goes back to its stop on returning.
export default function Train({ onSelect, at }) {
  const pageRef = useRef(null);

  useEffect(() => {
    if (!at) return;
    pageRef.current.querySelector(`[data-station="${at}"]`).focus();
  }, [at]);

  return (
    <main ref={pageRef} className={styles.screen}>
      <h1 className="visuallyHidden">{ui.ride.title}</h1>
      <div className={styles.stage}>
        <div className={styles.layer}>
          <TrainInterior at={at} leaves={false} />
        </div>
        {/* The door leaves, each on its own layer so it can slide, clipped
            to the doorway so they disappear into the wall as they open.
            While the train waits at a station they stand open. */}
        <div className={styles.doorway} style={placed(doorway)}>
          {doorLeaves.map((leaf, i) => (
            <div
              key={leaf.id}
              className={styles.leaf}
              style={{ left: `${i * 50}%`, transform: `translateX(${i === 0 ? -100 : 100}%)` }}
            >
              <svg viewBox={`${leaf.x} ${doorway.y} 200 ${doorway.height}`} aria-hidden="true" focusable="false">
                <DoorLeaf {...leaf} />
              </svg>
            </div>
          ))}
        </div>
        <div
          className={styles.avatar}
          style={placed({
            x: standing.x + avatarBox.left * avatarScale,
            y: standing.y + avatarBox.top * avatarScale,
            width: avatarBox.width * avatarScale,
            height: avatarBox.height * avatarScale,
          })}
        >
          <svg
            viewBox={`${avatarBox.left} ${avatarBox.top} ${avatarBox.width} ${avatarBox.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <Avatar id="train-avatar" />
          </svg>
        </div>
        <nav aria-label={ui.station.routeMap}>
          <p
            className={styles.prompt}
            style={placed({ x: routeDisplay.x, y: routeDisplay.y + 14, width: routeDisplay.width, height: 30 })}
          >
            {ui.train.intro}
          </p>
          <ol className={styles.stops}>
            {routeStops.map((stop, i) => (
              <li key={stop.id}>
                <button
                  type="button"
                  className={styles.stop}
                  style={{
                    ...placed({ ...stopBox, x: stop.x - stopBox.width / 2, y: stopBox.top }),
                    // How far down the button the stop's dot is
                    "--dot": `${((lineY - stopBox.top) / stopBox.height) * 100}%`,
                  }}
                  data-station={stop.id}
                  // Screen readers announce this stop as the current location
                  aria-current={stop.id === at ? "location" : undefined}
                  onClick={() => onSelect(stop.id)}
                >
                  {stations[i].name}
                  <span className={styles.light} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </main>
  );
}
