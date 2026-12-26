import type { HeartConfig } from "./params";

export type HeartOptions = {
  /** Enable wheel and pinch zoom (tune mode). Off on the site so page scroll isn't hijacked. */
  zoomGestures?: boolean;
  /** Called when a gesture changes a parameter (zoom). */
  onParamChange?: (key: string, value: number) => void;
  /** Called when auto-rotate stops because the user grabbed the heart. */
  onAutoRotateChange?: (on: boolean) => void;
};

export type HeartEngine = {
  setConfig(config: Partial<HeartConfig>): void;
  setOptions(options: HeartOptions): void;
  pulse(): void;
  shuffle(): void;
  pause(paused: boolean): void;
  isPaused(): boolean;
  front(): void;
  resetView(): void;
  destroy(): void;
};

export function createHeart(canvas: HTMLCanvasElement, config: HeartConfig, opts?: HeartOptions): HeartEngine;
