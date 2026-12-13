import type { ReactNode } from "react";
import Stats, { type Stat } from "@/components/Stats";

type PageIntroProps = { title: string; lead?: ReactNode; stats?: Stat[] };

/** The opening of every page below the home page: one glass pane with a title, a sentence, and sometimes a few figures. */
export default function PageIntro({ title, lead, stats }: PageIntroProps) {
  return (
    <div className="page pb-4 pt-6 sm:pt-10">
      <div className="glass p-7 sm:p-12">
        <h1 className="max-w-[17ch] text-display">{title}</h1>
        {lead && <p className="mt-5 max-w-[36rem] text-lead text-label-2">{lead}</p>}
        {stats && <Stats items={stats} className="mt-9" />}
      </div>
    </div>
  );
}
