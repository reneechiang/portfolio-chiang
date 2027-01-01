import { useEffect, useRef, useState } from "react";
import { createTimeline, steps, waapi } from "animejs";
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
import { preloadSound, unlockSound, useSound } from "@/hooks/useSound";
import { useTheme } from "@/hooks/useTheme";
import { stations, ui } from "@/content/content";
import { addWalk } from "./walk";
import styles from "./Train.module.css";

// Where the avatar stands (her feet), in front of the doors, and her layer:
// a box round her, in scene units, with her feet at (0, 0)
const standing = { x: 960, y: 1050 };
const avatarBox = { left: -140, top: -550, width: 280, height: 560 };
// She is drawn bigger than on the platform, to scale with the carriage: the
// doorway is about 1.9 m tall, and she stands in front of it with her head
// near the camera's eye level
const avatarScale = 1.25;
// Her layer's size in scene units
const avatarLayer = { width: avatarBox.width * avatarScale, height: avatarBox.height * avatarScale };
// Stepping off: where she reaches the doorway's threshold, and where she is
// as she steps out onto the platform, each with her size there. At the
// threshold she is about five sixths of the doorway's height, as a person is
// beside a train door, and smaller again once out on the platform.
const threshold = { x: 960, y: 905, scale: 0.84 };
const steppedOff = { x: 960, y: 880, scale: 0.74 };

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

// The views of the stretches passed riding from one station to another, in
// the order they pass. Stretch i runs into station i, from the one before.
function stretchesBetween(from, to) {
  const start = placeOf(from);
  const end = placeOf(to);
  const passed = [];
  if (end > start) for (let i = start + 1; i <= end; i++) passed.push(stretches[i]);
  else for (let i = start; i > end; i--) passed.push(stretches[i]);
  return passed;
}

