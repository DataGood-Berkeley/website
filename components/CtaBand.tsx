import Link from "next/link";
import styles from "./CtaBand.module.css";

type Action = { href: string; label: string; closed?: boolean };

/** The pink band that closes a page. `link` is a quieter second action beside the button. */
export default function CtaBand({
  id,
  title,
  text,
  button,
  link,
}: {
  id?: string;
  title: string;
  text: string;
  button: Action;
  link?: Action;
}) {
  return (
    <section id={id} className={styles.band}>
      <h2>{title}</h2>
      <div>
        <p>{text}</p>
        <div className={styles.actions}>
          {button.href.startsWith("/") && !button.closed ? (
            <Link prefetch={false} className={styles.button} href={button.href}>
              {button.label}
            </Link>
          ) : (
            <a className={styles.button} href={button.closed ? undefined : button.href} aria-disabled={button.closed}>
              {button.label}
            </a>
          )}
          {link && (
            <a className={styles.link} href={link.href}>
              {link.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
