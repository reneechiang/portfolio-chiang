import { useRef, useState } from "react";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { art, profile, resume, ui } from "@/content/content";
import furniture from "./furniture.module.css";
import styles from "./Resume.module.css";

// The customer service window: the resume behind the glass, and a counter
// with a ticket slot. "Print ticket" slides a paper ticket out of the slot,
// then downloads the resume; the ticket stays out, and is a link to
// download it again. With motion off, the ticket is out already.
export default function Resume() {
  const motion = useMotionAllowed();
  const ticketRef = useRef(null);
  const [printed, setPrinted] = useState(false);
  const out = printed || !motion;

  // The first time, the ticket appears and slides out (a CSS animation),
  // and the download starts once it's out. After that, or with motion off,
  // it downloads straight away.
  function print() {
    if (out) ticketRef.current.click();
    else setPrinted(true);
  }

  return (
    <section className={furniture.frame}>
      <h2 className={`${furniture.band} ${styles.sign}`}>{ui.station.serviceCentre}</h2>
      <div className={styles.booth}>
        {/* The glass, with the resume held up behind it */}
        <div className={styles.glass}>
          <iframe src={resume.href} title={ui.station.resumePreview} className={styles.preview} />
        </div>
        <div className={styles.counter}>
          <button type="button" className={styles.print} onClick={print}>
            {ui.station.printTicket}
            {/* Says what the button does for screen readers */}
            <span className="visuallyHidden">: {resume.label}</span>
          </button>
          {/* Some phones can't show a PDF inside the page */}
          <a href={resume.href} target="_blank" rel="noopener" className={styles.newTab}>
            {ui.station.openResume}
          </a>
          {/* The slot, and the ticket that comes out of it */}
          <div className={styles.slot}>
            <div className={styles.tray}>
              {out && (
                <a
                  ref={ticketRef}
                  href={resume.href}
                  download={resume.fileName}
                  className={motion ? `${styles.ticket} ${styles.slideOut}` : styles.ticket}
                  onAnimationEnd={() => ticketRef.current.click()}
                >
                  <span className={styles.line}>{art.card.name}</span>
                  <strong>{ui.station.ticketTitle}</strong>
                  <span>{profile.name}</span>
                  <span className={styles.note}>{ui.station.ticketNote}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
