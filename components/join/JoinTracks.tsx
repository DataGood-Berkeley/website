import { TRACKS, TRACKS_INTRO, TRACKS_TITLE } from "@/config/join";
import styles from "./JoinTracks.module.css";

/** What each track is like. The text is in config/join. */
export default function JoinTracks() {
  return (
    <section id="tracks" className={styles.tracks}>
      <h2 className={styles.title}>{TRACKS_TITLE}</h2>
      <p className={styles.intro}>{TRACKS_INTRO}</p>
      <div className={styles.cards}>
        {TRACKS.map((track) => (
          <article key={track.name} className={styles.card}>
            <h3 className={styles.name}>{track.name}</h3>
            <ul className={styles.points}>
              {track.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
