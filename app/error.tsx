"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page py-28 text-center sm:py-40">
      <h1 className="text-title-1">This page didn&rsquo;t load.</h1>
      <p className="mx-auto mt-4 max-w-md text-lead text-label-2">Something went wrong on our side. Loading it again usually helps.</p>
      <button type="button" onClick={reset} className="btn btn-filled mt-7">
        Try again
      </button>
    </div>
  );
}
