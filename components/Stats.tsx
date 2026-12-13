export type Stat = { value: string; label: string };

/** A short row of figures. */
export default function Stats({ items, className = "" }: { items: Stat[]; className?: string }) {
  return (
    <dl className={`flex flex-wrap gap-x-5 gap-y-5 sm:gap-x-8 ${className}`}>
      {items.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="meta mt-0.5">{label}</dt>
          <dd className="font-display text-title-2 font-bold!">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
