"use client";

import { useEffect, useRef } from "react";
import heartConfig from "@/config/heart.json";
import { createAsciiObject, type AsciiPose } from "@/lib/ascii/object";
import { sanitizeConfig } from "@/lib/heart/params";

export type ObjectName = "planet-a" | "planet-b" | "planet-ringed" | "station" | "freighter";

const LOOK = sanitizeConfig(heartConfig).params;

const POSES: Record<ObjectName, AsciiPose> = {
  "planet-a": { yaw: 0.4, pitch: 0.25, roll: -0.3 },
  "planet-ringed": { yaw: 0.6, pitch: 0.3, roll: 0.5 },
  station: { yaw: 0.5, pitch: 0.38, roll: -0.15, cell: 3, pattern: 0.45, punch: 1.8 },
  freighter: { yaw: 0.6, pitch: 0.42, roll: -0.2, cell: 3, pattern: 0.45, punch: 1.8 },
  "planet-b": { yaw: 0, pitch: 0.2, roll: 0.35 },
};

/** Decorative: the page reads fully without it, so a failed load just leaves a gap. */
export default function AsciiObject({ name, className }: { name: ObjectName; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const abort = new AbortController();
    let object: ReturnType<typeof createAsciiObject> | null = null;
    fetch(`/models/${name}.bin`, { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((data) => {
        if (abort.signal.aborted || !canvasRef.current) return;
        object = createAsciiObject(canvasRef.current, new Int8Array(data), { look: LOOK, ...POSES[name] });
      })
      .catch((error) => {
        if (!abort.signal.aborted) console.warn(`Could not load the ${name} model`, error);
      });
    return () => {
      abort.abort();
      object?.destroy();
    };
  }, [name]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
