"use client";

import { useCallback, useEffect, useState } from "react";
import { messageFrom, sendJson } from "@/lib/submit";

export type Resource<T> = {
  data?: T;
  error?: string;
  reload: () => void;
  update: (change: (current: T) => T) => void;
};

/** Loads JSON from an admin endpoint. Pass null to skip loading. */
export function useResource<T>(url: string | null): Resource<T> {
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    let current = true;
    sendJson<T>(url, "GET").then(
      (data) => current && setState({ data }),
      (error) => current && setState({ error: messageFrom(error) }),
    );
    return () => {
      current = false;
    };
  }, [url, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const update = useCallback(
    (change: (current: T) => T) =>
      setState((previous) => (previous.data === undefined ? previous : { data: change(previous.data) })),
    [],
  );

  return { ...state, reload, update };
}
