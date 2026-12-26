"use client";

import GalleryImage from "@/components/GalleryImage";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AREAS, PROJECTS, type Project } from "@/config/projects";
import { wrapTab } from "@/lib/wrapTab";
import styles from "./ProjectWall.module.css";

const CLIENTS = PROJECTS.filter((project) => project.kind === "client");
const RESEARCH = PROJECTS.filter((project) => project.kind === "research");
const FILTERS = ["All", ...AREAS] as const;

function ProjectSheet({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      aria-label={project.name}
      onClose={onClose}
      onKeyDown={wrapTab}
    >
      <div className={styles.content}>
        {/* Closing the dialog itself, rather than unmounting it, returns focus to the project. */}
        <button type="button" className={styles.back} onClick={() => dialogRef.current?.close()}>
          Back to projects
        </button>
        <h2 className={styles.sheetName}>{project.name}</h2>
        <div className={styles.details}>
          <p className={styles.lead}>{project.summary}</p>
          <div>
            <p className={styles.description}>{project.description}</p>
            <dl className={styles.facts}>
              <div>
                <dt>When</dt>
                <dd>{project.term}</dd>
              </div>
              <div>
                <dt>Field</dt>
                <dd>{project.area}</dd>
              </div>
              <div>
                <dt>Methods</dt>
                <dd>{project.methods}</dd>
              </div>
            </dl>
            <Link prefetch={false} className={styles.button} href="/partner">
              Partner with us
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function ProjectWall() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<Project | null>(null);

  const dim = (project: Project) => filter !== "All" && project.area !== filter && styles.dim;
  const classes = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

  return (
    <div className={styles.projects}>
      <div className={styles.head}>
        <h1 className={styles.title}>Who we’ve worked with</h1>
        <div className={styles.filters} role="group" aria-label="Filter by field">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              className={styles.filter}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.wall}>
        {CLIENTS.map((project) => (
          <button
            key={project.id}
            type="button"
            className={classes(styles.tile, project.featured && styles.featured, dim(project))}
            aria-haspopup="dialog"
            onClick={() => setOpen(project)}
          >
            {project.logoWidth ? (
              <span className={styles.logo} style={{ width: `${project.logoWidth}%` }}>
                <GalleryImage
                  src={`/projects/${project.id}.png`}
                  alt={project.name}
                  fill
                  sizes={project.featured ? "(max-width: 1000px) 35vw, 18vw" : "(max-width: 600px) 36vw, 256px"}
                />
              </span>
            ) : (
              <span className={styles.wordmark}>{project.name}</span>
            )}
            <span className={styles.hover} aria-hidden="true">
              <span>{project.summary}</span>
              <b>{project.name}</b>
            </span>
          </button>
        ))}
      </div>
      <section id="research" className={styles.research}>
        <h2 className={styles.heading}>Student research</h2>
        <div className={styles.list}>
          {RESEARCH.map((project) => (
            <button
              key={project.id}
              type="button"
              className={classes(styles.item, dim(project))}
              aria-haspopup="dialog"
              onClick={() => setOpen(project)}
            >
              <b>{project.name}</b>
              <span>{project.summary}</span>
            </button>
          ))}
        </div>
      </section>
      {open && <ProjectSheet project={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
