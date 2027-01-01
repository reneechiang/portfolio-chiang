"use client";

import { ui } from "@/content/content";
import { useRecruiter } from "@/hooks/useRecruiter";
import { useSound } from "@/hooks/useSound";
import styles from "./SoundPanel.module.css";

const CHANNELS = ["master", "ambience", "effects"];

// Keys that move a slider, so letting go of one is the end of a change
const SLIDER_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"];

export default function SoundPanel() {
  const { recruiter } = useRecruiter();
  const { sound, setSound, play } = useSound();
  const silent = sound.muted || sound.master === 0;

  // Letting go of the Master or Effects slider plays a soft beep at the new
  // volume, so visitors hear what they chose. Before the first tap it plays
  // nothing, like every other sound.
  function preview(channel) {
    if (channel !== "ambience") play("beep", 0, { level: 0.5 });
  }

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
          {silent ? (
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
              onPointerUp={() => preview(channel)}
              onKeyUp={(event) => SLIDER_KEYS.includes(event.key) && preview(channel)}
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
