import { useState } from "react";
import WingyanCard from "@/components/art/WingyanCard";
import CopyButton from "@/components/ui/CopyButton";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { useSound } from "@/hooks/useSound";
import { art, links, ui } from "@/content/content";
import styles from "./Contact.module.css";

const email = links.find((link) => link.href.startsWith("mailto:"));

// A card reader with the Wingyan card beside it. On arrival the card taps the
// reader (it beeps and its light flashes green), then flips over to show
// every way to get in touch. "Turn over" flips it either way. With motion
// off, the card is already on its back.
export default function Contact() {
  const motion = useMotionAllowed();
  const { play } = useSound();
  const [side, setSide] = useState(motion ? "front" : "back");
  // The tap is two CSS animations: "in" to the reader, then "out" again
  const [tap, setTap] = useState(motion ? "in" : null);
  const [lit, setLit] = useState(false);

  function tapped(event) {
    if (event.target !== event.currentTarget) return;
    if (tap === "in") {
      play("beep");
      setLit(true);
      setTap("out");
    } else {
      setTap(null);
      setSide("back");
    }
  }

  return (
    <section className={styles.stand}>
      <div className={styles.reader} aria-hidden="true">
        <span className={lit ? `${styles.light} ${styles.lit}` : styles.light} />
        <svg viewBox="0 0 40 40" className={styles.pad}>
          {/* A generic contactless mark: three short arcs, centred on the
              pad (they reach from x 11.6 to 28.4) */}
          <path d="M11.6 13a8 8 0 0 1 0 14M16.6 9a14 14 0 0 1 0 22M21.6 5a20 20 0 0 1 0 30" />
        </svg>
      </div>

      <div className={styles.side}>
        <div
          className={tap ? `${styles.tap} ${tap === "in" ? styles.tapIn : styles.tapOut}` : styles.tap}
          onAnimationEnd={tapped}
        >
          <div
            className={`${styles.card} ${motion ? styles.turning : ""} ${side === "back" ? styles.flipped : ""}`}
          >
            <svg viewBox="-214 -135 428 270" className={styles.front} aria-hidden="true">
              <WingyanCard id="contact-card" />
            </svg>
            {/* The back is real text and links; inert keeps them out of the
                tab order while the card is face up */}
            <div className={styles.back} inert={side === "front"}>
              <p className={styles.band}>{art.card.name}</p>
              <dl className={styles.contacts}>
                {links.map((link) => (
                  <div key={link.label}>
                    <dt>{link.label}</dt>
                    <dd>
                      <a href={link.href}>{link.text}</a>
                    </dd>
                  </div>
                ))}
              </dl>
              <CopyButton text={email.text} />
            </div>
          </div>
        </div>
        <button
          type="button"
          className={styles.turn}
          disabled={tap !== null}
          onClick={() => setSide(side === "front" ? "back" : "front")}
        >
          {ui.station.turnOver}
        </button>
      </div>
    </section>
  );
}
