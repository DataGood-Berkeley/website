import Image from "next/image";
import { APPLY, MISSION, SEMESTER, SERVER, STAGES, TRACKS_LINK, type JoinStage } from "@/config/join";
import neonLogo from "@/public/join/dg-neon.png";
import AsciiObject, { type ObjectName } from "./AsciiObject";
import styles from "./JoinPoster.module.css";
import JoinTracks from "./JoinTracks";

// One object leads into each card. Positions live in the CSS module.
const STOPS: { object: ObjectName; place: string; card: string }[] = [
  { object: "planet-a", place: styles.planetA, card: styles.card1 },
  { object: "planet-ringed", place: styles.ringed, card: styles.card2 },
  { object: "station", place: styles.station, card: styles.card3 },
  { object: "freighter", place: styles.freighter, card: styles.card4 },
  { object: "planet-b", place: styles.planetB, card: styles.card5 },
];

// In the poster's 1200 x 1800 units.
const TRAIL = [
  "M1076 503C940 540 830 556 700 550S440 528 330 545C270 556 230 580 188 608",
  "M108 834C200 880 300 932 430 938S640 912 740 920C805 926 845 944 876 962",
  "M880 1150C800 1180 710 1202 610 1197S440 1174 370 1178C315 1184 282 1212 254 1246",
  "M326 1398C350 1432 352 1448 334 1478C310 1518 240 1530 162 1537",
];

function Card({ stage, className }: { stage: JoinStage; className: string }) {
  return (
    <section className={`${styles.card} ${className}`}>
      <h2 className={styles.heading}>{stage.title}</h2>
      <ul className={styles.rows}>
        {stage.rows.map((row) => (
          <li key={row.left} className={styles.row}>
            <span>
              {row.left}
              {row.strong && <strong> {row.strong}</strong>}
            </span>
            {row.right && <span>{row.right}</span>}
            {row.links && (
              <span className={styles.links}>
                {row.links.map((link) => (
                  <a key={link.href} href={link.closed ? undefined : link.href} aria-disabled={link.closed}>
                    {link.label}
                  </a>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function JoinPoster() {
  return (
    <main className={styles.wrap}>
      <div className={styles.poster}>
        <svg className={styles.trail} viewBox="0 0 1200 1800" aria-hidden="true">
          {TRAIL.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <Image className={styles.logo} src={neonLogo} alt="" priority />
        <h1 className={styles.title}>
          datagood <span className={styles.semester}>{SEMESTER}</span>
        </h1>
        <a className={styles.tracksLink} href="#tracks">
          {TRACKS_LINK} <span aria-hidden="true">→</span>
        </a>
        {STOPS.map((stop, i) => (
          <div key={stop.object} className={styles.stop}>
            <div className={styles.approach}>
              <AsciiObject name={stop.object} className={`${styles.object} ${stop.place}`} />
              <svg className={styles.hop} viewBox="0 0 160 100" aria-hidden="true">
                <path d="M6 14C70 10 128 34 146 94" />
              </svg>
            </div>
            <Card stage={STAGES[i]} className={stop.card} />
          </div>
        ))}
        <p className={styles.mission}>{MISSION}</p>
      </div>
      <JoinTracks />
      <div className={styles.actions}>
        <a className={styles.apply} href={APPLY.closed ? undefined : APPLY.href} aria-disabled={APPLY.closed}>
          {APPLY.label}
        </a>
        <a className={styles.server} href={SERVER.href}>
          {SERVER.label}
        </a>
      </div>
    </main>
  );
}
