import { projects } from "@/content/content";
import styles from "./stations.module.css";

// A wall of advert lightboxes, one poster per project.
export default function Projects() {
  return (
    <div className={styles.posters}>
      {projects.map((project) => (
        <article key={project.id} className={styles.poster}>
          <h2>{project.title}</h2>
          <p className={styles.date}>
            {project.event} · {project.role}
          </p>
          {project.award && (
            <p>
              <strong>{project.award}</strong>
            </p>
          )}
          <p className={styles.pitch}>{project.pitch}</p>
          {project.note && <p>{project.note}</p>}
          <ul className={styles.tags}>
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ul className={styles.links}>
            {project.links.map((link) => (
              <li key={link.label}>
                {/* The hidden project name tells screen readers which link this is */}
                <a href={link.href}>
                  <span className="visuallyHidden">{project.title} </span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
