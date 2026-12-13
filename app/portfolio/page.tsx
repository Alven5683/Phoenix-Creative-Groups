import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import EmptyState from "@/components/EmptyState";
import PageIntro from "@/components/PageIntro";
import ProjectCard from "@/components/ProjectCard";
import RetryButton from "@/components/RetryButton";
import SectionTitle from "@/components/SectionTitle";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Client work and sample projects from Phoenix Creative Group: websites, online stores, and web apps.",
};

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const projects = await getProjects();

  return (
    <>
      <PageIntro
        title="Projects made with purpose."
        lead="We design and build digital products that solve real business problems."
      />
      <div className="page">
        {!projects.available ? (
          <EmptyState title="Projects can’t be loaded right now" text="Try again in a minute, or ask us for examples of our work.">
            <RetryButton />
            <Link href="/contact" className="btn btn-gray">
              Contact us
            </Link>
          </EmptyState>
        ) : projects.data.length === 0 ? (
          <EmptyState title="Case studies are on the way" text="Until then, ask us and we’ll walk you through relevant work.">
            <Link href="/contact" className="btn btn-gray">
              Contact us
            </Link>
          </EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {projects.data.map((project, index) => {
              // The first project leads at full width when that leaves the rest in even pairs.
              const lead = index === 0 && projects.data.length % 2 === 1;
              return (
                <li key={project._id} className={lead ? "md:col-span-2" : ""}>
                  <ProjectCard project={project} lead={lead} as="h2" />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <section aria-labelledby="partner-title" className="page section grid items-start gap-7 lg:grid-cols-[1fr_1.5fr] lg:gap-12">
        <SectionTitle id="partner-title" title="Are you looking for a partner to help?">
          Tell us about your product, timeline, and goals. We’ll reply with clear next steps.
        </SectionTitle>
        <ContactForm />
      </section>
    </>
  );
}
