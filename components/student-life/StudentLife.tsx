import { getImageProps } from "next/image";
import GalleryImage from "@/components/GalleryImage";
import type { CSSProperties } from "react";
import CtaBand from "@/components/CtaBand";
import { APPLY, SERVER } from "@/config/join";
import styles from "./StudentLife.module.css";

type Photo = { id: string; alt: string; width: number; height: number };

const SECTIONS: { name: string; text: string; photos: Photo[] }[] = [
  {
    name: "Socials",
    text: "From our big welcome night to smaller group hangouts, socials keep our community strong throughout the semester. They’re a fun way to relax and connect with people across and within project groups.",
    photos: [
      { id: "social-boat-suits", alt: "Members in suits on a boat on the bay", width: 1100, height: 825 },
      { id: "social-evening", alt: "A crowd of members at an evening social", width: 1100, height: 825 },
      { id: "social-boat-sky", alt: "Members on a boat under a blue sky", width: 1100, height: 825 },
    ],
  },
  {
    name: "Retreat",
    text: "Once a semester, we go on a weekend-long trip where we hike, swim, roast marshmallows, and enjoy the outdoors together. Retreats give members a chance to bond outside of academics and form lasting memories.",
    photos: [
      { id: "retreat-sunset", alt: "Four members posing on the beach at sunset", width: 825, height: 1100 },
      { id: "retreat-smores", alt: "Members making s’mores around a fire at night", width: 825, height: 1100 },
      { id: "retreat-house", alt: "Members packed into the retreat house living room", width: 825, height: 1100 },
    ],
  },
  {
    name: "Lineages",
    text: "Each semester, returning members and new members may choose to be matched together through our big/little system. This tradition builds strong mentorship, guidance, and lifelong friendships within the club.",
    photos: [
      { id: "lineage-three", alt: "A lineage of three members on the beach at night", width: 1100, height: 734 },
      { id: "lineage-seven", alt: "A lineage of seven members on the beach at night", width: 1100, height: 734 },
      { id: "lineage-five", alt: "A lineage of five members on the beach at night", width: 1100, height: 734 },
    ],
  },
  {
    name: "Banquet",
    text: "At the end of each semester, we celebrate our hard work with a banquet. Members showcase their projects, reflect on achievements, and celebrate friendships.",
    photos: [
      { id: "banquet-six", alt: "Six members dressed up for banquet", width: 1100, height: 825 },
      { id: "banquet-door", alt: "Six members posing in front of a wooden door", width: 480, height: 640 },
      { id: "banquet-dresses", alt: "Four members in formal dresses", width: 480, height: 640 },
    ],
  },
];

// ratio is the logo's width over its height. scale evens out logos that look heavier or lighter than the rest.
const COMPANIES: { name: string; file: string; ratio: number; scale?: number }[] = [
  { name: "McKinsey & Company", file: "mckinsey", ratio: 3.24, scale: 1.15 },
  { name: "Google", file: "google", ratio: 3.042 },
  { name: "Robinhood", file: "robinhood", ratio: 5.213 },
  { name: "AT&T", file: "att", ratio: 2.433 },
  { name: "Pfizer", file: "pfizer", ratio: 2.442 },
  { name: "Capital One", file: "capital-one", ratio: 2.786 },
  { name: "Visa", file: "visa", ratio: 3.096, scale: 0.85 },
  { name: "NASA", file: "nasa", ratio: 3.58, scale: 0.9 },
  { name: "TikTok", file: "tiktok", ratio: 3.675 },
  { name: "Atlassian", file: "atlassian", ratio: 8.527 },
  { name: "Pinterest", file: "pinterest", ratio: 0.998, scale: 0.8 },
  { name: "PwC", file: "pwc", ratio: 2.068, scale: 0.9 },
  { name: "Cisco", file: "cisco", ratio: 1.896, scale: 0.9 },
  { name: "DoorDash", file: "doordash", ratio: 8.621 },
  { name: "Meta", file: "meta", ratio: 4.959 },
  { name: "Intel", file: "intel", ratio: 2.37, scale: 0.8 },
  { name: "Apple", file: "apple", ratio: 0.815, scale: 0.8 },
  { name: "Citadel", file: "citadel", ratio: 8.348 },
  { name: "Microsoft", file: "microsoft", ratio: 4.68 },
  { name: "NVIDIA", file: "nvidia", ratio: 5.263 },
  { name: "Bloomberg", file: "bloomberg", ratio: 5.425, scale: 0.9 },
  { name: "Deloitte", file: "deloitte", ratio: 5.345, scale: 0.9 },
  { name: "Tesla", file: "tesla", ratio: 1, scale: 0.8 },
  { name: "Amazon", file: "amazon", ratio: 3.318 },
];

