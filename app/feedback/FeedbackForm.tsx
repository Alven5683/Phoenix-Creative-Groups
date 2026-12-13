"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, Star } from "lucide-react";
import FormError from "@/components/FormError";
import { messageFrom, sendJson } from "@/lib/submit";

export default function FeedbackForm() {
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    setError(null);
    try {
      await sendJson("/api/testimonials", "POST", { ...fields, rating });
      setStatus("sent");
    } catch (err) {
      setError(messageFrom(err));
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="glass p-7 sm:p-9">
        <CircleCheck size={32} aria-hidden="true" className="text-good" />
        <h2 className="mt-4 text-title-2">Feedback sent</h2>
        <p className="mt-2 text-label-2">Thank you. We&rsquo;ll review it before it appears on the site.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass space-y-5 p-6 sm:p-9">
      <fieldset>
        <legend className="field-label">Your rating</legend>
        <div className="-ml-1.5 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="relative flex size-11 cursor-pointer items-center justify-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-tint">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="sr-only">{value === 1 ? "1 star" : `${value} stars`}</span>
              <Star size={28} aria-hidden="true" strokeWidth={1.5} fill={value <= rating ? "currentColor" : "none"} />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input id="name" name="name" autoComplete="name" maxLength={120} required className="field" />
        </div>
        <div>
          <label htmlFor="role" className="field-label">
            Role and company
          </label>
          <input id="role" name="role" maxLength={160} required className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="quote" className="field-label">
          Your feedback
        </label>
        <textarea
          id="quote"
          name="quote"
          rows={6}
          maxLength={2000}
          required
          placeholder="What was the challenge, what did we deliver, and what changed?"
          className="field"
        />
      </div>
      <div>
        <label htmlFor="image" className="field-label">
          Link to your photo <span className="font-normal text-label-2">(optional)</span>
        </label>
        <input id="image" name="image" type="url" pattern="https://.*" title="A link that starts with https://" maxLength={2000} placeholder="https://" className="field" />
      </div>
      <FormError message={error} offerEmail />
      <button type="submit" disabled={status === "sending"} className="btn btn-filled w-full sm:w-auto">
        {status === "sending" ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}
