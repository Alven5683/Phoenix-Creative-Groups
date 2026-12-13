"use client";

import { ChevronDown } from "lucide-react";
import { AdminHeader, Detail, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { dateTime } from "@/lib/format";

type Proposal = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  type: string;
  pages: string;
  design: string;
  features?: string[];
  total: number;
  createdAt: string;
};

export default function ProposalRequestsPage() {
  const proposals = useResource<Proposal[]>("/api/admin/requests");

  return (
    <>
      <AdminHeader title="Proposal requests" text="Sent from the cost calculator." />
      <LoadedList
        resource={proposals}
        empty={{ title: "No requests yet", text: "When someone asks for a proposal in the cost calculator, it appears here." }}
      >
        {(items) => (
          <ul className="group-list">
            {items.map((item) => (
              <li key={item._id}>
                <details className="disclosure">
                  <summary className="px-5 py-3.5 hover:bg-fill">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{item.name}</span>
                      <span className="block truncate text-callout text-label-2">
                        {item.type}, {item.pages}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">${item.total.toLocaleString("en-US")}</span>
                    <ChevronDown size={18} aria-hidden="true" className="text-control" />
                  </summary>
                  <div className="px-5 pb-6 pt-2">
                    <dl className="space-y-2.5 text-callout">
                      <Detail label="Email">{item.email}</Detail>
                      <Detail label="Phone">{item.phone}</Detail>
                      <Detail label="Design">{item.design}</Detail>
                      <Detail label="Features">{item.features?.join(", ")}</Detail>
                      <Detail label="Received">{dateTime(item.createdAt)}</Detail>
                      <Detail label="Message">{item.message}</Detail>
                    </dl>
                    <a
                      href={`mailto:${item.email}?subject=${encodeURIComponent(`Your ${item.type.toLowerCase()} proposal`)}`}
                      className="btn btn-filled btn-small mt-5"
                    >
                      Reply by email
                    </a>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </LoadedList>
    </>
  );
}
