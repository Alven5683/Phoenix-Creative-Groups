"use client";

import { useRef } from "react";
import { useUpload } from "@/components/admin/useUpload";

type UploadButtonProps = { onUploaded: (url: string) => void; label?: string; className?: string };

export default function UploadButton({ onUploaded, label = "Upload image", className = "btn btn-gray btn-small" }: UploadButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  const { uploading, upload } = useUpload(onUploaded);

  return (
    <>
      <button type="button" disabled={uploading} className={className} onClick={() => input.current?.click()}>
        {uploading ? "Uploading…" : label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml"
        hidden
        onChange={(event) => {
          upload(event.target.files?.[0]);
          event.target.value = ""; // lets the same file be chosen again after a failure
        }}
      />
    </>
  );
}
