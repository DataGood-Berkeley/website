"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { createHeart, type HeartEngine, type HeartOptions } from "@/lib/heart/engine";
import type { HeartConfig } from "@/lib/heart/params";

export type HeartHandle = {
  /** One heartbeat with its outward wave. */
  beat: () => void;
  /** The running engine, for tune mode. Null before mount. */
  engine: () => HeartEngine | null;
};

export default function Heart({
  ref,
  config,
  className,
  options,
}: {
  ref?: Ref<HeartHandle>;
  config: HeartConfig;
  className?: string;
  options?: HeartOptions;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<HeartEngine | null>(null);
  const configRef = useRef(config);

  useEffect(() => {
    const engine = createHeart(canvasRef.current!, configRef.current, options);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // The engine is created once; config changes are pushed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    configRef.current = config;
    engineRef.current?.setConfig(config);
  }, [config]);

  useImperativeHandle(ref, () => ({
    beat: () => engineRef.current?.pulse(),
    engine: () => engineRef.current,
  }));

  return (
    <canvas
      ref={canvasRef}
      className={className}
      tabIndex={0}
      role="img"
      aria-label="A beating heart, half ones and zeros, half line plots. Drag or use the arrow keys to turn it."
    />
  );
}
