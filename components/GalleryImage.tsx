"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

type Gallery = Record<string, string>;
let nextFallback = 0;

// If a bundle is unavailable, do not repeat the original burst of individual requests.
function fallbackDelay() {
  const now = Date.now();
  nextFallback = Math.max(now, nextFallback) + 120;
  return nextFallback - now;
}
const galleries = new Map<string, Promise<Gallery>>();
const blank = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

async function loadGallery(group: string): Promise<Gallery> {
  for (const delay of [0, 500, 1500, 3000]) {
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    try {
      const response = await fetch(`/galleries/${group}.json`);
      if (response.ok) return await response.json();
      if (response.status === 404) break;
    } catch {
      // Retry transient network failures once per gallery, not once per image.
    }
  }
  throw new Error("Gallery unavailable");
}

export default function GalleryImage({ src, alt, ...props }: ImageProps & { src: string }) {
  const [images, setImages] = useState<Gallery>();
  const group = src.split("/")[1];
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    let active = true;
    let pending = galleries.get(group);
    if (!pending) {
      pending = loadGallery(group);
      galleries.set(group, pending);
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    pending.then(
      data => { if (active) setImages(data); },
      () => {
        if (active) timer = setTimeout(() => setImages({}), fallbackDelay());
      },
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [group]);

  const url = process.env.NODE_ENV !== "production" ? src : images ? images[src] ?? src : blank;
  return <Image {...props} data-gallery={group} src={url} alt={alt} />;
}
