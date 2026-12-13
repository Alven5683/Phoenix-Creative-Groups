"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import FormError from "@/components/FormError";
import Photo from "@/components/Photo";
import ImageField from "@/components/admin/ImageField";
import Repeater, { filledRows } from "@/components/admin/Repeater";
import RichTextEditor from "@/components/admin/RichTextEditor";
import UploadButton from "@/components/admin/UploadButton";
import { AdminHeader, LoadError, Loading } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";
import type { ProjectDetail, ProjectSummary } from "@/lib/types";

type Related = NonNullable<ProjectDetail["relatedProjects"]>[number];

/** Adds a project, or edits the one with the given id. */
export default function ProjectEditor({ id }: { id?: string }) {
  const project = useResource<ProjectDetail>(id ? `/api/admin/portfolio/${id}` : null);
  const projects = useResource<ProjectSummary[]>("/api/admin/portfolio");
  const error = project.error ?? projects.error;

  return (
    <>
      <AdminHeader title={id ? "Edit project" : "Add project"} />
      {error ? (
        <LoadError
          message={error}
          onRetry={() => {
            project.reload();
            projects.reload();
          }}
        />
      ) : !projects.data || (id && !project.data) ? (
        <Loading />
      ) : (
        <ProjectForm project={project.data} others={projects.data.filter((other) => other._id !== id)} />
      )}
    </>
  );
}

