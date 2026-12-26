import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import styles from "./page.module.css";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.missing}>
        <h1>Page not found</h1>
        <Link href="/">Back to the homepage</Link>
      </main>
      <SiteFooter />
    </div>
  );
}
