"use client";

import toast from "react-hot-toast";
import Photo from "@/components/Photo";
import UploadButton from "@/components/admin/UploadButton";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { dateTime } from "@/lib/format";
import { messageFrom, sendJson } from "@/lib/submit";
import type { MediaItem } from "@/lib/uploads";

const fileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function MediaPage() {
  const images = useResource<MediaItem[]>("/api/admin/media");

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Your browser blocked copying. Open the image and copy its address instead.");
    }
  }

  async function remove(image: MediaItem) {
    if (!window.confirm("Delete this image? Any post or project that uses it will show an empty space.")) return;
    try {
      await sendJson(`/api/admin/media/${image.id}`, "DELETE");
      images.update((list) => list.filter((other) => other.id !== image.id));
      toast.success("Image deleted");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  const uploadButton = (
    <UploadButton
      className="btn btn-filled"
      onUploaded={() => {
        images.reload();
        toast.success("Image uploaded");
      }}
    />
  );

  return (
    <>
      <AdminHeader title="Media" text="Upload an image, then copy its link into a post or project. Images can be up to 4 MB.">
        {Boolean(images.data?.length) && uploadButton}
      </AdminHeader>
      <LoadedList
        resource={images}
        empty={{ title: "No images yet", text: "Images you upload anywhere in the admin are kept here.", action: uploadButton }}
      >
        {(items) => (
          <>
            <p className="mb-4 text-callout text-label-2">
              {items.length === 1 ? "1 image" : `${items.length} images`}, using{" "}
              {fileSize(items.reduce((total, { size }) => total + size, 0))} of your database
            </p>
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {items.map((image) => (
                <li key={image.id} className="glass overflow-hidden">
                  <a href={image.url} target="_blank" rel="noopener noreferrer" aria-label={`Open image from ${dateTime(image.createdAt)}`}>
                    <Photo src={image.url} alt="" className="aspect-[4/3] w-full" />
                  </a>
                  <div className="p-3">
                    <p className="px-1 text-footnote text-label-2">
                      {dateTime(image.createdAt)}, {fileSize(image.size)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-gray btn-small flex-1" onClick={() => copy(image.url)}>
                        Copy link
                      </button>
                      <button type="button" className="btn btn-danger btn-small" onClick={() => remove(image)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </LoadedList>
    </>
  );
}
