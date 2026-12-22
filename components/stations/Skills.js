import { skills, ui } from "@/content/content";
import styles from "./stations.module.css";

// The exit directory sign: one exit per skill group.
export default function Skills() {
  return (
    <div className={styles.exits}>
      {skills.map((skill) => (
        <section key={skill.exit}>
          <h2 className={styles.exitSign}>
            <span className={styles.exitLetter}>
              <span className="visuallyHidden">{ui.station.exit} </span>
              {skill.exit}
            </span>
            {skill.group}
          </h2>
          <ul className={styles.tags}>
            {skill.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