function PhotoRow({ photos }: { photos: Photo[] }) {
  const total = photos.reduce((sum, photo) => sum + photo.width / photo.height, 0);
  return (
    <div className={styles.photos}>
      {photos.map((photo, index) => {
        const ratio = photo.width / photo.height;
        // The row is 92% of the screen, shared out by ratio. On phones the first photo gets its own line.
        const share = Math.ceil((92 * ratio) / total);
        return (
          <GalleryImage
            key={photo.id}
            src={`/student-life/${photo.id}.webp`}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes={`(max-width: 639px) ${index === 0 ? 92 : 46}vw, ${share}vw`}
            style={{ "--ratio": ratio } as CSSProperties}
          />
        );
      })}
    </div>
  );
}

// The hero crops its photo, so each photo is drawn wider than the screen. The sizes allow for that.
function HeroPhoto() {
  const alt = "Members around a beach bonfire at night";
  const { props: phone } = getImageProps({
    src: "/student-life/hero-bonfire-phone.webp",
    alt,
    width: 900,
    height: 774,
    sizes: "175vw",
  });
  const { props: wide } = getImageProps({
    src: "/student-life/hero-bonfire.webp",
    alt,
    width: 1512,
    height: 1115,
    sizes: "max(100vw, 922px)",
    loading: "eager",
    fetchPriority: "high",
  });
  return (
    <picture>
      <source media="(max-width: 639px)" srcSet={phone.srcSet ?? phone.src} sizes={phone.sizes} />
      <img {...wide} alt={alt} className={styles.heroPhoto} />
    </picture>
  );
}

export default function StudentLife() {
  return (
    <main className={styles.life}>
      <div className={styles.hero}>
        <HeroPhoto />
        <h1 className={styles.title}>Student life</h1>
        <p className={styles.intro}>
          We balance a wholesome community with lively, fun energy, so everyone feels welcome, whether you’re new to the
          team or a returning member. Social points reward members for showing up, contributing, and growing together.
        </p>
      </div>
      {SECTIONS.map((section) => (
        <section key={section.name} className={styles.section}>
          <div className={styles.split}>
            <h2>{section.name}</h2>
            <p>{section.text}</p>
          </div>
          <PhotoRow photos={section.photos} />
        </section>
      ))}
      <section className={styles.section}>
        <div className={styles.split}>
          <h2 id="careers">Where we go</h2>
          <p>
            Our members become project managers, analysts, consultants, software engineers, and data scientists. They
            carry a deep commitment to social good to every company they work or intern for.
          </p>
        </div>
        <ul className={styles.companies}>
          {COMPANIES.map(({ name, file, ratio, scale = 1 }) => (
            <li key={file}>
              <GalleryImage
                src={`/student-life/logos/${file}.svg`}
                alt={name}
                width={Math.round(ratio * 100)}
                height={100}
                style={{ "--size": (Math.sqrt(ratio) * scale).toFixed(3) } as CSSProperties}
              />
            </li>
          ))}
        </ul>
      </section>
      <CtaBand
        id="join"
        title="Join the club"
        text="If you want to drive change with data science, apply for our Research or Industry project teams."
        button={APPLY}
        link={SERVER}
      />
    </main>
  );
}
