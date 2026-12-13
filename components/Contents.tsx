"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Section } from "@/lib/outline";

/** A heading counts as reached once it's this close to the top, just below the site header. */
const READING_LINE = 144;

/** The sections of an article. Beside the text on wide screens, where it follows along, and a closed list on small ones. */
export default function Contents({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState<string>();
  const pane = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const reached = sections.filter(({ id }) => {
        const heading = document.getElementById(id);
        return heading && heading.getBoundingClientRect().top < READING_LINE;
      });
      setActive(reached.at(-1)?.id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  // In a list taller than the screen, keep the current section in view.
  useEffect(() => {
    const box = pane.current;
    const link = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && link && box.scrollHeight > box.clientHeight) box.scrollTop = link.offsetTop - box.clientHeight / 2;
  }, [active]);

  const list = (
    <ul>
      {sections.map(({ id, label, nested }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === active ? "location" : undefined}
            className={`flex min-h-11 items-center rounded-xl py-2 pr-3 text-callout leading-snug text-label-2 transition-colors hover:text-label aria-[current]:bg-fill aria-[current]:font-medium aria-[current]:text-label lg:min-h-9 ${nested ? "pl-7" : "pl-3"}`}
          >
            {/* Text with entities in it, and no tags: see lib/outline. */}
            <span dangerouslySetInnerHTML={{ __html: label }} />
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <nav
        ref={pane}
        aria-labelledby="contents-title"
        className="glass sticky! top-24 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto p-3 lg:block"
      >
        <h2 id="contents-title" className="px-3 pb-2 pt-2 text-title-3">
          Contents
        </h2>
        {list}
      </nav>
      <nav aria-label="Contents" className="glass mb-9 lg:hidden">
        <details className="disclosure">
          <summary className="px-5 py-3.5 font-display text-title-3">
            Contents
            <ChevronDown size={20} aria-hidden="true" className="text-label-2" />
          </summary>
          <div className="px-2 pb-3">{list}</div>
        </details>
      </nav>
    </>
  );
}
