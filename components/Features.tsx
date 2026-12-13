import type { LucideIcon } from "lucide-react";

export type Feature = { icon: LucideIcon; title: string; text: string };

function Icon({ icon: Glyph }: { icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="icon-chip">
      <Glyph size={20} strokeWidth={1.75} />
    </span>
  );
}

/** A few points that each get their own card. */
export function FeatureCards({ items, className = "sm:grid-cols-2 lg:grid-cols-3" }: { items: Feature[]; className?: string }) {
  return (
    <ul className={`grid gap-4 ${className}`}>
      {items.map(({ icon, title, text }) => (
        <li key={title} className="glass flex flex-col gap-4 p-6 sm:p-7">
          <Icon icon={icon} />
          <div>
            <h3 className="text-title-3">{title}</h3>
            <p className="mt-1.5 text-label-2">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Several smaller points sharing one pane. */
export function FeatureList({ items, className = "sm:grid-cols-2 lg:grid-cols-3" }: { items: Feature[]; className?: string }) {
  return (
    <ul className={`glass grid gap-x-10 gap-y-7 p-6 sm:gap-y-9 sm:p-9 ${className}`}>
      {items.map(({ icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <Icon icon={icon} />
          <div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-callout text-label-2">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
