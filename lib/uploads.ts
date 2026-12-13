import { sendJson } from "@/lib/submit";

/** Vercel refuses request bodies over 4.5 MB, so stop larger images before they're sent. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const TOO_LARGE_MESSAGE = "Images must be 4 MB or smaller.";

export type MediaItem = { id: string; url: string; size: number; createdAt: string };

/** Sends an image from the browser to our server and returns the link to use for it. */
export async function uploadImage(image: Blob): Promise<string> {
  if (image.size > MAX_UPLOAD_BYTES) throw new Error(TOO_LARGE_MESSAGE);
  const form = new FormData();
  form.append("file", image);
  const { url } = await sendJson<{ url: string }>("/api/admin/media", "POST", form);
  return url;
}
