import type { Metadata } from "next";
import { Compass, Gauge, Layers, ListChecks, RefreshCw, Target, Users } from "lucide-react";
import CallToAction from "@/components/CallToAction";
import { FeatureCards, FeatureList } from "@/components/Features";
import PageIntro from "@/components/PageIntro";
import SectionTitle from "@/components/SectionTitle";

export const metadata: Metadata = {
  title: "About",
  description: "Phoenix Creative Group is a strategy-led team of designers, developers, and strategists.",
};

const facts = [
  { value: "8+", label: "Years of experience" },
  { value: "120+", label: "Projects delivered" },
  { value: "97%", label: "Client satisfaction" },
];

const foundations = [
  {
    icon: Target,
    title: "Mission",
    text: "Help businesses grow through high-impact strategy, modern design, and reliable development.",
  },
  {
    icon: Layers,
    title: "Approach",
    text: "Every project is planned as a system: clear goals, user-focused flows, and measurable delivery checkpoints.",
  },
  {
    icon: Users,
    title: "Team",
    text: "Designers, developers, and strategists working together with one shared standard: quality that performs.",
  },
];

const principles = [
  {
    icon: Compass,
    title: "Strategy before style",
    text: "We start with your goals and your audience. Design and code follow from that, so every decision has a reason.",
  },
  {
    icon: ListChecks,
    title: "Milestones you can see",
    text: "Work is split into clear checkpoints with regular updates. You always know what’s done and what’s next.",
  },
  {
    icon: Gauge,
    title: "Fast, accessible, and ready to grow",
    text: "Performance, accessibility, and scalability are part of every build. They aren’t extras.",
  },
  {
    icon: RefreshCw,
    title: "Still here after launch",
    text: "We keep improving the site based on how people actually use it.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        title="Good websites start with a plan."
        lead="Phoenix Creative Group brings designers, developers, and strategists together to help businesses grow through clear strategy, modern design, and reliable development."
        stats={facts}
      />

      <div className="page">
        <h2 className="sr-only">Who we are</h2>
        <FeatureCards items={foundations} className="md:grid-cols-3" />
      </div>

      <section aria-labelledby="principles-title" className="page section pb-0!">
        <SectionTitle id="principles-title" title="Why clients work with us.">
          We balance creative ambition with delivery discipline. We build practical roadmaps, avoid vague scope, and focus
          on outcomes that matter to your business goals.
        </SectionTitle>
        <div className="mt-7">
          <FeatureList items={principles} className="sm:grid-cols-2" />
        </div>
      </section>

      <CallToAction
        title="See if we’re a good fit."
        text="Tell us about your project and we’ll suggest a practical way forward."
      />
    </>
  );
}
