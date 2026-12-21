import { ui } from "@/content/content";
import styles from "./RidePlaceholder.module.css";

// Stands in for the train ride until its scenes are built.
export default function RidePlaceholder() {
  return (
    <main className={styles.page}>
      <h1>{ui.ride.title}</h1>
      <p>{ui.ride.message}</p>
    </main>
  );
}
