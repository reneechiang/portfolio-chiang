"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { ui } from "@/content/content";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { useTheme } from "@/hooks/useTheme";
import styles from "./ThemeToggle.module.css";

// The current minute, counted from 1970, so the clock redraws only when the
// minute changes. Checked every few seconds.
function subscribeToMinute(listener) {
  const timer = setInterval(listener, 5000);
  return () => clearInterval(timer);
}
const getMinute = () => Math.floor(Date.now() / 60000);

// The 12 marks round the face: longer ones at 12, 3, 6 and 9
const ticks = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  const inner = i % 3 === 0 ? 11.5 : 13.5;
  const point = (r) => `${(20 + r * Math.sin(angle)).toFixed(1)} ${(20 - r * Math.cos(angle)).toFixed(1)}`;
  return `M${point(inner)}L${point(15.5)}`;
}).join("");

// A round station clock showing the visitor's own time. Pressing it switches
// day and night, and the whole screen crossfades over 600 ms (with motion
// allowed, in browsers that can). CSS lights the face and shows the moon at
// night.
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const motion = useMotionAllowed();
  const isNight = theme === "night";
  // Unknown on the server, where the hands show ten past ten until the page
  // knows the visitor's time
  const minute = useSyncExternalStore(subscribeToMinute, getMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60000);
  const minutes = now ? now.getMinutes() : 10;
  const hours = now ? now.getHours() % 12 : 10;

  function toggle() {
    const next = isNight ? "day" : "night";
    if (!motion || !document.startViewTransition) {
      setTheme(next);
      return;
    }
    // The browser snapshots the screen, the theme changes at once inside
    // flushSync, and the old snapshot fades into the new screen
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label={ui.themeToggle}
      className={styles.button}
      onClick={toggle}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true" className={styles.clock}>
        <circle cx="20" cy="20" r="18" className={styles.face} />
        <circle cx="20" cy="20" r="18" />
        <path d={ticks} className={styles.ticks} />
        <path
          d="M15.5 23.5a4 4 0 1 0 4 5.2a3.4 3.4 0 0 1-4-5.2z"
          className={styles.moon}
        />
        <path d="M20 20V11.5" transform={`rotate(${hours * 30 + minutes / 2} 20 20)`} strokeWidth="2" />
        <path d="M20 20V7" transform={`rotate(${minutes * 6} 20 20)`} />
        <circle cx="20" cy="20" r="1.4" className={styles.pin} />
      </svg>
    </button>
  );
}
