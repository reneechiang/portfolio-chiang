import RecruiterToggle from "./RecruiterToggle";
import ThemeToggle from "./ThemeToggle";
import styles from "./TopBar.module.css";

export default function TopBar() {
  return (
    <header className={styles.bar}>
      <ThemeToggle />
      <RecruiterToggle />
    </header>
  );
}
