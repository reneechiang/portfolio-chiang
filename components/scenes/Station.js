import { useEffect, useRef } from "react";
import About from "@/components/stations/About";
import Contact from "@/components/stations/Contact";
import Experience from "@/components/stations/Experience";
import Projects from "@/components/stations/Projects";
import Resume from "@/components/stations/Resume";
import Skills from "@/components/stations/Skills";
import RouteMap from "@/components/ui/RouteMap";
import { stations, ui } from "@/content/content";
import styles from "./Station.module.css";

// Which section each station shows
const sections = {
  about: About,
  experience: Experience,
  projects: Projects,
  skills: Skills,
  resume: Resume,
  contact: Contact,
};

// One stop on the line: the mini route map, the station's name on its tile
// wall, its section, and a way back to the train.
export default function Station({ id, onSelect, onBack }) {
  const station = stations.find((s) => s.id === id);
  const Section = sections[id];
  const headingRef = useRef(null);

  // Move keyboard and screen reader focus to the new station's name, so
  // visitors land at the top of what just appeared.
  useEffect(() => {
    headingRef.current.focus();
  }, [id]);

  return (
    // --tile is this station's colour, for the wall and anything inside it.
    <main
      className={styles.page}
      style={{ "--tile": `var(--tile-${station.id})` }}
    >
      <RouteMap current={id} onSelect={onSelect} size="mini" />
      <div className={styles.wall}>
        <h1 ref={headingRef} tabIndex={-1}>
          {station.name}
        </h1>
      </div>
      {Section && (
        <div className={styles.content}>
          <Section />
        </div>
      )}
      <button type="button" className={styles.back} onClick={onBack}>
        {ui.station.backToTrain}
      </button>
    </main>
  );
}
