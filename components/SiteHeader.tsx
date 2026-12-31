"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import styles from "./SiteHeader.module.css";

const NAV = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "/student-life", label: "Culture" },
  { href: "/join", label: "Join" },
];

function HeartOutline() {
  return (
    <svg aria-hidden="true" viewBox="0 0 126.25 111.91">
      <path d="M114.36,11.89C102.11-.37,81.59.11,68.75,13l-5.63,5.63L57.49,13C44.66.11,24.14-.37,11.89,11.89S.11,44.66,13,57.49l5.63,5.63,44.54,44.55,44.55-44.55,5.63-5.63C126.13,44.66,126.61,24.14,114.36,11.89Z" />
    </svg>
  );
}

const onScroll = (callback: () => void) => {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
};
const isScrolled = () => window.scrollY > 0;

const onScrollOrResize = (callback: () => void) => {
  const stopScroll = onScroll(callback);
  window.addEventListener("resize", callback);
  return () => {
    stopScroll();
    window.removeEventListener("resize", callback);
  };
};

// Matches --header. The live height won't do, since the open menu makes the header taller.
const HEADER_HEIGHT = 74;
const isPast = (id: string) => {
  const element = document.getElementById(id);
  return element !== null && element.getBoundingClientRect().bottom <= HEADER_HEIGHT;
};

/**
 * `current` is the href of the header link for the page being shown.
 * `revealAfter` is the id of an element that must scroll behind the header before the logo and partner link show.
 */
export default function SiteHeader({ current, revealAfter }: { current?: string; revealAfter?: string }) {
  // Only matters on narrow screens, where the nav is behind the menu button.
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(onScroll, isScrolled, () => false);
  const revealed = useSyncExternalStore(
    onScrollOrResize,
    () => !revealAfter || isPast(revealAfter),
    () => !revealAfter,
  );

  return (
    <header className={scrolled ? `${styles.header} ${styles.scrolled}` : styles.header}>
      <Link
        prefetch={false}
        href="/"
        className={revealed ? styles.home : `${styles.home} ${styles.away}`}
        aria-label="datagood home"
        onClick={() => setOpen(false)}
        // Link keeps the scroll position when the page top is still in view, or on the same page.
        onNavigate={() => window.scrollTo(0, 0)}
      >
        <Image
          className={styles.mark}
          src="/home/original-recolored-white-half.png"
          alt=""
          width={43}
          height={40}
          loading="eager"
        />
        datagood
      </Link>
      <nav id="site-menu" aria-label="Main" className={open ? `${styles.nav} ${styles.open}` : styles.nav}>
        {NAV.map((item) => (
          <Link
            prefetch={false}
            key={item.href}
            href={item.href}
            className={`${styles.link} ${styles.pg}`}
            aria-current={item.href === current ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}
            <HeartOutline />
          </Link>
        ))}
        {/* Narrow screens only. Wide ones have the link at the end of the header. */}
        <Link
          prefetch={false}
          href="/partner"
          className={`${styles.link} ${styles.pg} ${styles.menuOnly}`}
          aria-current={current === "/partner" ? "page" : undefined}
          onClick={() => setOpen(false)}
        >
          Partner with us
          <HeartOutline />
        </Link>
      </nav>
      <Link
        prefetch={false}
        className={revealed ? styles.partner : `${styles.partner} ${styles.away}`}
        href="/partner"
        aria-current={current === "/partner" ? "page" : undefined}
        onClick={() => setOpen(false)}
      >
        Partner with us
      </Link>
      <button
        type="button"
        className={styles.burger}
        aria-controls="site-menu"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18">
          <path d="M0 1.5h26M0 9h26M0 16.5h26" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      </button>
    </header>
  );
}
