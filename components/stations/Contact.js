import CopyButton from "@/components/ui/CopyButton";
import { links } from "@/content/content";
import styles from "./stations.module.css";

const email = links.find((link) => link.href.startsWith("mailto:"));

// The Wingyan card, turned over: every way to get in touch.
export default function Contact() {
  return (
    <div className={styles.card}>
      <dl className={styles.contacts}>
        {links.map((link) => (
          <div key={link.label}>
            <dt>{link.label}</dt>
            <dd>
              <a href={link.href}>{link.text}</a>
            </dd>
          </div>
        ))}
      </dl>
      <CopyButton text={email.text} />
    </div>
  );
}
