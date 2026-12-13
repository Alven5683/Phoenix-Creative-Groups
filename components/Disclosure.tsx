import { ChevronDown } from "lucide-react";

export default function Disclosure({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="glass divide-y divide-separator px-5 sm:px-6">
      {items.map(({ question, answer }) => (
        <details key={question} className="disclosure">
          <summary className="py-4.5 font-display text-title-3">
            {question}
            <ChevronDown size={20} aria-hidden="true" className="text-label-2" />
          </summary>
          <p className="max-w-[62ch] pb-5 pr-8 text-callout text-label-2">{answer}</p>
        </details>
      ))}
    </div>
  );
}
