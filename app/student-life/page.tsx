import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import StudentLife from "@/components/student-life/StudentLife";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "Student life | datagood",
  description: "Socials, retreats, lineages and banquets at datagood, UC Berkeley, and where our members go next.",
};

export default function StudentLifePage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/student-life" />
      <StudentLife />
      <SiteFooter />
    </div>
  );
}
