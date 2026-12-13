"use client";

import { ChevronDown } from "lucide-react";
import { AdminHeader, Detail, LoadError, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { dateTime } from "@/lib/format";

type Message = { _id: string; name: string; email: string; subject?: string; message: string; createdAt: string };

export default function MessagesPage() {
  const resource = useResource<{ requests: Message[] }>("/api/contact");

  return (
    <>
      <AdminHeader title="Messages" text="Sent from the contact page." />
      {resource.error ? (
        <LoadError message={resource.error} onRetry={resource.reload} />
      ) : (
        <LoadedList
          resource={{ data: resource.data?.requests, reload: resource.reload, update: () => {} }}
          empty={{ title: "No messages yet", text: "When someone uses the contact form, their message appears here." }}
        >
          {(messages) => (
            <ul className="group-list">
              {messages.map((item) => (
                <li key={item._id}>
                  <details className="disclosure">
                    <summary className="px-5 py-3.5 hover:bg-fill">
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{item.name}</span>
                        <span className="block truncate text-callout text-label-2">{item.subject || item.message}</span>
                      </span>
                      <span className="hidden shrink-0 text-callout text-label-2 sm:block">{dateTime(item.createdAt)}</span>
                      <ChevronDown size={18} aria-hidden="true" className="text-control" />
                    </summary>
                    <div className="px-5 pb-6 pt-2">
                      <dl className="space-y-2.5 text-callout">
                        <Detail label="Email">{item.email}</Detail>
                        <Detail label="Subject">{item.subject}</Detail>
                        <Detail label="Received">{dateTime(item.createdAt)}</Detail>
                        <Detail label="Message">{item.message}</Detail>
                      </dl>
                      <a
                        href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject || "Your message to Phoenix"}`)}`}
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
      )}
    </>
  );
}
