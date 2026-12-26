"use client";

import GalleryImage from "@/components/GalleryImage";
import { useEffect, useRef, useState } from "react";
import { TEAM, type Member } from "@/config/team";
import { wrapTab } from "@/lib/wrapTab";
import styles from "./TeamGrid.module.css";

function Photo({ member, sizes }: { member: Member; sizes: string }) {
  const initials = member.name
    .split(" ")
    .map((word) => word[0])
    .join("");
  return (
    <span className={styles.photo}>
      {/* Shows until the photo loads, or if it is missing. */}
      <span aria-hidden="true">{initials}</span>
      <GalleryImage
        className={member.tightPhoto ? styles.tight : undefined}
        src={`/team/${member.id}.webp`}
        alt=""
        fill
        sizes={sizes}
      />
    </span>
  );
}

function MemberPanel({ member, onClose }: { member: Member; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Closing the dialog itself, rather than unmounting it, returns focus to the card.
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.panel}
      aria-label={member.name}
      onClose={onClose}
      onKeyDown={wrapTab}
      // The content fills the dialog, so a click on the dialog itself is on the backdrop.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className={styles.content}>
        <button type="button" className={styles.close} aria-label="Close" onClick={close}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
            <path d="M2 2 16 16M16 2 2 16" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        <Photo member={member} sizes="(max-width: 760px) 100vw, 540px" />
        <div className={styles.details}>
          <div>
            <h2 className={styles.fullName}>{member.name}</h2>
            <span className={styles.role}>{member.role}</span>
            <span className={styles.role}>{member.line}</span>
          </div>
          <p className={styles.bio}>{member.bio}</p>
          <div className={styles.links}>
            <a href={member.chat} target="_blank" rel="noopener">
              Coffee chat with {member.name.split(" ")[0]}
            </a>
            <a href={member.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function TeamGrid() {
  const [open, setOpen] = useState<Member | null>(null);

  return (
    <main className={styles.team}>
      <h1 className={styles.title}>Meet the team</h1>
      <p className={styles.intro}>
        If you have any questions about DataGood or any of the specific roles, please don’t hesitate to contact any of
        the members below. Please only coffee chat up to 3 people!
      </p>
      {TEAM.map((group) => (
        <section key={group.name} className={styles.group}>
          <h2 className={styles.groupName}>{group.name}</h2>
          <div className={styles.grid}>
            {group.members.map((member) => (
              <button
                key={member.id}
                type="button"
                className={styles.card}
                aria-haspopup="dialog"
                aria-expanded={open === member}
                onClick={() => setOpen(member)}
              >
                <Photo member={member} sizes="(max-width: 639px) 46vw, (max-width: 900px) 300px, 15vw" />
                <span>
                  <span className={styles.name}>{member.name}</span>
                  <span className={styles.role}>{member.role}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {open && <MemberPanel member={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
