import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { projects, ui } from "@/content/content";
import furniture from "./furniture.module.css";
import styles from "./Projects.module.css";

// A long wall of advert lightboxes, one poster per project. Scrolling walks
// along it: the station's content scrolls down as usual, but the wall stays
// pinned in view while its posters slide past sideways, each in turn coming
// to the middle, and the platform behind slides more slowly. Each poster
// opens a detail card about its project. With motion off, the posters simply
// wrap down the page.
export default function Projects() {
  const motion = useMotionAllowed();
  const walkRef = useRef(null);
  const wallRef = useRef(null);
  const trackRef = useRef(null);
  const cardRef = useRef(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (!motion) return;
    const walk = walkRef.current;
    const wall = wallRef.current;
    const track = trackRef.current;
    const scroller = walk.closest("[data-scroller]");
    const station = walk.closest("main");
    let along = 0;
    let frame = 0;

    // How far the posters slide: from the first in the middle to the last
    // in the middle. Scrolling that far past the walk's top slides them all
    // the way, so the walk is that much taller than the wall, or than the
    // view below the wall's pinned top if that's taller, so the page can
    // always scroll far enough.
    function measure() {
      along = Math.max(0, track.scrollWidth - wall.clientWidth);
      const pinnedAt = parseFloat(getComputedStyle(wall).top);
      const room = Math.max(wall.offsetHeight, scroller.clientHeight - pinnedAt);
      walk.style.height = `${room + along}px`;
      update();
    }

    // How far through the walk the visitor has scrolled, from 0 to 1
    function update() {
      frame = 0;
      const pinnedAt = parseFloat(getComputedStyle(wall).top);
      const scrolled = scroller.getBoundingClientRect().top + pinnedAt - walk.getBoundingClientRect().top;
      const progress = along ? Math.min(Math.max(scrolled / along, 0), 1) : 0;
      track.style.transform = `translateX(${-progress * along}px)`;
      station.style.setProperty("--walk", progress);
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    measure();
    scroller.addEventListener("scroll", onScroll);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      walk.style.height = "";
      track.style.transform = "";
      station.style.removeProperty("--walk");
    };
  }, [motion]);

  // Tabbing to a poster scrolls the walk to bring it to the middle
  function bringIntoView(i) {
    if (!motion || projects.length < 2) return;
    const walk = walkRef.current;
    const scroller = walk.closest("[data-scroller]");
    const pinnedAt = parseFloat(getComputedStyle(wallRef.current).top);
    const along = walk.offsetHeight - wallRef.current.offsetHeight;
    const start = scroller.scrollTop + walk.getBoundingClientRect().top - scroller.getBoundingClientRect().top - pinnedAt;
    scroller.scrollTo({ top: start + (along * i) / (projects.length - 1) });
  }

  // The card opens once it has the project drawn in it, so focus lands on
  // its first link or button
  useEffect(() => {
    if (open) cardRef.current.showModal();
  }, [open]);

  return (
    <>
      <div ref={walkRef} className={motion ? styles.walk : undefined}>
        <div ref={wallRef} className={motion ? styles.wall : undefined}>
          <ul ref={trackRef} className={motion ? styles.track : styles.grid}>
            {projects.map((project, i) => (
              <li key={project.id} className={`${furniture.lightbox} ${styles.lightbox}`}>
                <article className={`${furniture.lit} ${styles.poster}`}>
                  <p className={styles.event}>{project.event}</p>
                  <h2>{project.title}</h2>
                  {project.award && <p className={styles.award}>{project.award}</p>}
                  <p className={styles.pitch}>{project.pitch}</p>
                  <ul className={styles.stack}>
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {/* The whole poster is this button's to click */}
                  <button
                    type="button"
                    className={styles.open}
                    onClick={() => setOpen(project)}
                    onFocus={() => bringIntoView(i)}
                  >
                    {ui.station.viewProject}
                    <span className="visuallyHidden"> {project.title}</span>
                  </button>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ProjectCard project={open} cardRef={cardRef} onClose={() => setOpen(null)} />
    </>
  );
}

// A project's detail card, like a station notice: a navy band with its
// title, then everything about it. A native dialog, so Esc closes it and
// focus stays inside while it's open.
function ProjectCard({ project, cardRef, onClose }) {
  return (
    <dialog
      ref={cardRef}
      className={`${furniture.frame} ${styles.card}`}
      aria-labelledby="project-card-title"
      onClose={onClose}
    >
      {project && (
        <>
          <h2 id="project-card-title" className={`${furniture.band} ${styles.cardTitle}`}>
            {project.title}
          </h2>
          <div className={`${furniture.lit} ${styles.cardBody}`}>
            <p className={styles.event}>
              {project.event} · {project.role}
            </p>
            {project.award && <p className={styles.award}>{project.award}</p>}
            <p className={styles.pitch}>{project.pitch}</p>
            {project.note && <p>{project.note}</p>}
            {project.highlights && (
              <ul className={styles.highlights}>
                {project.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            {project.screenshots && (
              <div className={styles.screenshots}>
                {project.screenshots.slice(0, 3).map((shot) => (
                  <Image key={shot.src} src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
                ))}
              </div>
            )}
            <ul className={styles.stack}>
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul className={styles.links}>
              {project.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>
                    <span className="visuallyHidden">{project.title} </span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <form method="dialog">
            <button type="submit" className={styles.close}>
              {ui.station.close}
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}
