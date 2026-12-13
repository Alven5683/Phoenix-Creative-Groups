"use client";

import { useState } from "react";

type AvatarProps = { src?: string; name: string; className?: string };

/** Falls back to initials when there's no photo or its link is broken. */
export default function Avatar({ src, name, className = "size-11" }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  // A server-rendered image can fail before React is listening for errors, so check on mount too.
  const checkOnMount = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
  };

  if (!src || src === failedSrc) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-full bg-fill-strong text-footnote font-semibold ${className}`}
      >
        {initials}
      </span>
    );
  }
  // Photo links come from users and can point to any host, which next/image doesn't allow.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={checkOnMount} src={src} alt="" onError={() => setFailedSrc(src)} className={`shrink-0 rounded-full object-cover ${className}`} />;
}
