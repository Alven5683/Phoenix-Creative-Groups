import Link from "next/link";
import { Fingerprint, MousePointerClick, TrendingUp } from "lucide-react";
import SectionTitle from "@/components/SectionTitle";

const highlights = [
  {
    icon: Fingerprint,
    title: "Brand strategy",
    text: "Positioning, messaging, and identity systems that feel premium.",
  },
  {
    icon: MousePointerClick,
    title: "Interactive design",
    text: "Modern UI with glass layers, motion cues, and clean hierarchy.",
  },
  {
    icon: TrendingUp,
    title: "Growth engineering",
    text: "Fast implementation, scalable architecture, measurable outcomes.",
  },
];

export default function Highlights() {
  return (
    <section aria-labelledby="highlights-title" className="page section pb-0!">
      <SectionTitle id="highlights-title" title="Professional, modern, and built to convert.">
        Real visual depth with clean structure, strong messaging, and better user flow.
      </SectionTitle>
      <ul className="swipe-row mt-7 gap-4 sm:grid sm:grid-cols-3">
        {highlights.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <article className="glass glass-link flex h-full flex-col p-6 sm:p-7">
              <span aria-hidden="true" className="icon-chip">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <h3 className="mt-5 text-title-3">{title}</h3>
              <p className="mb-6 mt-1.5 text-label-2">{text}</p>
              <Link
                href="/contact"
                aria-label={`Discuss a project: ${title}`}
                className="pill mt-auto self-start after:absolute after:inset-0 after:rounded-tile"
              >
                Discuss a project
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
