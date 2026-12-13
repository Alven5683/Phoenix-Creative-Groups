import type { ReactNode } from "react";

export default function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="glass px-6 py-14 text-center sm:py-16">
      <h2 className="text-title-2">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-label-2">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
