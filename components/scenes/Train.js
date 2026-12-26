import { useEffect, useRef, useState } from "react";
import { createTimeline, waapi } from "animejs";
import Avatar from "@/components/art/Avatar";
import { Ink } from "@/components/art/Sketch";
import TrainInterior, {
  DoorLeaf,
  DoorwayView,
  Handle,
  doorLeaves,
  doorway,
  handleSize,
  handleXs,
  lineY,
  routeDisplay,
  routeStops,
} from "@/components/art/TrainInterior";
import WindowViews, { StationView, TILE, outsideBox } from "@/components/art/WindowViews";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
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


// The lights above the doors that blink before they close
const doorLights = [720, 1200];

// What the windows show on the stretch of line into each station, in order:
// Wingyan to About is underground, About to Experience out on the hillside,
// and so on, alternating
const stretches = ["tunnel", "hillside", "tunnel", "harbour", "tunnel", "street"];

// A station's place on the line: About is 0, and Wingyan, where the ride
// starts, is just before it
const placeOf = (id) => (id ? stations.findIndex((s) => s.id === id) : -1);

// Where the route map's travelling light starts from at Wingyan: the start
// of the display, just before About
const wingyanX = routeDisplay.x + 16;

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

// The ride from one station to another, as one timeline:
// 1. The lights above the doors blink, then the doors slide shut.
// 2. The train pulls away, speeds up and slows down again (an ease in and
//    out). Each layer of the view outside slides at its own speed, near ones
//    fastest, the station first sliding away in front of it; the route
//    map's light travels from stop to stop, and the handles swing back as
//    the train sets off and forward as it brakes.
// 3. onArrived is called as the train stops.
// The ride takes 3 seconds for one stop, half a second more for each stop
// after that, and 5 seconds at most. Towards Contact the train moves to the
// right as the avatar faces the doors, so the view slides left; back
// towards About it slides right. Returns something to revert.
//
// The doors and handles run on the browser's own animation engine (waapi).
// The view's layers are moved from the timeline, a step each frame: they
// loop round every tile, which one browser animation can't do while also
// speeding up and slowing down. Every moving part is its own layer, so each
// frame only moves pictures, without redrawing them.
function playRide({ stage, from, to, onArrived }) {
  const stops = Math.abs(placeOf(to) - placeOf(from));
  const duration = Math.min(3000 + (stops - 1) * 500, 5000);
  // Which way the view slides: 1 to the right, -1 to the left
  const direction = placeOf(to) > placeOf(from) ? -1 : 1;
  // An ease in and out peaks at π/2 times its average speed, so this many
  // seconds at full speed covers the same ground
  const fullSpeedSeconds = (duration / 1000) * (2 / Math.PI);

  const lights = stage.querySelectorAll("[data-door-light]");
  const leaves = stage.querySelectorAll("[data-leaf]");
  const doorwayView = stage.querySelector("[data-doorway-view]");
  const station = stage.querySelector("[data-station-strip]");
  const strips = [...stage.querySelectorAll("[data-speed]")].filter((strip) => strip.dataset.speed > 0);
  const handles = stage.querySelectorAll("[data-handle]");
  const traveller = stage.querySelector("[data-traveller]");
  const fromX = from ? routeStops[placeOf(from)].x : wingyanX;
  const toX = routeStops[placeOf(to)].x;

  const moves = [];
  const departs = 1500;
  const ride = { progress: 0 };
  const timeline = createTimeline()
    .add(lights, { opacity: [0.25, 1, 0.25, 1, 0.25], duration: 800, ease: "steps(1)" }, 0)
    .call(() => {
      leaves.forEach((leaf) => {
        const open = leaf.dataset.leaf === "door-left" ? "-100%" : "100%";
        moves.push(
          waapi.animate(leaf, {
            transform: [`translateX(${open})`, "translateX(0%)"],
            duration: 900,
            ease: "inOutSine",
          }),
        );
      });
    }, 600)
    .call(() => {
      // Shut: the door windows now look out on the station strip, which
      // can slide away
      doorwayView.style.opacity = "0";
      handles.forEach((handle, i) => moves.push(swing(handle, duration, direction, i)));
    }, departs)
    .add(
      ride,
      {
        progress: 1,
        duration,
        ease: "inOutSine",
        onUpdate() {
          const seconds = ride.progress * fullSpeedSeconds;
          for (const strip of strips) {
            const along = (strip.dataset.speed * seconds) % TILE;
            // Each strip is two tiles wide, so a shift of one tile is 50%
            const shift = direction > 0 ? along - TILE : -along;
            strip.style.transform = `translateX(${(shift / (TILE * 2)) * 100}%)`;
          }
          // The station is close to the track, so it passes as fast as the
          // nearest layer; it doesn't loop
          const gone = 1400 * seconds;
          station.style.transform = `translateX(${((direction * gone) / outsideBox.width) * 100}%)`;
          traveller.style.left = `${((fromX + (toX - fromX) * ride.progress) / 1920) * 100}%`;
        },
      },
      departs,
    )
    .call(onArrived, departs + duration);

  return {
    revert() {
      timeline.revert();
      moves.forEach((move) => (move.revert ? move.revert() : move.cancel()));
      doorwayView.style.opacity = "";
      station.style.transform = "";
      traveller.style.left = "";
      strips.forEach((strip) => (strip.style.transform = ""));
    },
  };
}

