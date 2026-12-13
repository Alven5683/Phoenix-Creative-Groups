import Link from "next/link";
import { usd, websiteTypes } from "@/lib/estimate";

const byPrice = websiteTypes.toSorted((a, b) => a.price - b.price);

export default function PriceTeaser() {
  return (
    <section aria-labelledby="price-title" className="page section pb-0!">
      <div className="grid items-center gap-10 glass p-7 sm:p-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="price-title" className="max-w-[14ch] text-title-1">
            Know the price before you call.
          </h2>
          <p className="mt-4 max-w-md text-label-2">
            Need a one-time website instead of a plan? Pick the pages, design, and extras. You see the cost and the timeline straight away.
          </p>
          <Link href="/website-cost-calculator" className="btn btn-filled mt-7">
            Estimate your cost
          </Link>
        </div>
        <dl className="group-list">
          {byPrice.map(({ key, label, detail, price }) => (
            <div key={key} className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
              <dt>
                <span className="block font-semibold">{label}</span>
                <span className="block text-callout text-label-2">{detail}</span>
              </dt>
              <dd className="shrink-0 text-right">
                <span className="meta block">From</span>
                <span className="price text-xl">{usd(price)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
