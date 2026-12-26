import type { Metadata } from "next";
import ProjectCta from "@/components/projects/ProjectCta";
import ProjectWall from "@/components/projects/ProjectWall";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "Projects | datagood",
  description: "The organizations datagood at UC Berkeley has worked with, what we built for them, and our student research.",
};

export default function ProjectsPage() {
  return (
    <div className={styles.page}>
      <SiteHeader current="/projects" />
      <main>
        <ProjectWall />
        <ProjectCta />
      </main>
      <SiteFooter />
    </div>
  );
}
