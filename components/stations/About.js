import { about } from "@/content/content";
import styles from "./stations.module.css";

// The station information board, then a row of advert posters.
export default function About() {
  return (
    <>
      <section className={styles.board}>
        <h2 className={styles.boardTitle}>{about.boardTitle}</h2>
        <div className={styles.boardBody}>
          {about.bio.map((sentence) => (
            <p key={sentence}>{sentence}</p>
          ))}
        </div>
      </section>
      <ul className={`${styles.posters} ${styles.funPosters}`}>
        {about.posters.map((poster) => (
          <li key={poster.id} className={styles.poster}>
            <h3>{poster.title}</h3>
            <p>{poster.line}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
