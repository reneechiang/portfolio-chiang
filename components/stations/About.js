import Avatar from "@/components/art/Avatar";
import PosterMotif from "@/components/art/PosterMotifs";
import { about } from "@/content/content";
import furniture from "./furniture.module.css";
import styles from "./About.module.css";

// The station information board, with a framed sketch portrait beside the
// bio, then a row of advert lightboxes, one per hobby.
export default function About() {
  return (
    <>
      <section className={furniture.frame}>
        <h2 className={furniture.band}>{about.boardTitle}</h2>
        <div className={`${furniture.lit} ${styles.boardBody}`}>
          {/* Head and shoulders of the avatar's three-quarter pose. She is
              drawn whole (the sketch filters only reach the part of a
              drawing inside its box) and the frame crops her. */}
          <figure className={styles.portrait} aria-hidden="true">
            <svg viewBox="-140 -550 280 560" focusable="false">
              <Avatar id="about-portrait" pose="threeQuarter" />
            </svg>
          </figure>
          <div className={styles.bio}>
            {about.bio.map((sentence) => (
              <p key={sentence}>{sentence}</p>
            ))}
          </div>
        </div>
      </section>
      <ul className={styles.posters}>
        {about.posters.map((poster) => (
          <li key={poster.id} className={`${furniture.frame} ${styles.lightbox}`}>
            <div className={`${furniture.lit} ${styles.poster}`}>
              <PosterMotif id={poster.id} />
              <h3>{poster.title}</h3>
              <p>{poster.line}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