function ProjectForm({ project, others }: { project?: ProjectDetail; others: ProjectSummary[] }) {
  const router = useRouter();
  const [image, setImage] = useState(project?.image ?? "");
  const [gallery, setGallery] = useState(project?.gallery?.filter(Boolean) ?? []);
  const [content, setContent] = useState(project?.content ?? "");
  const [results, setResults] = useState(project?.results ?? []);
  const [faqs, setFaqs] = useState(project?.faqs ?? []);
  const [testimonials, setTestimonials] = useState(project?.testimonials ?? []);
  const [relatedIds, setRelatedIds] = useState(() => new Set(project?.relatedProjects?.flatMap((item) => item.id ?? [])));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Entries saved earlier that don't match a current project stay selectable, so saving never drops them silently.
  const choices: Related[] = [
    ...others.map((other) => ({
      id: other._id,
      title: other.title,
      image: other.image,
      category: other.category,
      shortDescription: other.description,
    })),
    ...(project?.relatedProjects ?? []).filter((item) => item.id && !others.some((other) => other._id === item.id)),
  ];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const body = {
      title: value("title"),
      description: value("description"),
      category: value("category"),
      projectUrl: value("projectUrl"),
      startDate: value("startDate"),
      endDate: value("endDate"),
      challenge: value("challenge"),
      solution: value("solution"),
      featured: form.has("featured"),
      tags: value("tags")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      author: { ...project?.author, name: value("authorName"), role: value("authorRole") },
      image,
      gallery,
      content,
      results: filledRows(results, ["stat", "description"]),
      faqs: filledRows(faqs, ["question", "answer"]),
      testimonials: filledRows(testimonials, ["text", "name", "role"]),
      relatedProjects: choices.filter((item) => item.id && relatedIds.has(item.id)),
    };

    setSaving(true);
    setError(null);
    try {
      if (project) await sendJson(`/api/admin/portfolio/${project._id}`, "PUT", body);
      else await sendJson("/api/admin/portfolio", "POST", body);
      toast.success(project ? "Project saved" : "Project added");
      router.push("/admin/portfolio");
    } catch (err) {
      setError(messageFrom(err));
      setSaving(false);
    }
  }

  function toggleRelated(id: string, selected: boolean) {
    const next = new Set(relatedIds);
    if (selected) next.add(id);
    else next.delete(id);
    setRelatedIds(next);
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-12">
      <Section title="Basics">
        <TextField name="title" label="Title" defaultValue={project?.title} required />
        <TextField name="description" label="Summary" defaultValue={project?.description} required multiline />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="category" label="Industry" defaultValue={project?.category} />
          <TextField name="projectUrl" label="Website" type="url" defaultValue={project?.projectUrl} placeholder="https://" />
          <TextField name="startDate" label="Started" defaultValue={project?.startDate} placeholder="February 2026" />
          <TextField name="endDate" label="Finished" defaultValue={project?.endDate} placeholder="March 2026" />
          <TextField name="authorName" label="Led by" defaultValue={project?.author?.name} />
          <TextField name="authorRole" label="Their job title" defaultValue={project?.author?.role} />
        </div>
        <TextField
          name="tags"
          label="Built with, separated by commas"
          defaultValue={project?.tags?.join(", ")}
          placeholder="Next.js, MongoDB"
        />
        <label className="flex min-h-11 items-center justify-between gap-4">
          <span className="text-callout font-medium">Featured project</span>
          <input type="checkbox" role="switch" name="featured" defaultChecked={project?.featured} className="switch" />
        </label>
      </Section>

      <Section title="Images">
        <ImageField label="Main image" value={image} onChange={setImage} previewClassName="aspect-[16/9] w-full max-w-md rounded-control" />
        <div>
          <p className="field-label">Gallery</p>
          {gallery.length > 0 && (
            <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((url, index) => (
                <li key={url}>
                  <Photo src={url} alt={`Gallery image ${index + 1}`} className="aspect-[16/10] w-full rounded-control" />
                  <button
                    type="button"
                    className="btn btn-danger btn-small mt-2 w-full"
                    aria-label={`Remove gallery image ${index + 1}`}
                    onClick={() => setGallery(gallery.filter((other) => other !== url))}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <UploadButton
            label="Add image"
            onUploaded={(url) => setGallery((current) => (current.includes(url) ? current : [...current, url]))}
          />
        </div>
      </Section>

      <Section title="Story">
        <TextField name="challenge" label="The challenge" defaultValue={project?.challenge} multiline />
        <TextField name="solution" label="What we did" defaultValue={project?.solution} multiline />
        <RichTextEditor label="Full story" initialValue={content} onChange={setContent} />
      </Section>

      <Repeater
        title="Results"
        hint="Measured outcomes, such as 95+ for PageSpeed score."
        addLabel="Add result"
        fields={[
          { key: "stat", label: "Figure" },
          { key: "description", label: "What it measures" },
        ]}
        rows={results}
        onChange={setResults}
      />
      <Repeater
        title="Client quotes"
        addLabel="Add quote"
        fields={[
          { key: "text", label: "Quote", multiline: true },
          { key: "name", label: "Name" },
          { key: "role", label: "Job title and company" },
        ]}
        rows={testimonials}
        onChange={setTestimonials}
      />
      <Repeater
        title="Questions"
        addLabel="Add question"
        fields={[
          { key: "question", label: "Question" },
          { key: "answer", label: "Answer", multiline: true },
        ]}
        rows={faqs}
        onChange={setFaqs}
      />

      {choices.length > 0 && (
        <fieldset>
          <legend className="text-title-3">Related projects</legend>
          <div className="group-list mt-4">
            {choices.map(({ id, title }) => (
              <label key={id} className="flex min-h-12 items-center justify-between gap-4 px-5 py-2.5">
                {title || "Untitled project"}
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={relatedIds.has(id!)}
                  onChange={(event) => toggleRelated(id!, event.target.checked)}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="space-y-4">
        <FormError message={error} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn btn-filled">
            {saving ? "Saving…" : "Save project"}
          </button>
          <Link href="/admin/portfolio" className="btn btn-gray">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5">
      <h2 className="text-title-3">{title}</h2>
      {children}
    </section>
  );
}

type TextFieldProps = {
  name: string;
  label: string;
  defaultValue?: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
};

function TextField({ name, label, multiline, type = "text", ...props }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      {multiline ? (
        <textarea id={name} name={name} className="field" {...props} />
      ) : (
        <input id={name} name={name} type={type} className="field" {...props} />
      )}
    </div>
  );
}
