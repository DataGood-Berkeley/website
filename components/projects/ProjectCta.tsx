import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import styles from "./ProjectCta.module.css";

export default function ProjectCta() {
  return (
    <>
      <CtaBand
        id="partner"
        title="Bring us a project"
        text="We work with nonprofits, medical centers, research institutes and companies. One or two project managers and four to six teammates take on your project for 10 weeks."
        button={{ href: "mailto:datagood@berkeley.edu", label: "Partner with us" }}
      />
      <section className={styles.students}>
        <h2>For students</h2>
        <p>
          <strong>Industry projects</strong> put four to six teammates and one or two project managers with an outside
          organization for 10 weeks.
        </p>
        <p>
          <strong>Research projects</strong> are teams of two or three that go through the whole data science process,
          with no outside client.
        </p>
        <Link prefetch={false} className={styles.join} href="/join">
          Join the club
        </Link>
      </section>
    </>
  );
}
