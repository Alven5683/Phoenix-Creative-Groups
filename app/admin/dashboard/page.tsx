"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AdminHeader, LoadError, Loading } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { dateTime } from "@/lib/format";
import type { BlogPostSummary, ProjectSummary } from "@/lib/types";

type Message = { _id: string; name: string; subject?: string; message: string; createdAt: string };
type Proposal = { _id: string; name: string; type: string; total: number; createdAt: string };
type Testimonial = { id: string; approved?: boolean; rejected?: boolean };

export default function DashboardPage() {
  const messages = useResource<{ requests: Message[] }>("/api/contact");
  const proposals = useResource<Proposal[]>("/api/admin/requests");
  const testimonials = useResource<Testimonial[]>("/api/testimonials/all");
  const posts = useResource<BlogPostSummary[]>("/api/admin/blog");
  const projects = useResource<ProjectSummary[]>("/api/admin/portfolio");

  const all = [messages, proposals, testimonials, posts, projects];
  const error = all.find((resource) => resource.error)?.error;
  const header = <AdminHeader title="Dashboard" />;

  if (error) {
    return (
      <>
        {header}
        <LoadError message={error} onRetry={() => all.forEach((resource) => resource.reload())} />
      </>
    );
  }
  if (!messages.data || !proposals.data || !testimonials.data || !posts.data || !projects.data) {
    return (
      <>
        {header}
        <Loading />
      </>
    );
  }

  const pending = testimonials.data.filter((item) => !item.approved && !item.rejected).length;
  const figures = [
    { label: "Messages", value: messages.data.requests.length, href: "/admin/requests/contact" },
    { label: "Proposal requests", value: proposals.data.length, href: "/admin/dashboard/requests" },
    { label: "Testimonials to review", value: pending, href: "/admin/testimonials" },
    { label: "Blog posts", value: posts.data.length, href: "/admin/blog" },
    { label: "Projects", value: projects.data.length, href: "/admin/portfolio" },
  ];

  const recent = [
    ...messages.data.requests.map((item) => ({
      id: item._id,
      name: item.name,
      detail: item.subject || item.message,
      createdAt: item.createdAt,
      href: "/admin/requests/contact",
    })),
    ...proposals.data.map((item) => ({
      id: item._id,
      name: item.name,
      detail: `${item.type}, $${item.total.toLocaleString("en-US")}`,
      createdAt: item.createdAt,
      href: "/admin/dashboard/requests",
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <>
      {header}
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {figures.map(({ label, value, href }) => (
          <li key={label}>
            <Link href={href} className="flex h-full flex-col justify-between glass p-5 transition-colors hover:bg-fill">
              <span className="text-callout text-label-2">{label}</span>
              <span className="mt-3 text-title-1 tabular-nums">{value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="recent-title" className="mt-10">
        <h2 id="recent-title" className="text-title-3">
          Latest from visitors
        </h2>
        {recent.length === 0 ? (
          <p className="mt-2 text-label-2">Messages and proposal requests will show up here.</p>
        ) : (
          <ul className="group-list mt-4">
            {recent.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="flex items-center gap-4 px-5 py-3.5 hover:bg-fill">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.name}</span>
                    <span className="block truncate text-callout text-label-2">{item.detail}</span>
                  </span>
                  <span className="hidden shrink-0 text-callout text-label-2 sm:block">{dateTime(item.createdAt)}</span>
                  <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-control" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
