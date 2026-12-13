import type { Metadata } from "next";
import { Check } from "lucide-react";
import PageIntro from "@/components/PageIntro";
import FeedbackForm from "./FeedbackForm";

export const metadata: Metadata = {
  title: "Leave feedback",
  description: "Worked with Phoenix Creative Group? Tell others how it went.",
};

const promises = [
  "Only real client feedback is published",
  "Every submission is reviewed before it appears",
  "We check new feedback quickly",
];

export default function FeedbackPage() {
  return (
    <>
      <PageIntro
        title="How did we do?"
        lead="If we’ve worked together, a few honest sentences help the next client decide."
      />
      <div className="page grid items-start gap-4 pb-10 lg:grid-cols-[1.5fr_1fr]">
        <FeedbackForm />
        <section aria-labelledby="tips-title" className="glass p-6 sm:p-7">
          <h2 id="tips-title" className="text-title-3">
            What helps most
          </h2>
          <p className="mt-2 text-label-2">
            Specific results are the most useful, like faster pages, more leads, or time your team got back.
          </p>
          <h2 className="mt-7 border-t border-separator pt-7 text-title-3">What happens to it</h2>
          <p className="mt-2 text-label-2">
            Your name, role, and photo appear next to your words.
          </p>
          <ul className="mt-4 space-y-2.5 text-callout">
            {promises.map((promise) => (
              <li key={promise} className="flex gap-3">
                <Check size={18} aria-hidden="true" className="mt-px shrink-0 text-label-2" />
                {promise}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
