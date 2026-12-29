import { ExitIcon } from "@/components/art/Pictograms";
import { skills, ui } from "@/content/content";
import styles from "./Skills.module.css";

// The overhead exit directory sign, hanging from the ceiling on two rods:
// one row per exit, with its yellow letter, the group's name and an arrow
// that way, then the group's skills on small tiles, each with the group's
// pictogram.
export default function Skills() {
  return (
    <div className={styles.hanging}>
      <div className={styles.sign}>
        {skills.map((skill, i) => (
          <section key={skill.exit} className={styles.exit}>
            <h2 className={styles.heading}>
              <span className={styles.letter}>
                <span className="visuallyHidden">{ui.station.exit} </span>
                {skill.exit}
              </span>
              {skill.group}
              {/* The exits lead both ways along the platform */}
              <svg
                className={i % 2 ? `${styles.arrow} ${styles.left}` : styles.arrow}
                viewBox="0 0 32 24"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M2 12H28M19 4L28 12L19 20" />
              </svg>
            </h2>
            <ul className={styles.tiles}>
              {skill.items.map((item) => (
                <li key={item} className={styles.tile}>
                  <ExitIcon icon={skill.icon} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
