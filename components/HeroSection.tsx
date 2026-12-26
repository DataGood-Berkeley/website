"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import liveConfig from "@/config/heart.json";
import { sanitizeConfig } from "@/lib/heart/params";
import Heart, { type HeartHandle } from "./Heart";
import styles from "./HeroSection.module.css";

const LIVE = sanitizeConfig(liveConfig);

// Tune mode exists only under `next dev`; this branch is removed from production builds.
const TuneMode =
  process.env.NODE_ENV === "development" ? dynamic(() => import("./tune/TuneMode"), { ssr: false }) : null;

const noop = () => () => {};
const wantsTune = () => new URLSearchParams(window.location.search).has("tune");

export default function HeroSection() {
  const heart = useRef<HeartHandle>(null);
  const beat = () => heart.current?.beat();
  const tuning = useSyncExternalStore(noop, wantsTune, () => false) && TuneMode !== null;

  return (
    <>
      <div className={styles.stage}>
        <h1 aria-label="datagood" className={styles.title}>
          <span className={`${styles.word} ${styles.l}`}>data</span>
          <span className={`${styles.word} ${styles.r}`}>good</span>
        </h1>
        <Heart ref={heart} config={LIVE} className={styles.heart} />
        <span id="hero-heart-end" aria-hidden="true" className={styles.end} />
      </div>
      <div className={styles.foot}>
        <p className={styles.blurb}>
          We’re UC Berkeley students who design, build and ship data products and research projects for positive
          impact.
        </p>
        <div className={styles.actions}>
          <div className={styles.buttons}>
            <Link prefetch={false} className={styles.cta} href="/partner" onMouseEnter={beat} onFocus={beat}>
              Partner with us
            </Link>
            <Link prefetch={false} className={styles.join} href="/join">
              Join us
            </Link>
          </div>
          <Link prefetch={false} className={styles.past} href="/projects">
            See our past work
            <svg aria-hidden="true" width="18" height="14" viewBox="0 0 18 14">
              <path d="M0 7h16M10 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Link>
        </div>
      </div>
      {tuning && TuneMode && <TuneMode heart={heart} live={LIVE} />}
    </>
  );
}
