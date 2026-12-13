import Link from "next/link";
import { Clock, CodeXml, Fingerprint, LifeBuoy, MousePointerClick, PenTool, TrendingUp, type LucideIcon } from "lucide-react";
import type { StaticService } from "@/lib/staticServices";

const icons: Record<string, LucideIcon> = {
  "brand-strategy-identity": Fingerprint,
  "ux-ui-web-design": PenTool,
  "custom-web-development": CodeXml,
  "seo-growth-systems": TrendingUp,
  "conversion-optimization": MousePointerClick,
  "ongoing-support-retainers": LifeBuoy,
};

export function ServiceIcon({ slug }: { slug: string }) {
  const Icon = icons[slug] ?? PenTool;
  return (
    <span aria-hidden="true" className="icon-chip">
      <Icon size={20} strokeWidth={1.75} />
    </span>
  );
}

/** One service with its starting price. The link covers the whole card, so it's one large target. */
export default function ServiceCard({ service, as: Heading = "h3" }: { service: StaticService; as?: "h2" | "h3" }) {
  const { slug, title, shortDescription, investment, process, timeline } = service;
  const [price, unit] = investment.replace(/^From /, "").split("/");

  return (
    <article className="glass glass-link flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <ServiceIcon slug={slug} />
        <p className="text-right">
          <span className="meta block">From</span>
          <span className="price text-xl">{price}</span>
          {unit && <span className="font-mono text-xs text-label-2"> / {unit}</span>}
        </p>
      </div>
      <Heading className="mt-4 text-title-3">
        <Link href={`/services/${slug}`} className="after:absolute after:inset-0 after:rounded-tile">
          {title}
        </Link>
      </Heading>
      <p className="mt-1.5 text-callout text-label-2">{shortDescription}</p>
      <ul aria-label="Steps" className="mb-5 mt-4 flex flex-wrap gap-1.5">
        {process.map((step) => (
          <li key={step} className="chip">
            {step}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-separator pt-4">
        <p className="flex items-center gap-1.5 font-mono text-xs text-label-2">
          <Clock size={14} aria-hidden="true" />
          {timeline}
        </p>
        <span aria-hidden="true" className="pill">
          View
        </span>
      </div>
    </article>
  );
}