// Changing from one stretch to the next, a wash covers the windows and the
// next view swaps in under it: daylight floods in leaving a tunnel, and the
// view darkens going into one. How long the wash takes to rise and to clear,
// in ms.
const intoDaylight = { colour: "var(--paper)", rise: 150, clear: 600 };
const intoTunnel = { colour: "var(--ink)", rise: 250, clear: 300 };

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
//    fastest, after the station has slid away in front of it; the route
//    map's light travels from stop to stop, and the handles swing back as
//    the train sets off and forward as it brakes.
//    On a ride of more than one stop, the stretches it passes take turns in
//    the windows, sharing the time between the stations evenly.
// 3. As it slows, the station it is heading for slides into the windows.
//    Once stopped, the doors open on it.
// 4. The avatar walks to the doorway and steps off, fading as she goes, and
//    the view follows her into the doorway. onArrived is called on the way,
//    so the page can fade to paper while the view is still moving.
// Sounds play along through `sound(name, options, delay)`: the door chime
// and the doors sliding as they shut and as they open, the carriage's hum
// swelling as the train speeds up and dying away as it stops, a whoosh each
// time it goes into a tunnel, and at night (`night`) the street and rain
// outside.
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
function playRide({ stage, from, to, night, sound, onArrived }) {
  const stops = Math.abs(placeOf(to) - placeOf(from));
  const duration = Math.min(3000 + (stops - 1) * 500, 5000);
  // Which way the view slides: 1 to the right, -1 to the left
  const direction = placeOf(to) > placeOf(from) ? -1 : 1;
  // An ease in and out peaks at π/2 times its average speed, so this many
  // seconds at full speed covers the same ground
  const fullSpeedSeconds = (duration / 1000) * (2 / Math.PI);

  const lights = stage.querySelectorAll("[data-door-light]");
  const leaves = stage.querySelectorAll("[data-leaf]");
  const leavingDoorway = stage.querySelector('[data-doorway-view="leaving"]');
  const arrivingDoorway = stage.querySelector('[data-doorway-view="arriving"]');
  const leaving = stage.querySelector('[data-station-strip="leaving"]');
  const arriving = stage.querySelector('[data-station-strip="arriving"]');
  const strips = [...stage.querySelectorAll("[data-speed]")].filter((strip) => strip.dataset.speed > 0);
  const handles = stage.querySelectorAll("[data-handle]");
  const traveller = stage.querySelector("[data-traveller]");
  const avatar = stage.querySelector("[data-avatar]");
  const views = stage.querySelectorAll("[data-view]");
  const wash = stage.querySelector("[data-wash]");
  const passed = stretchesBetween(from, to);
  const fromX = from ? routeStops[placeOf(from)].x : wingyanX;
  const toX = routeStops[placeOf(to)].x;

  const moves = [];
  const departs = 1500;
  // How long a station takes to pass out of the windows, or into them
  const stationLeaves = 800;
  const stationArrives = 800;
  const arrives = departs + duration;
  // Each door leaf's way into the wall
  const openOf = (leaf) => (leaf.dataset.leaf === "door-left" ? "-100%" : "100%");
  const ride = { progress: 0 };
  const timeline = createTimeline()
    .add(lights, { opacity: [0.25, 1, 0.25, 1, 0.25], duration: 800, ease: steps(1) }, 0)
    .call(() => sound("chime"), 0)
    // The doors sliding, from the recording: it starts a moment early so its
    // thud lands as they shut
    .call(() => sound("doorOpen", { offset: 1.3, duration: 1.8, fadeOut: 0.6 }), 400)
    // The hum loops the steady part of its recording (it tails off after
    // 11 s) for the whole ride, fading in and out with the train's speed
    .call(
      () =>
        sound("hum", {
          channel: "ambience",
          loop: { start: 0, end: 11 },
          duration: (duration + 400) / 1000,
          fadeIn: 1.5,
          fadeOut: 1.5,
        }),
      departs,
    )
    .call(() => {
      leaves.forEach((leaf) => {
        moves.push(
          waapi.animate(leaf, {
            transform: [`translateX(${openOf(leaf)})`, "translateX(0%)"],
            duration: 900,
            ease: "inOutSine",
          }),
        );
      });
    }, 600)
    .call(() => {
      // Shut: the door windows now look out on the station strip, which
      // can slide away
      leavingDoorway.style.opacity = "0";
      handles.forEach((handle, i) => moves.push(swing(handle, duration, direction, i)));
      // The station slides out of the windows, speeding up, so the first
      // stretch has its turn too
      moves.push(
        waapi.animate(leaving, {
          transform: ["translateX(0%)", `translateX(${direction * 105}%)`],
          duration: stationLeaves,
          ease: "inQuad",
        }),
      );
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
          traveller.style.left = `${((fromX + (toX - fromX) * ride.progress) / 1920) * 100}%`;
        },
      },
      departs,
    )
    // The station ahead slides in from where the scenery comes from, slowing
    // to a stop with the train
    .call(() => {
      arriving.parentElement.style.opacity = "1";
      moves.push(
        waapi.animate(arriving, {
          transform: [`translateX(${-direction * 105}%)`, "translateX(0%)"],
          duration: stationArrives,
          ease: "outQuad",
        }),
      );
    }, arrives - stationArrives)
    .call(() => {
      sound("chime");
      sound("doorOpen", { offset: 1.3, duration: 2.4, fadeOut: 0.8 });
    }, arrives + 200)
    // Stopped: the doors open on the new station
    .call(() => {
      arrivingDoorway.style.opacity = "1";
      leaves.forEach((leaf) => {
        moves.push(
          waapi.animate(leaf, {
            transform: ["translateX(0%)", `translateX(${openOf(leaf)})`],
            duration: 900,
            ease: "inOutSine",
          }),
        );
      });
    }, arrives + 400);

  // She sets off as the doors finish opening. The paper starts to close
  // halfway through the view's move into the doorway, as when boarding.
  const camera = [];
  const atDoorway = addWalk(timeline, {
    layer: avatar,
    id: "train-avatar",
    box: avatarLayer,
    from: standing,
    doorway: threshold,
    through: steppedOff,
    start: arrives + 1100,
    toDoor: 1100,
  });
  timeline
    .call(() => {
      camera.push(waapi.animate(stage, { transform: ["scale(1)", "scale(1.6)"], duration: 1000, ease: "inQuad" }));
    }, atDoorway - 200)
    .call(onArrived, atDoorway + 300);

  // A whoosh going into each tunnel, its loudest moment (1.25 s into the
  // part played) landing as the tunnel's darkness does: the first stretch
  // shows once the station has slid away, the others at each swap
  const whoosh = (peak) =>
    timeline.call(() => sound("tunnel", { offset: 0.5, duration: 2.6, fadeOut: 0.8, level: 0.8 }), peak - 1250);
  if (passed[0] === "tunnel") whoosh(departs + stationLeaves);

  // Each change of stretch: the wash rises, the next view swaps in at its
  // peak, and it clears. The views waiting their turn are see-through, but
  // already drawn, so swapping them costs nothing.
  // When each stretch comes into view and leaves it: the first once the
  // station has slid away, the last as the next station slides in, and
  // evenly spaced swaps between them
  const shown = departs + stationLeaves;
  const hidden = arrives - stationArrives;
  const swaps = passed.slice(1).map((_, i) => shown + ((hidden - shown) * (i + 1)) / passed.length);
  passed.slice(1).forEach((next, i) => {
    const swap = swaps[i];
    const change = next === "tunnel" ? intoTunnel : intoDaylight;
    if (next === "tunnel") whoosh(swap);
    timeline
      .call(() => {
        wash.style.background = change.colour;
        moves.push(
          wash.animate(
            [{ opacity: 0 }, { opacity: 1, offset: change.rise / (change.rise + change.clear) }, { opacity: 0 }],
            { duration: change.rise + change.clear },
          ),
        );
      }, swap - change.rise)
      .call(() => views.forEach((view) => (view.style.opacity = view.dataset.view === next ? "" : "0")), swap);
  });

  // At night the outdoor stretches carry the far traffic of the street and
  // a soft rain below it. Stretches last only a second or so, so it's one
  // stretch of sound, from the first outdoor view to the end of the last,
  // with the tunnels' whooshes over it. It's asked for as the ride starts,
  // timed to begin later, so the files have time to load.
  const edges = [shown, ...swaps, hidden];
  const outdoor = passed.flatMap((stretch, i) => (stretch === "tunnel" ? [] : [i]));
  if (night && outdoor.length > 0) {
    const from = edges[outdoor[0]] / 1000;
    const length = edges[outdoor.at(-1) + 1] / 1000 - from;
    const fade = Math.min(0.6, length / 3);
    const ambience = { channel: "ambience", loop: true, duration: length, fadeIn: fade, fadeOut: fade };
    // The street recording fades in over its first few seconds, so it
    // starts from well inside
    sound("street", { ...ambience, offset: 5, level: 0.8 }, from);
    sound("rain", { ...ambience, level: 0.3 }, from);
  }

  return {
    revert() {
      timeline.revert();
      moves.forEach((move) => (move.revert ? move.revert() : move.cancel()));
      camera.forEach((move) => move.revert());
      stage.style.transform = "";
      avatar.querySelector("#train-avatar").setAttribute("display", "inline");
      avatar.querySelector("#train-avatar-walking").setAttribute("display", "none");
      leavingDoorway.style.opacity = "";
      arrivingDoorway.style.opacity = "0";
      arriving.parentElement.style.opacity = "0";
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
// is a button, and picking one rides there, then calls `onArrive` with
// that station once its doors are open. `at` is the station the train is at
// (null at Wingyan, where the ride starts); coming back from it, the view
// pulls back out of the doorway, and focus goes back to its stop. Picking the station the train is at, or any stop with
// motion off, calls `onSelect` at once, without a ride.
export default function Train({ onSelect, onArrive, at }) {
  const motion = useMotionAllowed();
  const { theme } = useTheme();
  const pageRef = useRef(null);
  const stageRef = useRef(null);
  // The station being ridden to, or null while waiting
  const [heading, setHeading] = useState(null);
  // The latest onArrive, kept in a ref so a new one (the page makes a new
  // function each time it draws) doesn't restart a ride partway through
  const { play } = useSound();
  const onArriveRef = useRef(onArrive);
  const playRef = useRef(play);
  useEffect(() => {
    onArriveRef.current = onArrive;
    playRef.current = play;
  });

  // A night ride's street and rain load while the train waits, so they're
  // ready by the first outdoor stretch
  useEffect(() => {
    if (theme !== "night") return;
    preloadSound("street");
    preloadSound("rain");
  }, [theme]);

  useEffect(() => {
    if (!at) return;
    pageRef.current.querySelector(`[data-station="${at}"]`).focus();
  }, [at]);

  // Back from a station (the train is at one, not at Wingyan), the view
  // starts in the doorway, where it left her, and pulls back out to the
  // whole carriage as the paper lifts. Only when the train first appears,
  // so `at` is read once, when it is first drawn.
  const cameBack = useRef(at !== null);
  useEffect(() => {
    if (!cameBack.current || !motion) return;
    const pullBack = waapi.animate(stageRef.current, {
      transform: ["scale(1.6)", "scale(1)"],
      duration: 1300,
      ease: "outCubic",
    });
    return () => pullBack.revert();
  }, [motion]);

  useEffect(() => {
    if (!heading) return;
    // Each sound that starts, so leaving the train stops it
    const stops = [];
    const ride = playRide({
      stage: stageRef.current,
      from: at,
      to: heading,
      // The page's theme, as the ride starts
      night: document.documentElement.dataset.theme === "night",
      sound: (name, options, delay = 0) => stops.push(playRef.current(name, delay, options)),
      onArrived: () => onArriveRef.current(heading),
    });
    return () => {
      ride.revert();
      stops.forEach((stop) => stop());
    };
  }, [heading, at]);

  function choose(id) {
    if (id === at || !motion) return onSelect(id);
    // A visitor who starts on the train hasn't tapped the card at the gate,
    // so picking a stop is what turns sound on
    unlockSound();
    setHeading(id);
  }

  // The views the ride passes, each once, the first one showing. All are
  // drawn as the ride starts, while the doors close.
  const rideViews = heading ? [...new Set(stretchesBetween(at, heading))] : [];

  return (
    <main ref={pageRef} className={styles.screen}>
      <h1 className="visuallyHidden">{ui.ride.title}</h1>
      <div ref={stageRef} className={styles.stage}>
        {/* Outside, behind the carriage: the scenery while riding, the
            station in front of it, and the view through the doorway */}
        {rideViews.map((view, i) => (
          <WindowViews
            key={view}
            view={view}
            style={{ ...placed(outsideBox), opacity: i === 0 ? undefined : 0 }}
          />
        ))}
        <div className={styles.wash} style={placed(outsideBox)} data-wash />
        <StationView at={at} style={placed(outsideBox)} />
        {heading && <StationView at={heading} arriving style={{ ...placed(outsideBox), opacity: 0 }} />}
        <div className={styles.doorwayView} style={placed(doorway)} data-doorway-view="leaving">
          <svg viewBox={`0 0 ${doorway.width} ${doorway.height}`} aria-hidden="true" focusable="false">
            <DoorwayView at={at} />
          </svg>
        </div>
        {heading && (
          <div className={styles.doorwayView} style={{ ...placed(doorway), opacity: 0 }} data-doorway-view="arriving">
            <svg viewBox={`0 0 ${doorway.width} ${doorway.height}`} aria-hidden="true" focusable="false">
              <DoorwayView at={heading} />
            </svg>
          </div>
        )}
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
        {/* The avatar on her own layer, standing, with her walking pose
            hidden until she steps off */}
        <div
          className={styles.avatar}
          style={placed({
            ...avatarLayer,
            x: standing.x + avatarBox.left * avatarScale,
            y: standing.y + avatarBox.top * avatarScale,
          })}
          data-avatar
        >
          <svg
            viewBox={`${avatarBox.left} ${avatarBox.top} ${avatarBox.width} ${avatarBox.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <Avatar id="train-avatar" />
            <g id="train-avatar-walking" display="none">
              <Avatar id="train-avatar-walker" pose="walk" />
            </g>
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
