"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Asks the server for the current page again, without a full reload. */
export default function RetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button type="button" disabled={pending} className="btn btn-gray" onClick={() => startTransition(() => router.refresh())}>
      {pending ? "Trying…" : "Try again"}
    </button>
  );
}
