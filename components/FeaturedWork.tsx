import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { getProjects } from "@/lib/content";

/** Work to look at, straight after the promise. Client projects come first, and samples are labelled on their cards. */
export default async function FeaturedWork() {
  const projects = await getProjects();
  if (!projects.available || projects.data.length === 0) return null;
  const [first, ...others] = projects.data;
  const pair = others.length >= 2 ? others.slice(0, 2) : [];

  return (
    <section aria-labelledby="work-title" className="page section pb-0!">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="work-title" className="text-title-1">
          Recent work.
        </h2>
        <Link href="/portfolio" className="link inline-flex min-h-11 items-center">
          See the portfolio
        </Link>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        <li className="md:col-span-2">
          <ProjectCard project={first} lead />
        </li>
        {pair.map((project) => (
          <li key={project._id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}
