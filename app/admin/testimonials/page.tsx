"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Avatar from "@/components/Avatar";
import Stars from "@/components/Stars";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  image?: string;
  rating: number;
  approved?: boolean;
  rejected?: boolean;
};
type Status = "pending" | "approved" | "rejected";

const filters: { key: Status; label: string }[] = [
  { key: "pending", label: "To review" },
  { key: "approved", label: "Published" },
  { key: "rejected", label: "Rejected" },
];

const statusOf = (item: Testimonial): Status => (item.approved ? "approved" : item.rejected ? "rejected" : "pending");

export default function TestimonialsPage() {
  const testimonials = useResource<Testimonial[]>("/api/testimonials/all");
  const [filter, setFilter] = useState<Status>("pending");

  async function setStatus(item: Testimonial, status: "approved" | "rejected") {
    try {
      await sendJson("/api/testimonials/status", "POST", { id: item.id, status });
      testimonials.update((list) =>
        list.map((other) =>
          other.id === item.id ? { ...other, approved: status === "approved", rejected: status === "rejected" } : other,
        ),
      );
      toast.success(status === "approved" ? "Published" : "Rejected");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  async function remove(item: Testimonial) {
    if (!window.confirm(`Delete the testimonial from ${item.name}? This can't be undone.`)) return;
    try {
      await sendJson("/api/testimonials/delete", "POST", { id: item.id });
      testimonials.update((list) => list.filter((other) => other.id !== item.id));
      toast.success("Deleted");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  return (
    <>
      <AdminHeader title="Testimonials" text="Published testimonials appear on the home page within a minute." />
      <LoadedList
        resource={testimonials}
        empty={{ title: "No testimonials yet", text: "Share the feedback page with clients to collect some." }}
      >
        {(items) => {
          const visible = items.filter((item) => statusOf(item) === filter);
          return (
            <>
              <div role="group" aria-label="Show" className="segmented mb-6 max-w-full overflow-x-auto">
                {filters.map(({ key, label }) => (
                  <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                    {label} ({items.filter((item) => statusOf(item) === key).length})
                  </button>
                ))}
              </div>
              {visible.length === 0 ? (
                <p className="text-label-2">
                  {filter === "pending" ? "You're all caught up." : "Nothing here yet."}
                </p>
              ) : (
                <ul className="space-y-4">
                  {visible.map((item) => (
                    <li key={item.id} className="glass p-6">
                      <div className="flex items-center gap-3">
                        <Avatar src={item.image} name={item.name} />
                        <div className="min-w-0 flex-1 text-callout">
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-label-2">{item.role}</p>
                        </div>
                        <Stars rating={item.rating} />
                      </div>
                      <blockquote className="mt-4 whitespace-pre-line">{item.quote}</blockquote>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {filter !== "approved" && (
                          <button type="button" className="btn btn-filled btn-small" onClick={() => setStatus(item, "approved")}>
                            Publish
                          </button>
                        )}
                        {filter !== "rejected" && (
                          <button type="button" className="btn btn-gray btn-small" onClick={() => setStatus(item, "rejected")}>
                            Reject
                          </button>
                        )}
                        <button type="button" className="btn btn-danger btn-small" onClick={() => remove(item)}>
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </LoadedList>
    </>
  );
}
