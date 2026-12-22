import { education, experience } from "@/content/content";
import styles from "./stations.module.css";

// The career line: school first, then each role, as stops on one line.
export default function Experience() {
  return (
    <ol className={styles.career}>
      {education.map((item) => (
        <li key={item.school} className={styles.careerStop}>
          <h2>{item.school}</h2>
          <p className={styles.date}>{item.date}</p>
          <p>{item.degree}</p>
          <p>{item.honors}</p>
        </li>
      ))}
      {experience.map((item) => (
        <li key={item.company} className={styles.careerStop}>
          <h2>{item.company}</h2>
          <p className={styles.date}>{item.date}</p>
          <p>
            {item.role}, {item.detail}
          </p>
        </li>
      ))}
    </ol>
  );
}
