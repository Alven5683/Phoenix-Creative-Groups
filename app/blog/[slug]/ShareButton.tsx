"use client";

import { Share } from "lucide-react";
import toast from "react-hot-toast";

/** Opens the system share sheet where there is one, and copies the link everywhere else. */
export default function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // The person closed the share sheet. Nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Copy the link from the address bar");
    }
  }

  return (
    <button type="button" onClick={share} className="btn btn-gray btn-small">
      <Share size={16} aria-hidden="true" />
      Share
    </button>
  );
}
