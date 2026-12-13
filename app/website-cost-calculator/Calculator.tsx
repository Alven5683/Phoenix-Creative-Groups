"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, CircleCheck } from "lucide-react";
import FormError from "@/components/FormError";
import { designs, estimate, features, pageRanges, usd, websiteTypes, type Selection } from "@/lib/estimate";
import { messageFrom, sendJson } from "@/lib/submit";

function Option({
  type,
  name,
  checked,
  onChange,
  label,
  detail,
  price,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  detail?: string;
  price: string;
}) {
  return (
    <label
      className={`glass flex min-h-18 cursor-pointer items-center gap-4 px-5 py-3.5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-tint/65 ${
        checked ? "border-tint! shadow-[inset_0_0_0_1px_var(--tint)]!" : "hover:bg-fill!"
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center ${type === "radio" ? "rounded-full" : "rounded-lg"} ${
          checked ? "bg-tint text-on-tint" : "shadow-[inset_0_0_0_1.5px_var(--control)]"
        }`}
      >
        {checked && <Check size={15} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {detail && <span className="block text-callout text-label-2">{detail}</span>}
      </span>
      <span className="price shrink-0 text-callout">{price}</span>
    </label>
  );
}

function Group({ title, stacked = false, children }: { title: string; stacked?: boolean; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="font-display text-title-2">{title}</legend>
      <div className={`mt-4 grid gap-3 ${stacked ? "" : "sm:grid-cols-2"}`}>{children}</div>
    </fieldset>
  );
}

export default function Calculator() {
  const [selection, setSelection] = useState<Selection>({ type: "business", pages: "1-5", design: "template", features: [] });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const { lines, total, weeks, summary } = estimate(selection);

  // Any change makes a sent proposal out of date, so the button becomes available again.
  function change(next: Partial<Selection>) {
    setSelection((current) => ({ ...current, ...next }));
    setStatus("idle");
  }

  function toggleFeature(key: string) {
    const { features: chosen } = selection;
    change({ features: chosen.includes(key) ? chosen.filter((item) => item !== key) : [...chosen, key] });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contact = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    setError(null);
    try {
      await sendJson("/api/public/requests", "POST", { ...contact, ...summary, total });
      setStatus("sent");
      sheet.current?.close();
    } catch (err) {
      setError(messageFrom(err));
      setStatus("idle");
    }
  }

  return (
    <div className="page grid items-start gap-10 pb-10 pt-4 lg:grid-cols-[1.7fr_1fr] lg:gap-8">
      <div className="space-y-10">
        <Group title="What kind of website?" stacked>
          {websiteTypes.map(({ key, label, detail, price }) => (
            <Option
              key={key}
              type="radio"
              name="type"
              checked={selection.type === key}
              onChange={() =>
                change({
                  type: key,
                  // A store starts with checkout included. Other types can't have it.
                  features: [
                    ...selection.features.filter((item) => item !== "ecommerce"),
                    ...(key === "ecommerce" ? ["ecommerce"] : []),
                  ],
                })
              }
              label={label}
              detail={detail}
              price={usd(price)}
            />
          ))}
        </Group>

        <Group title="How many pages?">
          {pageRanges.map(({ key, label, price }) => (
            <Option
              key={key}
              type="radio"
              name="pages"
              checked={selection.pages === key}
              onChange={() => change({ pages: key })}
              label={label}
              price={price ? `+${usd(price)}` : "Included"}
            />
          ))}
        </Group>

        <Group title="Which design?">
          {designs.map(({ key, label, detail, price }) => (
            <Option
              key={key}
              type="radio"
              name="design"
              checked={selection.design === key}
              onChange={() => change({ design: key })}
              label={label}
              detail={detail}
              price={price ? `+${usd(price)}` : "Included"}
            />
          ))}
        </Group>

        <Group title="Anything extra?">
          {features
            .filter((feature) => !feature.only || feature.only === selection.type)
            .map(({ key, label, price, perPage }) => (
              <Option
                key={key}
                type="checkbox"
                name="features"
                checked={selection.features.includes(key)}
                onChange={() => toggleFeature(key)}
                label={label}
                price={`+${usd(price)}${perPage ? " a page" : ""}`}
              />
            ))}
        </Group>

        <p className="max-w-[60ch] text-callout text-label-2">
          These prices are for standard websites. A web app, or anything built from scratch, starts at $3,000 with{" "}
          <Link href="/services/custom-web-development" className="link">
            custom web development
          </Link>
          .
        </p>

        {/* On small screens the estimate is far below the options, so the price follows along until it comes into view. */}
        <div className="bar bar-floating sticky bottom-4 z-10 flex items-center justify-between gap-3 whitespace-nowrap rounded-full py-2 pl-6 pr-2 lg:hidden">
          <p>
            <span className="price text-lg">{usd(total)}</span>
            <span className="ml-2 font-mono text-xs text-label-2">{weeks} weeks</span>
          </p>
          <a href="#estimate" className="btn btn-filled text-callout!">
            See estimate
          </a>
        </div>
      </div>

      <aside id="estimate" aria-label="Your estimate" className="scroll-mt-2 glass p-7 sm:p-8 lg:sticky! lg:top-24">
        <h2 className="text-title-3">Your estimate</h2>
        <p aria-live="polite" className="mt-3">
          <span className="price text-[2.5rem] leading-tight">{usd(total)}</span>
          <span className="meta mt-1 block">About {weeks} weeks</span>
        </p>
        <dl className="mt-6 divide-y divide-separator border-y border-separator text-callout">
          {lines.map(({ label, price }) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt>{label}</dt>
              <dd className="font-mono text-label-2">{price ? usd(price) : "Included"}</dd>
            </div>
          ))}
        </dl>
        {status === "sent" ? (
          <p role="status" className="mt-6 flex gap-2.5">
            <CircleCheck size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-good" />
            Request sent. We&rsquo;ll email you a written proposal.
          </p>
        ) : (
          <button type="button" className="btn btn-filled mt-6 w-full" onClick={() => sheet.current?.showModal()}>
            Get a proposal
          </button>
        )}
        <p className="mt-4 text-footnote text-label-2">
          Every website works on phones, tablets, and computers, and includes deployment support. The final price depends on the details, which we confirm before any work starts.
        </p>
      </aside>

      <dialog
        ref={sheet}
        aria-labelledby="sheet-title"
        className="sheet"
        onClick={(event) => event.target === event.currentTarget && sheet.current?.close()}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <h2 id="sheet-title" className="text-title-2">
              Where should we send it?
            </h2>
            <p className="mt-1.5 text-label-2">
              We&rsquo;ll review your {usd(total)} estimate and reply with a written proposal.
            </p>
          </div>
          <div>
            <label htmlFor="calc-name" className="field-label">
              Name
            </label>
            <input id="calc-name" name="name" autoComplete="name" maxLength={120} required className="field" />
          </div>
          <div>
            <label htmlFor="calc-email" className="field-label">
              Email
            </label>
            <input id="calc-email" name="email" type="email" autoComplete="email" maxLength={254} required className="field" />
          </div>
          <div>
            <label htmlFor="calc-phone" className="field-label">
              Phone or WhatsApp <span className="font-normal text-label-2">(optional)</span>
            </label>
            <input id="calc-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} className="field" />
          </div>
          <div>
            <label htmlFor="calc-message" className="field-label">
              Anything else? <span className="font-normal text-label-2">(optional)</span>
            </label>
            <textarea id="calc-message" name="message" rows={3} maxLength={5000} className="field min-h-24!" />
          </div>
          <FormError message={error} offerEmail />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={status === "sending"} className="btn btn-filled">
              {status === "sending" ? "Sending…" : "Get a proposal"}
            </button>
            <button type="button" className="btn btn-gray" onClick={() => sheet.current?.close()}>
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
