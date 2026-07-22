"use client";

import { useState } from "react";

/**
 * Image with an automatic fallback: if the given src fails to load (e.g. a
 * dead Unsplash URL), it swaps to a deterministic placeholder so the demo
 * never shows a broken image.
 */
export function ServiceImage({
  src,
  alt,
  className,
  seed,
}: {
  src?: string;
  alt: string;
  className?: string;
  seed?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fallback = `https://picsum.photos/seed/${encodeURIComponent(
    seed || alt
  )}/1200/800`;
  const finalSrc = !src || failed ? fallback : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
