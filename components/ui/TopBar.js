import RecruiterToggle from "./RecruiterToggle";
import SoundPanel from "./SoundPanel";
import ThemeToggle from "./ThemeToggle";
import styles from "./TopBar.module.css";

export default function TopBar() {
  return (
    <header className={styles.bar}>
      <SoundPanel />
      <ThemeToggle />
      <RecruiterToggle />
    </header>
  );
}
