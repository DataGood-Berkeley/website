import Image from "next/image";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import GalleryImage from "@/components/GalleryImage";
import { CLIENT_IDS, EMAIL, EMAIL_LINK } from "@/config/partner";
import { PROJECTS } from "@/config/projects";
import styles from "./PartnerSections.module.css";

const STEPS = [
  {
    name: "Tell us about your problem",
    text: "Send us an email about what you’re working on. A few sentences is enough, and you don’t need to have a solution in mind.",
  },
  {
    name: "We agree on a plan",
    text: "We’ll meet with you, ask questions, and settle on what the team will make and when you’ll have it.",
  },
  {
    name: "A student team builds it",
    text: "The team works on your project for 10 weeks and checks in with you along the way. At the end, you get the finished work and instructions for using it.",
  },
];

const NEEDS = [
  {
    name: "A question or problem",
    text: "It could be something you want to understand, predict, or build. If it’s still a bit vague, we can help you narrow it down.",
  },
  {
    name: "Any data you have",
    text: "Spreadsheets, survey answers, documents, and recordings all work. It’s fine if they’re messy.",
  },
  {
    name: "One person we can talk to",
    text: "Someone who knows the problem well and can answer the team’s questions during the project.",
  },
];

const CLIENTS = CLIENT_IDS.flatMap((id) => PROJECTS.filter((project) => project.id === id));

export default function PartnerSections() {
  return (
    <main>
      <section id="partner" className={`${styles.section} ${styles.split} ${styles.hero}`}>
        <div>
          <h1>Bring us a problem</h1>
          <p className={styles.intro}>
            DataGood is a student-run data science club at UC Berkeley. We take on projects for nonprofits, research
            groups, and companies, with a team of five to eight students on each one.
          </p>
          <div className={styles.actions}>
            <a className={styles.button} href={EMAIL_LINK}>
              Email us
            </a>
            <a className={styles.link} href={EMAIL_LINK}>
              {EMAIL}
            </a>
          </div>
        </div>
        <Image
          className={styles.photo}
          src="/partner/team.webp"
          alt="Five DataGood members in suits on the steps of a campus building"
          width={1500}
          height={1200}
          sizes="(max-width: 820px) 92vw, 45vw"
          loading="eager"
          fetchPriority="high"
        />
      </section>

      <section id="how" className={`${styles.section} ${styles.alt}`}>
        <h2>How it works</h2>
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.name}>
              <h3>{step.name}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="bring" className={`${styles.section} ${styles.split}`}>
        <h2>What to bring</h2>
        <ul className={styles.needs}>
          {NEEDS.map((need) => (
            <li key={need.name}>
              <h3>{need.name}</h3>
              <p>{need.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="clients" className={`${styles.section} ${styles.alt} ${styles.split} ${styles.clients}`}>
        <div>
          <h2>Who we’ve worked with</h2>
          <p className={styles.intro}>
            Our clients have ranged from tech companies and international organizations to conservation groups and local
            nonprofits.
          </p>
          <Link prefetch={false} className={styles.link} href="/projects">
            See our past work
          </Link>
        </div>
        <ul className={styles.tiles}>
          {CLIENTS.map((client) => (
            <li key={client.id}>
              <span className={styles.logo} style={{ width: `${client.logoWidth}%` }}>
                <GalleryImage
                  src={`/projects/${client.id}.png`}
                  alt={client.name}
                  fill
                  sizes="(max-width: 480px) 32vw, (max-width: 820px) 22vw, 11vw"
                />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand
        id="contact"
        title="Get in touch"
        text="Tell us who you are and what you’d like help with. If you’re not sure whether it’s a good fit, email us anyway and we’ll talk it through."
        button={{ href: EMAIL_LINK, label: "Email us" }}
        link={{ href: EMAIL_LINK, label: EMAIL }}
      />
    </main>
  );
}
