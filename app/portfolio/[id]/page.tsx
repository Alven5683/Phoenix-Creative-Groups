import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import CallToAction from "@/components/CallToAction";
import Cover from "@/components/Cover";
import Disclosure from "@/components/Disclosure";
import EmptyState from "@/components/EmptyState";
import ProjectCard from "@/components/ProjectCard";
import SafeHtmlContent from "@/components/SafeHtmlContent";
import { getProject } from "@/lib/content";
import { monthAndYear, shareImage } from "@/lib/format";

type PageProps = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProject((await params).id);
  if (!project.available || !project.data) return { title: "Project" };
  const { title, description, image } = project.data;
  return { title, description: description?.slice(0, 160), openGraph: { title, ...shareImage(image) } };
}

export default async function ProjectPage({ params }: PageProps) {
  const result = await getProject((await params).id);

  if (!result.available) {
    return (
      <div className="page py-20">
        <EmptyState title="This project can’t be loaded right now" text="Try again in a minute.">
          <Link href="/portfolio" className="btn btn-gray">
            All projects
          </Link>
        </EmptyState>
      </div>
    );
  }
  const project = result.data;
  if (!project) notFound();

  const dates = [project.startDate, project.endDate].flatMap((date) => (date ? monthAndYear(date) : [])).join(" to ");
  const facts = [
    { label: project.sample ? "Type" : "Industry", value: project.category },
    { label: "A project like this", value: project.estimate },
    { label: "Timeline", value: dates },
    { label: "Led by", value: [project.author?.name, project.author?.role].filter(Boolean).join(", ") },
  ].filter((fact) => fact.value);

  const tags = (project.tags ?? []).filter(Boolean);

  const story = [
    { title: "The challenge", text: project.challenge },
    { title: project.sample ? "Our approach" : "What we did", text: project.solution },
  ].filter((part) => part.text);

  const results = (project.results ?? []).filter((item) => item.stat);
  const gallery = (project.gallery ?? []).filter((src) => src && src !== project.image);
  const quotes = (project.testimonials ?? []).filter((item) => item.text);
  const related = (project.relatedProjects ?? []).filter((item) => item.id && item.title);
  const faqs = (project.faqs ?? []).flatMap(({ question, answer }) => (question && answer ? [{ question, answer }] : []));

  return (
    <>
      <article className="page pt-4 sm:pt-6">
        <Link href="/portfolio" className="link inline-flex min-h-11 items-center gap-1 text-callout">
          <ChevronLeft size={16} aria-hidden="true" />
          All projects
        </Link>
        <header className="glass mt-2 p-3">
          <div className="p-4 pb-9 sm:p-9 sm:pb-12">
            <h1 className="max-w-[20ch] text-display">{project.title}</h1>
            {project.description && <p className="mt-5 max-w-[40rem] text-lead text-label-2">{project.description}</p>}
            {project.sample && (
              <p className="glass mt-6 max-w-[40rem] p-4 text-callout">
                <strong>This is a sample project.</strong> We designed it to show how we’d approach a job like this. The
                business isn’t real.
              </p>
            )}
            {project.projectUrl && (
              <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-filled mt-7">
                Visit the site
              </a>
            )}
          </div>
          <Cover
            src={project.image}
            alt={`${project.title} preview`}
            priority
            className={`w-full rounded-lg ${project.sample ? "aspect-[16/10]" : "aspect-[16/9]"}`}
          />
        </header>

        {(facts.length > 0 || tags.length > 0) && (
          <dl className="glass mt-4 grid gap-x-6 gap-y-6 p-6 sm:grid-cols-2 sm:p-9 lg:grid-cols-[1fr_1fr_1fr_1.6fr]">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="meta">{label}</dt>
                <dd className="mt-1.5 font-medium">{value}</dd>
              </div>
            ))}
            {tags.length > 0 && (
              <div>
                <dt className="meta">{project.sample ? "Suggested tools" : "Built with"}</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}

        {story.length > 0 && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {story.map(({ title, text }) => (
              <section key={title} className="glass p-6 sm:p-9">
                <h2 className="text-title-2">{title}</h2>
                <p className="mt-3 whitespace-pre-line text-label-2">{text}</p>
              </section>
            ))}
          </div>
        )}

        {project.content &&
          (project.sample ? (
            // Written in the code, so it can be sent with the page for search engines to read.
            <div className="article mx-auto mt-14 max-w-[44rem]" dangerouslySetInnerHTML={{ __html: project.content }} />
          ) : (
            <SafeHtmlContent html={project.content} className="article mx-auto mt-14 max-w-[44rem]" />
          ))}

        {results.length > 0 && (
          <section className="mt-14">
            <h2 className="text-title-1">Results</h2>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {results.map(({ stat, description }) => (
                <div key={`${stat}-${description}`} className="glass flex flex-col-reverse justify-end p-6">
                  <dt className="mt-1 text-callout text-label-2">{description}</dt>
                  <dd className="font-display text-title-2 font-bold!">{stat}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {gallery.length > 0 && (
          <ul className="mt-14 grid gap-4 md:grid-cols-2">
            {gallery.map((src, index) => (
              <li key={src} className={`glass p-3 ${gallery.length % 2 === 1 && index === 0 ? "md:col-span-2" : ""}`}>
                <Cover src={src} alt={`${project.title}, image ${index + 1}`} className="aspect-[16/10] w-full rounded-lg" />
              </li>
            ))}
          </ul>
        )}

        {quotes.map(({ name, role, text }) => (
          <figure key={text} className="glass mt-14 p-7 text-center sm:p-12">
            <blockquote className="mx-auto max-w-3xl font-display text-title-2">&ldquo;{text}&rdquo;</blockquote>
            <figcaption className="mt-5 text-label-2">{[name, role].filter(Boolean).join(", ")}</figcaption>
          </figure>
        ))}

        {faqs.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 text-title-1">About this project</h2>
            <Disclosure items={faqs} />
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-title-1">Related projects</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <ProjectCard
                    project={{ _id: item.id!, title: item.title!, image: item.image, category: item.category, description: item.shortDescription }}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <CallToAction
        title={project.sample ? "Want something like this?" : "Want results like these?"}
        text="Tell us what you’re working on and we’ll suggest how to approach it."
      />
    </>
  );
}
