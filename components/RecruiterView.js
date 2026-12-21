import {
  education,
  experience,
  links,
  profile,
  projects,
  resume,
  skills,
  ui,
} from "@/content/content";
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
        <a
          href={resume.href}
          download={resume.fileName}
          className={styles.resume}
        >
          {resume.label}
        </a>
      </header>

      <Section title={ui.sections.education}>
        {education.map((item) => (
          <div key={item.school} className={styles.entry}>
            <h3>{item.school}</h3>
            <p>{item.date}</p>
            <p>{item.degree}</p>
            <p>{item.honors}</p>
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

      <Section title={ui.sections.projects}>
        <div className={styles.projects}>
          {projects.map((project) => (
            <article key={project.id} className={styles.card}>
              <h3>{project.title}</h3>
              <p>
                {project.event} · {project.role}
              </p>
              {project.award && (
                <p>
                  <strong>{project.award}</strong>
                </p>
              )}
              <p className={styles.pitch}>{project.pitch}</p>
              {project.note && <p>{project.note}</p>}
              <p>{project.stack.join(", ")}</p>
              <ul className={styles.links}>
                {project.links.map((link) => (
                  <li key={link.label}>
                    {/* The hidden project name tells screen readers which link this is */}
                    <a href={link.href}>
                      <span className="visuallyHidden">{project.title} </span>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section title={ui.sections.skills}>
        <dl className={styles.pairs}>
          {skills.map((skill) => (
            <div key={skill.group}>
              <dt>{skill.group}</dt>
              <dd>{skill.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={ui.sections.contact}>
        <dl className={styles.pairs}>
          {links.map((link) => (
            <div key={link.label}>
              <dt>{link.label}</dt>
              <dd>
                <a href={link.href}>{link.text}</a>
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}
