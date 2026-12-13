import type { BlogPostSummary } from "@/lib/types";

/** Posts store a hand-written date; fall back to when the post was created. */
export function postDate(post: Pick<BlogPostSummary, "date" | "createdAt">) {
  if (post.date) return post.date;
  if (!post.createdAt) return "";
  return new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function dateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

/** Turns a date like 2026-02-01 into February 2026. Dates written by hand are left as they are. */
export function monthAndYear(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "long", timeZone: "UTC" });
}

/**
 * The picture shown when a page is shared. Social networks can't show SVG files, so those pages, and pages without a
 * picture, use the site's own image. It has to be named here: a page that sets openGraph replaces the inherited one.
 */
export const shareImage = (src?: string) => ({
  images: [
    src && !/\.svg$/i.test(src)
      ? src
      : { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Phoenix Creative Group" },
  ],
});
