import { Brain, CodeXml, Globe, Search, Server, Settings2 } from "lucide-react";
import Carousel from "@/components/Carousel";
import { FeatureList } from "@/components/Features";
import ServiceTile from "@/components/ServiceTile";
import { staticServices } from "@/lib/staticServices";

const more = [
  {
    icon: Brain,
    title: "AI content creation",
    text: "SEO-friendly articles, product descriptions, and landing pages.",
  },
  {
    icon: CodeXml,
    title: "Modern web development",
    text: "Fast websites using Next.js, Tailwind CSS, and headless CMS technologies.",
  },
  {
    icon: Search,
    title: "Advanced SEO automation",
    text: "On-page audits, backlink tracking, and keyword clustering, automated with real-time data.",
  },
  {
    icon: Server,
    title: "Scalable hosting and deployment",
    text: "Deployed on Vercel, Cloudflare, or GCP for top performance and reliability.",
  },
  {
    icon: Settings2,
    title: "Automation workflows",
    text: "Zapier, Make, or custom scripts to automate daily marketing operations.",
  },
  {
    icon: Globe,
    title: "Global reach campaigns",
    text: "Multi-language SEO, region-specific link building, and global content strategies.",
  },
];

/** These two share a column, one above the other. The rest are tall. */
const wide = ["custom-web-development", "seo-growth-systems"];

export default function Services() {
  return (
    <section aria-labelledby="services-title" className="section pb-0!">
      <div className="page mb-8 text-center sm:mb-11">
        <p className="meta flex items-center justify-center gap-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-tint" />
          Services
        </p>
        <h2 id="services-title" className="mt-2.5 text-title-1">
          Everything a brand needs to grow online.
        </h2>
        <p className="mt-3 text-lead text-label-2">Each service has a clear scope, a timeline, and a starting price.</p>
      </div>
      <Carousel label="Services" className="tile-row">
        {staticServices.map((service, i) => (
          <li key={service.slug} className={wide.includes(service.slug) ? "tile-half" : undefined}>
            <ServiceTile service={service} wide={wide.includes(service.slug)} first={i === 1} />
          </li>
        ))}
      </Carousel>
      <div className="page mt-8">
        <FeatureList items={more} />
      </div>
    </section>
  );
}
