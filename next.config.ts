import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return { cacheComponents: true, partialPrefetching: true };
  }
  return {
    output: "export",
    // Leave room for scripts and gallery requests under OCF’s shared burst limit.
    experimental: { inlineCss: true },
    // Page modules are TSX. The local heart editor's GET/PUT route is a .ts file.
    pageExtensions: ["tsx"],
    cacheComponents: false,
    partialPrefetching: false,
    images: { unoptimized: true },
  };
}
