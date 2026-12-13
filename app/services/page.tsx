import type { Metadata } from "next";
import Link from "next/link";
import CallToAction from "@/components/CallToAction";
import PageIntro from "@/components/PageIntro";
import SectionTitle from "@/components/SectionTitle";
import ServiceCard from "@/components/ServiceCard";
import Steps from "@/components/Steps";
import { usd, websiteTypes } from "@/lib/estimate";
import { staticServices } from "@/lib/staticServices";

export const metadata: Metadata = {
  title: "Services",
  description: "Brand strategy, UX and UI design, web development, SEO, conversion optimization, and ongoing support.",
};

const capabilities = [
  "Product and service websites",
  "eCommerce sites",
  "Front-end development",
  "Back-end development",
  "UX design",
  "Brand identity",
  "Brand guidelines",
  "Logo design",
  "Graphic design",
  "Corporate stationery",
];

const phases = [
  { title: "Discover", text: "We learn your goals, your audience, and what’s in the way." },
  { title: "Strategy", text: "We agree on scope, priorities, and how to measure success." },
  { title: "Execute", text: "We design and build in milestones you can review." },
  { title: "Launch", text: "We go live, watch the results, and keep improving." },
];

export default function ServicesPage() {
  return (
    <>
      <PageIntro
        title="Plan, design, build, and grow."
        lead="Pick one service or combine several. Each has a clear scope, a timeline, and a starting price."
      />

      <ul className="page grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {staticServices.map((service) => (
          <li key={service.slug}>
            <ServiceCard service={service} as="h2" />
          </li>
        ))}
      </ul>
      <p className="page mt-6 text-callout text-label-2">
        Only need a standard website?{" "}
        <Link href="/website-cost-calculator" className="link">
          Estimate the cost
        </Link>
        , from {usd(Math.min(...websiteTypes.map(({ price }) => price)))}.
      </p>

      <section aria-labelledby="phases-title" className="page section pb-0!">
        <SectionTitle id="phases-title" title="Every service follows the same four phases.">
          Structured collaboration and clear deliverables for each phase of execution.
        </SectionTitle>
        <div className="mt-7">
          <Steps steps={phases} />
        </div>
      </section>

      <section aria-labelledby="capabilities-title" className="page section pb-0!">
        <div className="glass grid gap-6 p-7 sm:p-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionTitle id="capabilities-title" title="Web design and integration.">
            Simply put, we help companies plan, design, and launch websites.
          </SectionTitle>
          <ul className="flex flex-wrap content-center gap-2">
            {capabilities.map((item) => (
              <li key={item} className="chip px-3.5! py-1.5! text-[0.8125rem]! text-label!">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CallToAction
        title="Not sure what you need?"
        text="Describe the problem and we’ll recommend where to start."
      />
    </>
  );
}
