"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Logo from "@/components/Logo";
import FormError from "@/components/FormError";
import { messageFrom, sendJson } from "@/lib/submit";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const secret = new FormData(event.currentTarget).get("secret");
    setBusy(true);
    setError(null);
    try {
      await sendJson("/api/admin/login", "POST", { secret });
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(messageFrom(err));
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Logo variant="stacked" className="mx-auto h-36" />
        <h1 className="mt-7 text-center text-title-2">Sign in to the admin</h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="secret" className="field-label">
              Admin password
            </label>
            <input
              id="secret"
              name="secret"
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              aria-invalid={error ? true : undefined}
              className="field"
            />
          </div>
          <FormError message={error} />
          <button type="submit" disabled={busy} className="btn btn-filled w-full">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
