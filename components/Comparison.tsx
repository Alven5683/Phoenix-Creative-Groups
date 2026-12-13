import { Check, X } from "lucide-react";
import SectionTitle from "@/components/SectionTitle";

const rows = [
  { feature: "Custom web and app development", others: true },
  { feature: "Agile project management", others: false },
  { feature: "Cloud-native deployment", others: false },
  { feature: "Clean, scalable codebase", others: false },
  { feature: "Full-stack development team", others: false },
  { feature: "Dedicated project manager", others: false },
  { feature: "End-to-end QA testing", others: true },
  { feature: "Post-launch support and monitoring", others: false },
  { feature: "Source code ownership", others: false },
  { feature: "Transparent pricing and timelines", others: false },
];

function Mark({ included }: { included: boolean }) {
  return included ? (
    <Check size={20} role="img" aria-label="Yes" className="mx-auto" />
  ) : (
    <X size={20} role="img" aria-label="No" className="mx-auto text-label-2" />
  );
}

export default function Comparison() {
  return (
    <section aria-labelledby="comparison-title" className="page section pb-0!">
      <SectionTitle id="comparison-title" title="Phoenix Devs vs traditional firms.">
        Discover how our modern development process outshines outdated agency models.
      </SectionTitle>
      <div className="glass mt-7 overflow-hidden px-5 py-2 sm:px-9 sm:py-4">
        <table className="w-full table-fixed border-collapse text-left text-callout sm:text-body">
          <thead>
            <tr>
              <th scope="col" className="w-1/2 py-4 font-normal text-label-2">
                Features
              </th>
              <th scope="col" className="py-4 text-center font-semibold">
                Phoenix Devs
              </th>
              <th scope="col" className="py-4 text-center font-normal text-label-2">
                Others
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ feature, others }) => (
              <tr key={feature} className="border-t border-separator">
                <th scope="row" className="py-3.5 pr-4 font-normal">
                  {feature}
                </th>
                <td className="py-3.5">
                  <Mark included />
                </td>
                <td className="py-3.5">
                  <Mark included={others} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
