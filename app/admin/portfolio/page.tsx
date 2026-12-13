"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import Photo from "@/components/Photo";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";
import type { ProjectSummary } from "@/lib/types";

export default function AdminPortfolioPage() {
  const projects = useResource<ProjectSummary[]>("/api/admin/portfolio");

  async function setFeatured(project: ProjectSummary, featured: boolean) {
    try {
      await sendJson(`/api/admin/portfolio/${project._id}`, "PUT", { featured });
      projects.update((list) => list.map((other) => (other._id === project._id ? { ...other, featured } : other)));
      toast.success(featured ? "Featured" : "No longer featured");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  async function remove(project: ProjectSummary) {
    if (!window.confirm(`Delete "${project.title}"? This can't be undone.`)) return;
    try {
      await sendJson(`/api/admin/portfolio/${project._id}`, "DELETE");
      projects.update((list) => list.filter((other) => other._id !== project._id));
      toast.success("Project deleted");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  const addProject = (
    <Link href="/admin/portfolio-upload" className="btn btn-filled">
      Add project
    </Link>
  );

  return (
    <>
      <AdminHeader title="Portfolio">{Boolean(projects.data?.length) && addProject}</AdminHeader>
      <LoadedList
        resource={projects}
        empty={{ title: "No projects yet", text: "Projects you add here appear on the portfolio page.", action: addProject }}
      >
        {(items) => (
          <ul className="group-list">
            {items.map((project) => (
              <li key={project._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3.5">
                <Photo src={project.image} alt="" className="aspect-[4/3] w-16 shrink-0 rounded-control" />
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{project.title}</p>
                  {project.category && <p className="text-callout text-label-2">{project.category}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="mr-2 flex min-h-11 items-center gap-2.5 text-callout">
                    Featured
                    <input
                      type="checkbox"
                      role="switch"
                      checked={Boolean(project.featured)}
                      onChange={(event) => setFeatured(project, event.target.checked)}
                      className="switch"
                    />
                  </label>
                  <Link
                    href={`/admin/portfolio-upload?id=${project._id}`}
                    className="btn btn-gray btn-small"
                    aria-label={`Edit ${project.title}`}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-small"
                    aria-label={`Delete ${project.title}`}
                    onClick={() => remove(project)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </LoadedList>
    </>
  );
}
