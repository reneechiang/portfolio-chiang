import { useEffect, useRef } from "react";
import { animate, createDraggable, createTimeline, utils, waapi } from "animejs";
import GateArt from "@/components/art/Gate";
import WingyanCard from "@/components/art/WingyanCard";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { prepareSound, unlockSound, useSound } from "@/hooks/useSound";
import { ui } from "@/content/content";
import styles from "./Gate.module.css";

// How far the card has to move, from where it is now, for its centre to
// land on the reader's centre
function offsetToReader(draggable, card, reader) {
  const from = card.getBoundingClientRect();
  const to = reader.getBoundingClientRect();
  return {
    x: draggable.x + (to.left + to.width / 2) - (from.left + from.width / 2),
    y: draggable.y + (to.top + to.height / 2) - (from.top + from.height / 2),
  };
}

// Seconds after the tap that the paddles start to swing, for their sound too
const PADDLES_AT = 0.45;

// After the card taps the reader: the reader's light flashes twice, the
// paddles swing open around their hinges, and the view walks forward
// through the gap. onPassed is called partway through the walk, so the
// page can fade to paper while the view is still moving. With motion off, the
// paddles are simply open and onPassed is called at once.
// Returns something to revert, so it can be stopped if the scene goes away.
//
// The walk is handed to the browser's own animation engine (waapi) as a
// plain transform, which the browser runs apart from the page's scripts: it
// stays smooth even while the page is busy.
function playGateOpen(stage, motion, onPassed) {
  const light = stage.querySelector("#gate-reader-light");
  const paddles = stage.querySelectorAll("#gate-paddle-left, #gate-paddle-right");
  // Seen from the front, a paddle swinging away looks like it narrows
  // toward its hinge
  const open = { scaleX: 0.12 };

  if (!motion) {
    utils.set(paddles, open);
    onPassed();
    return null;
  }

  const flash = { to: 0.15, duration: 120 };
  const lit = { to: 1, duration: 120 };
  let walk = null;
  const timeline = createTimeline()
    .add(light, { opacity: [flash, lit, flash, lit] })
    .add(paddles, { ...open, duration: 700, ease: "outCubic" }, PADDLES_AT * 1000)
    .call(() => {
      walk = waapi.animate(stage, { transform: ["scale(1)", "scale(2.6)"], duration: 1500, ease: "inQuad" });
    }, 1000)
    .call(onPassed, 1700);
  return {
    revert() {
      timeline.revert();
      walk?.revert();
    },
  };
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

// The fare gate screen: the gate art with the Wingyan card resting at bottom
// right as a real button. Drag the card onto the reader, or click or tap it
// (or press Enter or Space) and it glides there itself. Once it touches the
// reader the gate opens and the view walks through, then onPassed is called.
// With onSkip, a "Skip intro" button lets the visitor go straight past.
// The middle gate's reader glows, and the card nudges toward it when left
// alone, to show where it goes.
export default function Gate({ onPassed, onSkip }) {
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  // Set by the effect below, so a keyboard press can start the same glide
  const glideRef = useRef(null);
  // Kept in a ref so the effect doesn't restart when onPassed changes
  const onPassedRef = useRef(onPassed);
  const motion = useMotionAllowed();
  const { play } = useSound();
  // The same for play, which changes when the volume does
  const playRef = useRef(play);

  useEffect(() => {
    onPassedRef.current = onPassed;
    playRef.current = play;
  });

  // Gets sound ready while the visitor looks at the gate, so the tap that
  // turns it on doesn't freeze the page while the browser sets audio up
  useEffect(() => {
    const ready = setTimeout(prepareSound, 1000);
    return () => clearTimeout(ready);
  }, []);

  // Dragging always works: it is the visitor moving the card themselves.
  // With motion off, the card jumps instead of gliding, and the glow and
  // nudge that play on their own are left out.
  useEffect(() => {
    // Multiplies every duration, so with motion off each move is instant
    const speed = motion ? 1 : 0;
    const card = cardRef.current;
    const reader = stageRef.current.querySelector("#gate-reader");
    const light = stageRef.current.querySelector("#gate-reader-light");
    const glow = stageRef.current.querySelector("#gate-reader-glow");
    // True while the card is on its way to or from the reader
    let busy = false;
    // Where the card was when it was grabbed, to tell a tap from a drag
    let grabbedAt = [0, 0];
    let idleTimer;
    let nudge;
    let opening;

    // The reader's glow breathes slowly until the card is over it
    const pulse = animate(glow, {
      opacity: [0.2, 0.6],
      duration: 1200,
      ease: "inOutSine",
      alternate: true,
      loop: true,
      autoplay: motion,
    });

    // With the card over the reader, its glow and light turn bright green,
    // and the card glows too (it covers most of the reader)
    let lit = false;
    function highlight(on) {
      if (on === lit) return;
      lit = on;
      if (on) {
        pulse.pause();
        utils.set(glow, { opacity: 0.95 });
      } else if (motion) {
        pulse.play();
      } else {
        utils.set(glow, { opacity: 0.4 });
      }
      light.style.fill = on ? "var(--gate-green)" : "";
      card.classList.toggle(styles.over, on);
    }

    // After a few seconds without a touch, the card slides a little way
    // toward the reader and back, as a hint, and again every few seconds
    function waitThenNudge() {
      clearTimeout(idleTimer);
      if (!motion) return;
      idleTimer = setTimeout(() => {
        const { x, y } = offsetToReader(draggable, card, reader);
        nudge = animate(draggable, {
          x: x * 0.15,
          y: y * 0.15,
          duration: 450,
          ease: "inOutSine",
          alternate: true,
          loop: 1,
          onComplete: waitThenNudge,
        });
      }, 4000);
    }

    function stopNudging() {
      clearTimeout(idleTimer);
      nudge?.pause();
    }

    const draggable = createDraggable(card, {
      container: stageRef.current,
      onGrab: (self) => {
        // Pressing the card is the visitor's first touch, which lets sound start
        unlockSound();
        grabbedAt = [self.x, self.y];
        stopNudging();
      },
      onDrag: () => {
        highlight(overlaps(card.getBoundingClientRect(), reader.getBoundingClientRect()));
      },
      onRelease: (self) => {
        // Some phones only allow sound on lifting the finger, so unlock again
        unlockSound();
        const moved = Math.hypot(self.x - grabbedAt[0], self.y - grabbedAt[1]) > 8;
        self.stop();
        // A press that barely moves the card is a tap on it (touch screens send no
        // click after it, so it is handled here). Dropped on the reader, the
        // card glides the rest of the way; anywhere else, it springs back.
        if (!moved || overlaps(card.getBoundingClientRect(), reader.getBoundingClientRect())) {
          glide();
        } else {
          highlight(false);
          animate(self, {
            x: 0,
            y: 0,
            duration: 500 * speed,
            ease: "outBack",
            onComplete: waitThenNudge,
          });
        }
      },
    });

    // Moves the card onto the reader, opens the gate, and brings the card
    // back while the gate opens. It only happens once: the card stays put
    // after that.
    function glide() {
      if (busy) return;
      busy = true;
      stopNudging();
      draggable.disable();
      animate(draggable, {
        ...offsetToReader(draggable, card, reader),
        duration: 500 * speed,
        ease: "outQuad",
        onComplete: () => {
          highlight(true);
          playRef.current("beep");
          playRef.current("swoosh", PADDLES_AT);
          opening = playGateOpen(stageRef.current, motion, () => onPassedRef.current?.());
          animate(draggable, { x: 0, y: 0, delay: 300, duration: 600 * speed, ease: "inOutQuad" });
        },
      });
    }
    glideRef.current = glide;
    waitThenNudge();

    return () => {
      stopNudging();
      opening?.revert();
      pulse.revert();
      draggable.revert();
      light.style.fill = "";
      card.classList.remove(styles.over);
      glideRef.current = null;
    };
  }, [motion]);

  function handleClick(event) {
    // Pointer presses are handled by the draggable's onRelease; a click with
    // detail 0 comes from the keyboard (Enter or Space)
    if (event.detail === 0) {
      unlockSound();
      glideRef.current?.();
    }
  }

  return (
    <div className={styles.screen}>
      <div ref={stageRef} className={styles.stage}>
        <GateArt />
        <button
          ref={cardRef}
          type="button"
          className={styles.card}
          aria-label={ui.gate.card}
          onClick={handleClick}
        >
          {/* A little wider than the card, so its outline isn't cut off */}
          <svg viewBox="-220 -141 440 282" aria-hidden="true" focusable="false">
            <WingyanCard />
          </svg>
        </button>
      </div>
      {onSkip && (
        <button type="button" className={styles.skip} onClick={onSkip}>
          {ui.gate.skip}
        </button>
      )}
    </div>
  );
}
