import { education, experience, links, profile, ui } from "@/content/content";
import styles from "./RecruiterView.module.css";

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function RecruiterView() {
  return (
    <main className={styles.page}>
      <header>
        <h1 className={styles.name}>{profile.name}</h1>
        <hr className={styles.rule} />
        <p>{profile.tagline}</p>
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </header>

      <Section title={ui.sections.education}>
        {education.map((item) => (
          <div key={item.school} className={styles.entry}>
            <h3>{item.school}</h3>
            <p>{item.date}</p>
            <p>{item.degree}</p>
          </div>
        ))}
      </Section>

      <Section title={ui.sections.experience}>
        {experience.map((item) => (
          <div key={item.company} className={styles.entry}>
            <h3>{item.company}</h3>
            <p>{item.date}</p>
            <p>
              {item.role}, {item.detail}
            </p>
          </div>
        ))}
      </Section>
    </main>
  );
}
