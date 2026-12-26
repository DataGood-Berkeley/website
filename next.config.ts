import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return { cacheComponents: true, partialPrefetching: true };
  }
  return {
    output: "export",
    // Page modules are TSX. The local heart editor's GET/PUT route is a .ts file.
    pageExtensions: ["tsx"],
    cacheComponents: false,
    partialPrefetching: false,
    images: { unoptimized: true },
  };
}
