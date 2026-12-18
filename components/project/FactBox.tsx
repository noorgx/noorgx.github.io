import { SITE } from "@/lib/site";
import type { Project } from "@/lib/content/load";
import styles from "./FactBox.module.css";

const CHECKED: Record<Project["checkedHow"], string> = {
  ci: "Automated tests pass on GitHub",
  local: "I ran it on my machine; the results are in the repo",
  emulator: "I ran it against local stand-ins for the cloud services",
  sample: "I ran it on sample data",
  "real-work": "Live product",
};

export function checkedText(how: Project["checkedHow"]): string {
  return CHECKED[how];
}

export function FactBox({ project, areaTitle }: { project: Project; areaTitle: string }) {
  const real = project.checkedHow === "real-work";
  const codeUrl = real ? "" : `${SITE.githubUrl}/${project.repo}`;
  return (
    <section className={styles.facts} aria-label="Project facts">
      <dl>
        <div className={styles.row}>
          <dt>Area</dt>
          <dd>{areaTitle}</dd>
        </div>
        {project.stack.length > 0 && (
          <div className={styles.row}>
            <dt>Stack</dt>
            <dd>
              <ul className={styles.chips}>
                {project.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {codeUrl && (
          <div className={styles.row}>
            <dt>Code</dt>
            <dd>
              <a className={styles.code} href={codeUrl} target="_blank" rel="noopener">
                {codeUrl.replace("https://", "")}
              </a>
            </dd>
          </div>
        )}
        <div className={styles.row}>
          <dt>Type</dt>
          <dd>{real ? "Real work at Jigsol.ai" : "Showcase build"}</dd>
        </div>
        <div className={styles.row}>
          <dt>How I tested it</dt>
          <dd>{checkedText(project.checkedHow)}</dd>
        </div>
      </dl>
    </section>
  );
}
