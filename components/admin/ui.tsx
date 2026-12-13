import type { ReactNode } from "react";
import EmptyState from "@/components/EmptyState";
import type { Resource } from "@/components/admin/useResource";

export function AdminHeader({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-title-1">{title}</h1>
        {text && <p className="mt-1.5 max-w-xl text-label-2">{text}</p>}
      </div>
      {children}
    </div>
  );
}

type LoadedProps<T> = {
  resource: Resource<T[]>;
  empty: { title: string; text: string; action?: ReactNode };
  children: (items: T[]) => ReactNode;
};

/** Covers loading, failure, and the empty case in one place, so every admin list behaves the same way. */
export function LoadedList<T>({ resource, empty, children }: LoadedProps<T>) {
  if (resource.error) return <LoadError message={resource.error} onRetry={resource.reload} />;
  if (!resource.data) return <Loading />;
  if (resource.data.length === 0) {
    return (
      <EmptyState title={empty.title} text={empty.text}>
        {empty.action}
      </EmptyState>
    );
  }
  return <>{children(resource.data)}</>;
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <EmptyState title="This didn't load" text={message}>
      <button type="button" className="btn btn-gray" onClick={onRetry}>
        Try again
      </button>
    </EmptyState>
  );
}

export function Loading() {
  return (
    <div role="status" className="glass animate-pulse space-y-4 p-8">
      <span className="sr-only">Loading</span>
      <div className="h-4 w-2/5 rounded-full bg-fill-strong" />
      <div className="h-4 w-3/5 rounded-full bg-fill" />
      <div className="h-4 w-1/2 rounded-full bg-fill" />
    </div>
  );
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="grid gap-x-4 sm:grid-cols-[8rem_1fr]">
      <dt className="text-label-2">{label}</dt>
      <dd className="min-w-0 whitespace-pre-line break-words">{children}</dd>
    </div>
  );
}
