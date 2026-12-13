import { once } from "node:events";
import mongoose from "mongoose";
import sharp from "sharp";
import { ApiError } from "@/lib/api";
import type { MediaItem } from "@/lib/uploads";

const MAX_SIDE = 2000;

/** Images live in the site's own database, in the GridFS collections media.files and media.chunks. */
function bucket() {
  const { db } = mongoose.connection;
  if (!db) throw new Error("dbConnect() must run before images are read or saved.");
  return new mongoose.mongo.GridFSBucket(db, { bucketName: "media" });
}

const toId = (id: string) => new mongoose.mongo.ObjectId(id);
const toUrl = (id: unknown) => `/api/media/${id}`;

/**
 * Shrinks the image and stores it as WebP, so it takes little database space. Re-encoding also
 * strips location data, and anything harmful hidden in the file.
 */
export async function saveImage(original: Buffer): Promise<string> {
  let image: Buffer;
  try {
    image = await sharp(original, { animated: true })
      .autoOrient()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new ApiError(400, "That file can't be read as an image. Use a JPG, PNG, WebP, GIF or SVG.");
  }

  const upload = bucket().openUploadStream("image.webp");
  upload.end(image);
  await once(upload, "finish");
  return toUrl(upload.id);
}

export async function listImages(): Promise<MediaItem[]> {
  const files = await bucket().find().sort({ uploadDate: -1 }).toArray();
  return files.map(({ _id, length, uploadDate }) => ({
    id: String(_id),
    url: toUrl(_id),
    size: length,
    createdAt: uploadDate.toISOString(),
  }));
}

export async function readImage(id: string): Promise<Buffer> {
  await requireImage(id);
  const chunks: Buffer[] = [];
  for await (const chunk of bucket().openDownloadStream(toId(id))) chunks.push(chunk);
  return Buffer.concat(chunks);
}

export async function deleteImage(id: string) {
  await requireImage(id);
  await bucket().delete(toId(id));
}

async function requireImage(id: string) {
  const [file] = await bucket().find({ _id: toId(id) }).limit(1).toArray();
  if (!file) throw new ApiError(404, "Image not found.");
}
