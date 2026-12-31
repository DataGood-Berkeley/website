import ClubPhoto from "@/components/home/ClubPhoto";
import HomeSections from "@/components/home/HomeSections";
import HeroSection from "@/components/HeroSection";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <SiteHeader revealAfter="hero-heart-end" />
      <div className={styles.first}>
        <HeroSection />
      </div>
      <main>
        <ClubPhoto />
        <HomeSections />
      </main>
      <SiteFooter />
    </div>
  );
}
