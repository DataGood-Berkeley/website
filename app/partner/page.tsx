import type { Metadata } from "next";
import PartnerSections from "@/components/partner/PartnerSections";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import styles from "../page.module.css";

export const metadata: Metadata = {
  description: "Bring a project to datagood at UC Berkeley: how it works, what to bring and how to get in touch.",
};

export default function PartnerPage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/partner" />
      <PartnerSections />
      <SiteFooter />
    </div>
  );
}