// A hanging handle's swing over a ride: back as the train sets off, a
// couple of smaller swings after, still while it cruises, then forward as
// it brakes. Positive turns swing the bottom to the left, so the angles
// follow the direction of travel; each handle starts a moment after the
// one before, so they don't swing as one.
function swing(handle, duration, direction, i) {
  const angle = (degrees) => ({ transform: `rotate(${degrees * direction}deg)` });
  return handle.animate(
    [
      angle(0),
      { ...angle(-6), offset: 0.15 },
      { ...angle(2.5), offset: 0.3 },
      { ...angle(-1), offset: 0.42 },
      { ...angle(0), offset: 0.55 },
      { ...angle(6), offset: 0.85 },
      { ...angle(-2), offset: 0.94 },
      angle(0),
    ],
    { duration, delay: i * 30, easing: "ease-in-out" },
  );
}

// Inside the carriage, behind the avatar as she stands at the doors. The
// route map display above the doors is how to pick a stop: each stop on it
// is a button, and picking one rides there, then `onSelect` shows that
// station. `at` is the station the train is at (null at Wingyan, where the
// ride starts), and focus goes back to its stop on returning. With motion
// off, there is no ride: the station shows at once.
export default function Train({ onSelect, at }) {
  const motion = useMotionAllowed();
  const pageRef = useRef(null);
  const stageRef = useRef(null);
  // The station being ridden to, or null while waiting
  const [heading, setHeading] = useState(null);

  useEffect(() => {
    if (!at) return;
    pageRef.current.querySelector(`[data-station="${at}"]`).focus();
  }, [at]);

  useEffect(() => {
    if (!heading) return;
    const ride = playRide({
      stage: stageRef.current,
      from: at,
      to: heading,
      onArrived: () => onSelect(heading),
    });
    return () => ride.revert();
  }, [heading, at, onSelect]);

  function choose(id) {
    if (id === at || !motion) onSelect(id);
    else setHeading(id);
  }

  // The stretch into the station being ridden to: ahead of `at` going
  // towards Contact, or after the destination going back
  const view = heading && stretches[placeOf(heading) + (placeOf(heading) > placeOf(at) ? 0 : 1)];

  return (
    <main ref={pageRef} className={styles.screen}>
      <h1 className="visuallyHidden">{ui.ride.title}</h1>
      <div ref={stageRef} className={styles.stage}>
        {/* Outside, behind the carriage: the scenery while riding, the
            station in front of it, and the view through the doorway */}
        {view && <WindowViews view={view} style={placed(outsideBox)} />}
        <StationView at={at} style={placed(outsideBox)} />
        <div className={styles.doorwayView} style={placed(doorway)} data-doorway-view>
          <svg viewBox={`0 0 ${doorway.width} ${doorway.height}`} aria-hidden="true" focusable="false">
            <DoorwayView at={at} />
          </svg>
        </div>
        <div className={styles.layer}>
          <TrainInterior layered />
        </div>
        {/* Each hanging handle on its own layer, to swing from the rail */}
        {handleXs.map((x) => (
          <div
            key={x}
            className={styles.handle}
            style={placed({ ...handleSize, x: x - handleSize.width / 2, y: 209 - handleSize.pivotY })}
            data-handle
          >
            <svg viewBox={`0 0 ${handleSize.width} ${handleSize.height}`} aria-hidden="true" focusable="false">
              <Ink>
                <Handle />
              </Ink>
            </svg>
          </div>
        ))}
        {/* The door leaves, each on its own layer so it can slide, clipped
            to the doorway so they disappear into the wall as they open.
            While the train waits at a station they stand open. */}
        <div className={styles.doorway} style={placed(doorway)}>
          {doorLeaves.map((leaf, i) => (
            <div
              key={leaf.id}
              className={styles.leaf}
              style={{ left: `${i * 50}%`, transform: `translateX(${i === 0 ? -100 : 100}%)` }}
              data-leaf={leaf.id}
            >
              <svg viewBox={`0 0 200 ${doorway.height}`} aria-hidden="true" focusable="false">
                <DoorLeaf sealX={leaf.sealX} />
              </svg>
            </div>
          ))}
        </div>
        {doorLights.map((x) => (
          <span key={x} className={styles.doorLight} style={placed({ x: x - 7, y: 261, width: 14, height: 14 })} data-door-light />
        ))}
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
        <nav aria-label={ui.station.routeMap} className={heading ? styles.riding : undefined}>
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
                  // No changing course partway through a ride
                  disabled={heading !== null}
                  onClick={() => choose(stop.id)}
                >
                  {stations[i].name}
                  <span className={styles.light} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
          {/* The light that travels along the line during a ride */}
          <span
            className={styles.traveller}
            style={{ left: `${((at ? routeStops[placeOf(at)].x : wingyanX) / 1920) * 100}%`, top: `${(lineY / 1080) * 100}%` }}
            aria-hidden="true"
            data-traveller
          />
        </nav>
      </div>
    </main>
  );
}
