"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import FormError from "@/components/FormError";
import { messageFrom, sendJson } from "@/lib/submit";

export default function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    setError(null);
    try {
      await sendJson("/api/contact", "POST", fields);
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
        <h2 className="mt-4 text-title-2">Message sent</h2>
        <p className="mt-2 text-label-2">Thanks for getting in touch. Most messages get a reply within one business day.</p>
        <button type="button" className="btn btn-gray mt-6" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass space-y-5 p-6 sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input id="name" name="name" autoComplete="name" maxLength={120} required className="field" />
        </div>
        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="field-label">
          Subject <span className="font-normal text-label-2">(optional)</span>
        </label>
        <input id="subject" name="subject" maxLength={200} defaultValue={defaultSubject} className="field" />
      </div>
      <div>
        <label htmlFor="message" className="field-label">
          What are you building?
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={5000}
          required
          placeholder="Your goals, your timeline, and anything we should know"
          className="field"
        />
      </div>
      <FormError message={error} offerEmail />
      <button type="submit" disabled={status === "sending"} className="btn btn-filled w-full sm:w-auto">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
