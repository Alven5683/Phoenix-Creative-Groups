"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { messageFrom } from "@/lib/submit";
import { uploadImage } from "@/lib/uploads";

export function useUpload(onUploaded: (url: string) => void) {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onUploaded(await uploadImage(file));
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setUploading(false);
    }
  }

  return { uploading, upload };
}
