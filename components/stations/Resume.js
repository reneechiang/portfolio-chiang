import { resume, ui } from "@/content/content";
import styles from "./stations.module.css";

// The customer service window: a preview of the resume and a ticket to take.
export default function Resume() {
  return (
    <div className={styles.window}>
      <iframe
        src={resume.href}
        title={ui.station.resumePreview}
        className={styles.preview}
      />
      <div className={styles.counter}>
        <a
          href={resume.href}
          download={resume.fileName}
          className={styles.ticket}
        >
          {ui.station.printTicket}
          {/* Says what the button does for screen readers */}
          <span className="visuallyHidden">: {resume.label}</span>
        </a>
        {/* Some phones can't show a PDF inside the page */}
        <a href={resume.href} target="_blank" rel="noopener">
          {ui.station.openResume}
        </a>
      </div>
    </div>
  );
}
