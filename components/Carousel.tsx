"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** A row of cards that swipes on touch screens and has buttons for everyone else. Children are <li> elements. */
export default function Carousel({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const measure = () =>
      setEdge({ start: list.scrollLeft < 8, end: list.scrollLeft + list.clientWidth > list.scrollWidth - 8 });
    measure();
    list.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      list.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const move = (direction: 1 | -1) =>
    row.current?.scrollBy({ left: direction * row.current.clientWidth * 0.75, behavior: "smooth" });

  return (
    <>
      <ul ref={row} tabIndex={0} aria-label={label} className={`carousel ${className}`}>
        {children}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="page mt-5 flex justify-end gap-2.5">
          <button type="button" aria-label="Show previous" disabled={edge.start} className="round-button" onClick={() => move(-1)}>
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Show next" disabled={edge.end} className="round-button" onClick={() => move(1)}>
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
