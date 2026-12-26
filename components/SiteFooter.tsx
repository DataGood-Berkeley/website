import Image from "next/image";
import styles from "./SiteFooter.module.css";

const SOCIAL = [
  { href: "https://www.facebook.com/profile.php?id=61555245124236", label: "Facebook" },
  { href: "https://www.instagram.com/datagoodberkeley/", label: "Instagram" },
  { href: "https://www.linkedin.com/groups/13889217/", label: "LinkedIn" },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <a className={styles.email} href="mailto:datagood@berkeley.edu">
        datagood@<wbr />berkeley.edu
      </a>
      <div className={styles.social}>
        {SOCIAL.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </div>
      <a className={styles.badge} href="https://www.ocf.berkeley.edu/">
        <Image src="/ocf-hosted-penguin.svg" alt="Hosted by the OCF" width={125} height={50} />
      </a>
      <p className={styles.disclaimer}>
        We are a student group acting independently of the University of California. We take full responsibility for
        our organization and this web site.
      </p>
    </footer>
  );
}
