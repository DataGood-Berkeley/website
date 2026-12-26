"use client";

// Dev-only tuning panel for the hero heart (open with `/?tune` under `npm run dev`).
// Changes drive the live heart instantly. "Save to staging" writes
// config/heart.staging.json through /api/heart-config; the live site settings
// (config/heart.json) only change via `npm run heart:promote`.

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  DEFAULT_CONFIG,
  SECTIONS,
  diffConfig,
  type Edge,
  type HeartConfig,
  type ParamSpec,
  type Repeat,
} from "@/lib/heart/params";
import type { HeartHandle } from "../Heart";
import s from "./TunePanel.module.css";

const PANEL_WIDTH = 332;
const OFF_AT_ZERO = new Set(["interval", "shuffleSpeed", "flow"]);
const REPEAT_HELP: Record<Repeat, string> = {
  exit: "The line clears the last dot before restarting.",
  wrap: "The front restarts immediately while the tail finishes.",
  loop: "The line follows a closing edge back to the first dot.",
};

const engineOf = (heart: RefObject<HeartHandle | null>) => heart.current?.engine() ?? null;

type Status = { kind: "idle" | "saving" | "saved" | "error"; at?: Date; message?: string };

export default function TuneMode({ heart, live: bundledLive }: { heart: RefObject<HeartHandle | null>; live: HeartConfig }) {
  const [draft, setDraft] = useState<HeartConfig>(bundledLive);
  const [live, setLive] = useState<HeartConfig>(bundledLive);
  const [saved, setSaved] = useState<HeartConfig | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastShuffleSpeed = useRef(0);

  const engine = () => engineOf(heart);

  // Load live + staging from disk.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/heart-config")
      .then((r) => r.json())
      .then((data: { live: HeartConfig; staging: HeartConfig | null }) => {
        if (cancelled) return;
        setLive(data.live);
        setSaved(data.staging);
        setDraft(data.staging ?? data.live);
        setLoaded(true);
      })
      .catch(() => setStatus({ kind: "error", message: "Couldn't load settings" }));
    return () => {
      cancelled = true;
    };
  }, []);

  // Hook gestures back into the panel; restore the site's behaviour on exit.
  useEffect(() => {
    const e = engineOf(heart);
    e?.setOptions({
      zoomGestures: true,
      onParamChange: (key, value) => setDraft((d) => ({ ...d, params: { ...d.params, [key]: value } })),
      onAutoRotateChange: (on) => setDraft((d) => ({ ...d, autoRotate: on })),
    });
    return () => {
      e?.setOptions({ zoomGestures: false, onParamChange: undefined, onAutoRotateChange: undefined });
      e?.setConfig(bundledLive);
    };
  }, [heart, bundledLive]);

  useEffect(() => {
    engineOf(heart)?.setConfig(draft);
  }, [draft, heart]);

  // Make room for the panel so the hero reflows as it would at that width.
  useEffect(() => {
    const wide = window.innerWidth > 760;
    document.body.style.paddingRight = !hidden && wide ? `${PANEL_WIDTH}px` : "";
    return () => {
      document.body.style.paddingRight = "";
    };
  }, [hidden]);

  const baseline = saved ?? live;
  const unsaved = loaded && diffConfig(baseline, draft).length > 0;
  const fromLive = useMemo(() => diffConfig(live, draft), [live, draft]);

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const setParam = (key: string, value: number) => setDraft((d) => ({ ...d, params: { ...d.params, [key]: value } }));

  // Speed 0 is "off" to the engine; remember the old speed so turning it back on restores it.
  const toggleShuffle = () => {
    if (draft.params.shuffleSpeed) {
      lastShuffleSpeed.current = draft.params.shuffleSpeed;
      setParam("shuffleSpeed", 0);
    } else {
      setParam("shuffleSpeed", lastShuffleSpeed.current || live.params.shuffleSpeed || DEFAULT_CONFIG.params.shuffleSpeed);
    }
  };

  async function save() {
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/heart-config", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { staging: HeartConfig } = await res.json();
      setSaved(data.staging);
      setDraft(data.staging);
      setStatus({ kind: "saved", at: new Date() });
    } catch (err) {
      setStatus({ kind: "error", message: `Save failed (${(err as Error).message})` });
    }
  }

  const togglePause = () => {
    const next = !paused;
    engine()?.pause(next);
    setPaused(next);
  };

  if (hidden) {
    return (
      <button type="button" className={s.reveal} onClick={() => setHidden(false)}>
        Show tuning panel{unsaved ? " •" : ""}
      </button>
    );
  }

  const statusText =
    status.kind === "saving"
      ? "Saving…"
      : status.kind === "error"
        ? status.message
        : unsaved
          ? "Unsaved changes"
          : status.kind === "saved" && status.at
            ? `Saved to staging ${status.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
            : saved
              ? "Staging loaded"
              : "No staging yet (showing live)";

  return (
    <aside className={s.panel} aria-label="Heart tuning">
      <div className={s.head}>
        <h2 className={s.title}>Heart tuning</h2>
        <button type="button" className={s.btn} onClick={() => setHidden(true)}>
          Hide
        </button>
      </div>

      <div className={s.row}>
        <button type="button" className={s.btn} onClick={togglePause}>
          {paused ? "Play" : "Pause"}
        </button>
        <button
          type="button"
          className={s.btn}
          onClick={() => {
            engine()?.front();
            setDraft((d) => ({ ...d, autoRotate: false }));
          }}
        >
          Front
        </button>
        <button
          type="button"
          className={s.btn}
          onClick={() => {
            setDraft(DEFAULT_CONFIG);
            engine()?.resetView();
            setPaused(false);
          }}
        >
          ↺ Defaults
        </button>
        <button type="button" className={s.btn} onClick={() => setDraft(live)} disabled={!fromLive.length}>
          Revert to live
        </button>
      </div>

      <div className={s.scroll}>
        {SECTIONS.map((section, i) => (
          <section key={section.title}>
            <h3 className={s.section}>{section.title.toUpperCase()}</h3>
            <div className={s.group}>
              {section.params.map((spec) => (
                <Slider key={spec.key} spec={spec} value={draft.params[spec.key]} onChange={setParam} />
              ))}
            </div>

            {i === 0 && (
              <>
                <Segmented<Repeat>
                  label="Line repeat mode"
                  value={draft.repeat}
                  options={[
                    ["exit", "Exit"],
                    ["wrap", "Wrap"],
                    ["loop", "Loop"],
                  ]}
                  onChange={(repeat) => setDraft((d) => ({ ...d, repeat }))}
                />
                <p className={s.help} aria-live="polite">
                  {REPEAT_HELP[draft.repeat]}
                </p>
                <button
                  type="button"
                  className={`${s.btn} ${s.toggle}`}
                  aria-pressed={draft.params.shuffleSpeed > 0}
                  onClick={toggleShuffle}
                >
                  Auto-shuffle
                  <i aria-hidden="true" />
                </button>
                <div className={s.actions}>
                  <button
                    type="button"
                    className={`${s.btn} ${s.pulse}`}
                    onClick={() => {
                      engine()?.pulse();
                      setPaused(false);
                    }}
                  >
                    <svg width="17" height="14" viewBox="0 0 20 16" aria-hidden="true">
                      <path d="M0 8h5l3-6 4 12 3-6h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                    Pulse once
                  </button>
                  <button
                    type="button"
                    className={s.btn}
                    disabled={!draft.params.variation}
                    onClick={() => engine()?.shuffle()}
                  >
                    Shuffle plots
                  </button>
                </div>
              </>
            )}

            {section.title === "Infinity mirror" && (
              <Segmented<Edge>
                label="Contour style"
                value={draft.edge}
                options={[
                  ["sharp", "Angular"],
                  ["round", "Rounded"],
                ]}
                onChange={(edge) => setDraft((d) => ({ ...d, edge }))}
              />
            )}

            {section.title === "Motion" && (
              <>
                <button
                  type="button"
                  className={`${s.btn} ${s.toggle}`}
                  aria-pressed={draft.autoRotate}
                  onClick={() => setDraft((d) => ({ ...d, autoRotate: !d.autoRotate }))}
                >
                  Auto-rotate
                  <i aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${s.btn} ${s.toggle}`}
                  aria-pressed={draft.binaryFirst}
                  onClick={() => setDraft((d) => ({ ...d, binaryFirst: !d.binaryFirst }))}
                >
                  Start binary side forward
                  <i aria-hidden="true" />
                </button>
              </>
            )}
          </section>
        ))}
      </div>

      <footer className={s.foot}>
        <button type="button" className={s.save} onClick={save} disabled={!loaded || status.kind === "saving" || !unsaved}>
          Save to staging
        </button>
        <p className={s.status} aria-live="polite">
          {statusText}
        </p>
        <p className={s.meta}>
          {fromLive.length
            ? `${fromLive.length} setting${fromLive.length === 1 ? "" : "s"} differ from live.`
            : "Matches live."}{" "}
          The site uses live until you run <code>npm run heart:promote</code>.
        </p>
      </footer>
    </aside>
  );
}

function Slider({ spec, value, onChange }: { spec: ParamSpec; value: number; onChange: (k: string, v: number) => void }) {
  const fill = ((value - spec.min) * 100) / (spec.max - spec.min);
  const shown = !value && OFF_AT_ZERO.has(spec.key) ? "Off" : `${value}${spec.unit}`;
  return (
    <label className={s.label}>
      <span className={s.labelRow}>
        {spec.label}
        <output className={s.out}>{shown}</output>
      </span>
      <input
        type="range"
        className={s.range}
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        style={{ "--p": `${fill}%` } as React.CSSProperties}
        onChange={(e) => onChange(spec.key, Number(e.target.value))}
      />
    </label>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className={s.edges} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}
