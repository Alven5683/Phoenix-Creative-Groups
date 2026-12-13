type Step = { title: string; text?: string };

/** Steps that happen in order, side by side on wide screens. */
export default function Steps({ steps }: { steps: Step[] }) {
  return (
    <ol className="glass grid divide-y divide-separator lg:auto-cols-fr lg:grid-flow-col lg:divide-x lg:divide-y-0">
      {steps.map(({ title, text }, index) => (
        <li key={title} className="flex gap-4 p-6 lg:flex-col">
          <span aria-hidden="true" className="icon-chip font-mono font-medium">
            {index + 1}
          </span>
          <div className={text ? "" : "self-center lg:self-auto"}>
            <h3 className="text-title-3">{title}</h3>
            {text && <p className="mt-1.5 text-callout text-label-2">{text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
