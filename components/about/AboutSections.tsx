import Image from "next/image";
import styles from "./AboutSections.module.css";

const STATS = [
  { label: "industry projects", value: "34" },
  { label: "research projects", value: "38" },
  { label: "semesters in operation", value: "14" },
  { label: "members since 2020", value: "140+" },
];

const VALUES = [
  {
    name: "Equity-driven impact",
    text: "We prioritize projects that advance social equity and justice, using data to elevate underrepresented voices and empower communities.",
  },
  {
    name: "Integrity in data",
    text: "We uphold the highest standards of ethics, transparency, and responsibility in our analysis, ensuring that our work respects privacy, avoids bias, and promotes trust.",
  },
  {
    name: "Collaborative learning",
    text: (
      <>
        We foster a culture of continuous growth and mutual support, where students, mentors, and partners co-create
        solutions and learn from one another through <span className={styles.nowrap}>hands-on</span>, mission-driven
        projects.
      </>
    ),
  },
];

export default function AboutSections() {
  return (
    <main className={styles.about}>
      <h1 className={styles.title}>Data science for good</h1>
      <div className={styles.photo}>
        <Image
          src="/home/club.webp"
          alt="The whole DataGood club on the steps of a Berkeley building, everyone joining hands into hearts"
          width={2600}
          height={1487}
          sizes="92vw"
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <section className={styles.split}>
        <h2 id="mission">Our mission</h2>
        <p className={styles.lead}>
          DataGood @ Berkeley empowers the next generation of changemakers to harness data science for positive impact.
          Since 2020, our student-led organization has enabled members to design, develop, and deliver real-world
          projects that drive change by partnering with mission-driven organizations to turn data into action.
        </p>
      </section>
      <section aria-label="DataGood in numbers">
        <dl className={styles.stats}>
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={`${styles.split} ${styles.values}`}>
        <h2 id="values">Our values</h2>
        <div>
          {VALUES.map((value) => (
            <div key={value.name} className={styles.value}>
              <h3>{value.name}</h3>
              <p>{value.text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
