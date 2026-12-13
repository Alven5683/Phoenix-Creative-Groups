"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import SectionTitle from "@/components/SectionTitle";
import { usd } from "@/lib/estimate";
import { plans } from "@/lib/plans";

export default function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="page section pb-0!">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionTitle id="pricing-title" title="Simple, transparent pricing.">
          Choose the perfect plan for your needs. All plans include our core AI features.
        </SectionTitle>
        <div className="segmented" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
            Monthly
          </button>
          <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
            Yearly
          </button>
        </div>
      </div>

      <ul className="mt-7 grid gap-4 lg:grid-cols-3">
        {plans.map(({ name, monthly, yearly: perMonthYearly, popular, features }) => (
          <li key={name} className={`glass flex flex-col p-6 sm:p-8 ${popular ? "border-tint!" : ""}`}>
            <div className="flex min-h-7 items-center justify-between gap-3">
              <h3 className="text-title-3">{name}</h3>
              {popular && <span className="chip text-label!">Most popular</span>}
            </div>
            <p className="mt-4">
              <span className="price text-4xl">{usd(yearly ? perMonthYearly : monthly)}</span>
              <span className="font-mono text-xs text-label-2"> / month</span>
            </p>
            <p className="mt-2 text-callout text-label-2">
              {yearly
                ? `${usd(perMonthYearly * 12)} billed yearly. You save ${usd((monthly - perMonthYearly) * 12)}.`
                : `Or ${usd(perMonthYearly)} a month, billed yearly.`}
            </p>
            <ul className="mb-8 mt-6 space-y-3 border-t border-separator pt-6 text-callout">
              {features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <Check size={18} aria-hidden="true" className="mt-px shrink-0 text-label-2" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href={`/contact?plan=${encodeURIComponent(name)}`}
              className={`btn mt-auto ${popular ? "btn-filled" : "btn-gray"}`}
            >
              Choose {name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
