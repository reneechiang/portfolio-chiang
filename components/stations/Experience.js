import { useState } from "react";
import { education, experience, ui } from "@/content/content";
import furniture from "./furniture.module.css";
import styles from "./Experience.module.css";

// Every stop on the career line, school first, then each role: its name on
// the strip, then its date and details for the panel below
const stops = [
  ...education.map((item) => ({
    name: item.school,
    date: item.date,
    details: [item.degree, item.honors],
  })),
  ...experience.map((item) => ({
    name: item.company,
    date: item.date,
    details: [item.role, item.detail],
  })),
];

// The route strip from above the platform doors, redrawn as a career line:
// a red line with one stop per school or role, names alternating above and
// below it. Pointing at a stop, focusing it or tapping it shows its details
// on the panel underneath; the first stop shows to begin with.
export default function Experience() {
  const [shown, setShown] = useState(0);
  const stop = stops[shown];

  return (
    <>
      <div className={furniture.frame}>
        <div className={`${furniture.lit} ${styles.strip}`}>
          <h2 className={styles.title}>{ui.station.careerLine}</h2>
          <ol className={styles.line} style={{ "--stops": stops.length }}>
            {stops.map((item, i) => (
              <li key={item.name} className={i % 2 ? styles.below : styles.above}>
                <button
                  type="button"
                  className={styles.stop}
                  aria-pressed={i === shown}
                  aria-controls="career-details"
                  onClick={() => setShown(i)}
                  onFocus={() => setShown(i)}
                  onMouseEnter={() => setShown(i)}
                >
                  <span className={styles.name}>{item.name}</span>
                  <span className={styles.dot} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* Read out when it changes, so screen readers hear the new stop */}
      <section id="career-details" className={`${furniture.frame} ${styles.panel}`} aria-live="polite">
        <h3 className={furniture.band}>{stop.name}</h3>
        <div className={`${furniture.lit} ${styles.details}`}>
          <p className={styles.date}>{stop.date}</p>
          {stop.details.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>
      {/* Printed instead of the strip and panel, with every stop's details */}
      <ol className={styles.printed}>
        {stops.map((item) => (
          <li key={item.name}>
            <h3>{item.name}</h3>
            <p className={styles.date}>{item.date}</p>
            {item.details.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </li>
        ))}
      </ol>
    </>
  );
}
