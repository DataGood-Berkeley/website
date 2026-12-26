import type { Metadata } from "next";
import JoinPoster from "@/components/join/JoinPoster";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "Join the club | datagood",
  description: "Recruitment dates for datagood at UC Berkeley: applications, infosessions, interviews and decisions.",
};

export default function JoinPage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/join" />
      <JoinPoster />
      <SiteFooter />
    </div>
  );
}
