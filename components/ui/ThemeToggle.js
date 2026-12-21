"use client";

import { ui } from "@/content/content";
import { useTheme } from "@/hooks/useTheme";
import styles from "./ThemeToggle.module.css";

// A round station clock. CSS lights the face and shows the moon at night.
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isNight = theme === "night";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label={ui.themeToggle}
      className={styles.button}
      onClick={() => setTheme(isNight ? "day" : "night")}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true" className={styles.clock}>
        <circle cx="20" cy="20" r="17" className={styles.face} />
        <path d="M20 6v3M34 20h-3M20 34v-3M6 20h3" />
        <path d="M20 12v8l5 3" />
        <path
          d="M15.5 23.5a4 4 0 1 0 4 5.2a3.4 3.4 0 0 1-4-5.2z"
          className={styles.moon}
        />
      </svg>
    </button>
  );
}
