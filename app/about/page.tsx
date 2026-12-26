import type { Metadata } from "next";
import AboutSections from "@/components/about/AboutSections";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "About | datagood",
  description: "The mission, values and track record of datagood, a student-run data science club at UC Berkeley.",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/about" />
      <AboutSections />
      <SiteFooter />
    </div>
  );
}
