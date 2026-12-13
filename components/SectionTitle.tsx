import type { ReactNode } from "react";

/** The heading of a home page section, with a sentence under it. */
export default function SectionTitle({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 id={id} className="max-w-[24ch] text-title-1">
        {title}
      </h2>
      {children && <p className="mt-3 max-w-[38rem] text-label-2">{children}</p>}
    </div>
  );
}
