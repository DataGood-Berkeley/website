import GalleryImage from "@/components/GalleryImage";
import Link from "next/link";
import styles from "./HomeSections.module.css";

const STATS = [
  { label: "industry projects", value: 34 },
  { label: "research projects", value: 38 },
  { label: "semesters", value: 14 },
];

const SERVICES = [
  { name: "Data analysis", text: "We clean up your data, dig through it, and show you what it says." },
  { name: "Machine learning", text: "We train models to make predictions or to sort through large amounts of text." },
  { name: "Software", text: "We build dashboards, maps, apps and data pipelines your team can keep using." },
];

const PHOTOS = [
  { src: "/home/marina.webp", alt: "Members dressed up at the marina" },
  { src: "/home/beach.webp", alt: "Four members on the beach at sunset" },
  { src: "/home/boat.webp", alt: "Members on a boat" },
];

const HALF_WIDTH = "(max-width: 820px) 92vw, 45vw";

export default function HomeSections() {
  return (
    <>
      <section id="about" className={`${styles.section} ${styles.split}`}>
        <div>
          <h2>About us</h2>
          <p>
            DataGood is a student-run data science club at UC Berkeley. Since 2020, our members have built projects with
            nonprofits, research groups and companies.
          </p>
          <dl className={styles.stats}>
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          <Link prefetch={false} className={styles.link} href="/about">
            More about us
          </Link>
        </div>
        <GalleryImage
          src="/home/about.webp"
          alt="Seven DataGood members on the steps of a campus building"
          width={1400}
          height={914}
          sizes={HALF_WIDTH}
        />
      </section>

      <section id="services" className={`${styles.section} ${styles.alt}`}>
        <h2>What we do</h2>
        <div className={styles.services}>
          {SERVICES.map((service) => (
            <div key={service.name}>
              <h3>{service.name}</h3>
              <p>{service.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="partner" className={`${styles.section} ${styles.split}`}>
        <GalleryImage
          src="/home/project-team.webp"
          alt="A DataGood project team in suits"
          width={1400}
          height={1007}
          sizes={HALF_WIDTH}
        />
        <div>
          <h2>Work with us</h2>
          <p>
            Bring us a project and we’ll put a team of five to eight students on it for 10 weeks. We’re open to all kinds
            of work and all kinds of clients.
          </p>
          <Link prefetch={false} className={styles.button} href="/partner">
            Partner with us
          </Link>
        </div>
      </section>

      <section id="student-life" className={`${styles.section} ${styles.alt}`}>
        <div className={styles.join}>
          <div>
            <h2>Join the club</h2>
            <p>
              New members train on research projects together. Outside of project work, we have a retreat, socials and a
              banquet every semester.
            </p>
          </div>
          <div className={styles.links}>
            <Link prefetch={false} className={styles.link} href="/join">
              Join DataGood
            </Link>
            <Link prefetch={false} className={styles.link} href="/student-life">
              Student life
            </Link>
          </div>
        </div>
        <div className={styles.photos}>
          {PHOTOS.map((photo) => (
            <GalleryImage key={photo.src} src={photo.src} alt={photo.alt} width={1000} height={750} sizes="31vw" />
          ))}
        </div>
      </section>
    </>
  );
}
