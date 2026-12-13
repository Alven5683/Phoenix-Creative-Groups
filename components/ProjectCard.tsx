import Link from "next/link";
import Cover from "@/components/Cover";
import Stats from "@/components/Stats";
import type { ProjectSummary } from "@/lib/types";

type ProjectCardProps = { project: ProjectSummary; lead?: boolean; as?: "h2" | "h3" };

/** A framed picture with its caption. The lead version goes wide and adds the project's results. */
export default function ProjectCard({ project, lead = false, as: Heading = "h3" }: ProjectCardProps) {
  const results = lead
    ? (project.results ?? []).flatMap(({ stat, description }) => (stat && /\d/.test(stat) ? { value: stat, label: description ?? "" } : [])).slice(0, 2)
    : [];

  return (
    <article className={`glass glass-link h-full p-3 ${lead ? "grid gap-x-3 lg:grid-cols-[1.4fr_1fr]" : "flex flex-col"}`}>
      <Cover
        src={project.image}
        priority={lead}
        className={`w-full rounded-lg ${lead ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[25rem]" : "aspect-[16/10]"}`}
      />
      <div className={`flex flex-1 flex-col p-3 pt-5 ${lead ? "lg:p-7" : ""}`}>
        {(project.sample || project.category) && (
          <p className="meta">{[project.sample && "Sample project", project.category].filter(Boolean).join(" / ")}</p>
        )}
        <Heading className={`mt-1 ${lead ? "text-title-2" : "text-title-3"}`}>
          <Link href={`/portfolio/${project._id}`} className="after:absolute after:inset-0 after:rounded-tile">
            {project.title}
          </Link>
        </Heading>
        {project.description && <p className="mt-2.5 line-clamp-4 text-callout text-label-2">{project.description}</p>}
        {project.tags && project.tags.length > 0 && (
          <ul aria-label={project.sample ? "Suggested tools" : "Built with"} className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <li key={tag} className="chip">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-5">
          {results.length > 0 && <Stats items={results} className="*:max-w-[11rem]" />}
          <div className={`flex justify-end border-t border-separator pt-4 ${results.length > 0 ? "mt-5" : ""}`}>
            <span aria-hidden="true" className="pill">
              View
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
