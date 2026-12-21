"use client";

import { ui } from "@/content/content";
import { useRecruiter } from "@/hooks/useRecruiter";
import { useSound } from "@/hooks/useSound";
import styles from "./SoundPanel.module.css";

const CHANNELS = ["master", "ambience", "effects"];

export default function SoundPanel() {
  const { recruiter } = useRecruiter();
  const { sound, setSound } = useSound();

  // The recruiter page is silent, so there is nothing to control.
  if (recruiter) return null;

  return (
    <>
      {/* The browser's popover handles Escape, outside clicks and focus */}
      <button
        type="button"
        popoverTarget="sound-panel"
        aria-label={ui.sound.button}
        className={styles.button}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true" className={styles.icon}>
          <path d="M8 16h6l8-7v22l-8-7H8z" />
          {sound.muted ? (
            <path d="M27 16l7 8M34 16l-7 8" />
          ) : (
            <path d="M27 15q4 5 0 10M31 11q7 9 0 18" />
          )}
        </svg>
      </button>

      <div
        id="sound-panel"
        popover="auto"
        role="group"
        aria-label={ui.sound.button}
        className={styles.panel}
      >
        {CHANNELS.map((channel) => (
          <label key={channel} className={styles.row}>
            {ui.sound[channel]}
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={sound[channel]}
              onChange={(event) =>
                setSound({ ...sound, [channel]: Number(event.target.value) })
              }
            />
          </label>
        ))}
        <button
          type="button"
          className={styles.mute}
          onClick={() => setSound({ ...sound, muted: !sound.muted })}
        >
          {sound.muted ? ui.sound.unmute : ui.sound.mute}
        </button>
      </div>
    </>
  );
}
