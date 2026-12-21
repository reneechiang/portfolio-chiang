import RecruiterToggle from "./RecruiterToggle";
import styles from "./TopBar.module.css";

export default function TopBar() {
  return (
    <header className={styles.bar}>
      <RecruiterToggle />
    </header>
  );
}
