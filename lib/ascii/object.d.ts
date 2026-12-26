import type { HeartConfig } from "../heart/params";

export type AsciiPose = {
  /** Target cell width in CSS pixels. */
  cell?: number;
  /** Spin in degrees per second. */
  speed?: number;
  /** Starting turn, tip toward the viewer, and sideways lean, in radians. */
  yaw?: number;
  pitch?: number;
  roll?: number;
  /** How strongly the model's own light and dark areas show. */
  pattern?: number;
  /** Shading contrast. Above 1 separates the faces of hard-edged models. */
  punch?: number;
};

export type AsciiOptions = AsciiPose & {
  /** The heart's settings; light, contrast, fill and size are used. */
  look: HeartConfig["params"];
};

export function createAsciiObject(
  canvas: HTMLCanvasElement,
  points: Int8Array,
  options: AsciiOptions,
): { destroy(): void };
