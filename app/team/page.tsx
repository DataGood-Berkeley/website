import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TeamGrid from "@/components/team/TeamGrid";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "Meet the team | datagood",
  description: "The executives and project managers of datagood at UC Berkeley, and how to book a coffee chat with them.",
};

export default function TeamPage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/team" />
      <TeamGrid />
      <SiteFooter />
    </div>
  );
}
