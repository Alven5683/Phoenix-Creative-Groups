"use client";

import { useState, type ReactNode } from "react";

type PhotoProps = { src?: string; alt: string; className?: string; priority?: boolean; fallback?: ReactNode };

/** An image from the CMS. Shows the fallback, or a quiet placeholder, if it's missing or fails to load. */
export default function Photo({ src, alt, className = "", priority = false, fallback }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string>();

  // A server-rendered image can fail before React is listening for errors, so check on mount too.
  const checkOnMount = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
  };

  if (!src || src === failedSrc) return fallback ?? <div aria-hidden="true" className={`bg-fill ${className}`} />;

  return (
    // CMS images can be hosted anywhere, which next/image doesn't allow.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkOnMount}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
}
