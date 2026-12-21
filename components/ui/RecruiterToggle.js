"use client";

import { ui } from "@/content/content";
import { useRecruiter } from "@/hooks/useRecruiter";
import styles from "./RecruiterToggle.module.css";

export default function RecruiterToggle() {
  const { recruiter, setRecruiter } = useRecruiter();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={recruiter}
      className={styles.pill}
      onClick={() => setRecruiter(!recruiter)}
    >
      <span className="visuallyHidden">{ui.recruiterToggle.label}</span>
      <span aria-hidden="true" className={recruiter ? "" : styles.selected}>
        {ui.recruiterToggle.ride}
      </span>
      <span aria-hidden="true" className={recruiter ? styles.selected : ""}>
        {ui.recruiterToggle.recruiter}
      </span>
    </button>
  );
}
