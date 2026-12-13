import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import CallToAction from "@/components/CallToAction";
import { ServiceIcon } from "@/components/ServiceCard";
import Stats from "@/components/Stats";
import Steps from "@/components/Steps";
import { getServiceBySlug, staticServices } from "@/lib/staticServices";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return staticServices.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = getServiceBySlug((await params).slug);
  return service ? { title: service.title, description: service.shortDescription } : {};
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="glass p-7 sm:p-9">
      <h2 className="text-title-2">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-label-2" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function ServicePage({ params }: PageProps) {
  const service = getServiceBySlug((await params).slug);
  if (!service) notFound();

  return (
    <>
      <div className="page pt-4 sm:pt-6">
        <Link href="/services" className="link inline-flex min-h-11 items-center gap-1 text-callout">
          <ChevronLeft size={16} aria-hidden="true" />
          All services
        </Link>
        <div className="glass mt-2 flex flex-col justify-between gap-x-12 gap-y-9 p-7 sm:p-12 lg:flex-row lg:items-end">
          <div>
            <ServiceIcon slug={service.slug} />
            <h1 className="mt-6 max-w-[16ch] text-display">{service.title}</h1>
            <p className="mt-5 max-w-[36rem] text-lead text-label-2">{service.heroDescription}</p>
            <Link href={`/contact?service=${service.slug}`} className="btn btn-filled mt-7">
              Ask about this service
            </Link>
          </div>
          <Stats
            items={[
              { value: service.investment.replace(/^From /, "").replace("/", " / "), label: "Price from" },
              { value: service.timeline, label: "Timeline" },
            ]}
            className="shrink-0 lg:flex-col lg:items-end lg:text-right"
          />
        </div>
      </div>

      <div className="page mt-4 grid gap-4 md:grid-cols-2">
        <CheckList title="What you get" items={service.deliverables} />
        <CheckList title="What to expect" items={service.outcomes} />
      </div>

      <section aria-labelledby="steps-title" className="page section pb-0!">
        <h2 id="steps-title" className="text-title-1">
          How it works
        </h2>
        <div className="mt-7">
          <Steps steps={service.process.map((title) => ({ title }))} />
        </div>
      </section>

      <CallToAction
        title="Let’s plan your project."
        text="Tell us what you need and we’ll map out the scope, milestones, and priorities with you."
        href={`/contact?service=${service.slug}`}
      />
    </>
  );
}
