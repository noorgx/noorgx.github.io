import { SITE } from "@/lib/site";
import { pageMeta, ogImage } from "@/lib/seo";
import { Button } from "@/components/Button";
import styles from "./page.module.css";

export const metadata = pageMeta({
  title: "About",
  description: "Noor builds AI agents, cloud platforms, security tooling, integrations and data pipelines. CTO at Jigsol.ai.",
  path: "/about/",
  image: ogImage("about"),
});

const WHAT = [
  ["AI agents and automation", "LLM agents, RAG, voice agents, n8n workflows, RPA and browser automation."],
  ["Cloud and DevOps", "AWS, Azure and Google Cloud with Terraform, Docker, Kubernetes, CI/CD and monitoring."],
  ["Security", "Penetration testing, vulnerability assessment, cloud posture, detection and response."],
  ["Integrations and payments", "REST and GraphQL APIs, webhooks, Stripe and billing, syncing third-party systems."],
  ["Data", "ETL pipelines, dbt, Spark, BigQuery and Fabric, dashboards in Power BI."],
  ["Full-stack and mobile", "React, Next.js, Node.js, Django, FastAPI, Flutter and React Native."],
];

export default function About() {
  return (
    <div className="wrap">
      <section className={styles.top}>
        <img src="/static/portrait.webp" alt="Noor" width={240} height={320} className={styles.photo} />
        <div>
          <div className="label">About</div>
          <h1 className={styles.h1}>Noor</h1>
          <p className={styles.lead}>
            I'm Noor. I've been building production software for 8 years, for 4 companies, including PKF (KSA) and
            Boyds (US, UK, IE), and for 2 startups. Since 2025 I've been CTO at Jigsol.ai, where I built JigsolOS: payroll,
            rotas, timesheets, pay and bill and invoicing for UK businesses.
          </p>
          <p className={styles.lead}>
            I built every project on this site myself, and the code for each one is on GitHub.
          </p>
          <div className={styles.ctas}>
            <Button href={SITE.upworkUrl}>Hire me on Upwork</Button>
            <Button href={SITE.githubUrl} variant="line">GitHub</Button>
          </div>
          <p className={styles.small}>{SITE.upworkStat} · Arabic, English, German</p>
        </div>
      </section>

      <section className={styles.what}>
        <h2 className={styles.h2}>What I build</h2>
        <dl className={styles.list}>
          {WHAT.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.how}>
        <h2 className={styles.h2}>How I work</h2>
        <p className={styles.lead}>
          We agree the scope and milestones first. I send you an update every day, and I document the code and the
          infrastructure so your team can run it after I hand it over. Send me your project or a short description of the
          problem, and I'll reply with a plan and an estimate.
        </p>
      </section>
    </div>
  );
}
