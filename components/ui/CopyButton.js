import { useEffect, useState } from "react";
import { ui } from "@/content/content";
import styles from "./CopyButton.module.css";

// Copies `text` and shows a handwritten "Copied" note for a moment.
export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The browser refused: the email is still on screen to copy by hand.
    }
  }

  return (
    <span className={styles.wrap}>
      <button type="button" className={styles.button} onClick={copy}>
        {ui.station.copyEmail}
      </button>
      {/* role="status" makes screen readers announce the note when it appears */}
      <span role="status" className={styles.note}>
        {copied ? ui.station.copied : ""}
      </span>
    </span>
  );
}
