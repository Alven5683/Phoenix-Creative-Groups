import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import type { StaticService } from "@/lib/staticServices";

/**
 * A service in the home page row. The picture, the notched corner and the arrow belong to the tile being pointed at;
 * until then they're on the tile marked `first`. Touch screens, which can't point, show them on every tile.
 */
export default function ServiceTile({ service, wide = false, first = false }: { service: StaticService; wide?: boolean; first?: boolean }) {
  const { slug, title, shortDescription, investment, process, timeline } = service;
  const [price, unit] = investment.split("/");

  return (
    <article data-first={first || undefined} className={`tile ${wide ? "tile-wide" : ""}`}>
      <div aria-hidden="true" className="tile-pane">
        {["dark", "light"].map((theme) => (
          // Already sized for the tile, and drawn once for each theme. Without a width, a lazy picture past the edge never loads.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={theme}
            src={`/services/${slug}-${theme}.webp`}
            alt=""
            width={wide ? 850 : 612}
            height={680}
            loading="lazy"
            className={`tile-art only-${theme}`}
          />
        ))}
      </div>
      <svg aria-hidden="true" viewBox="0 0 96 96" className="tile-edge">
        <path d="M95.5 16A18 18 0 0 1 77.5 33.5H70A36.5 36.5 0 0 0 33.5 70V77.5A18 18 0 0 1 16 95.5" />
      </svg>

      <h3 className="text-title-2">
        <Link href={`/services/${slug}`} className="after:absolute after:inset-0">
          {title}
        </Link>
      </h3>
      <div className="tile-text">
        <p className="text-callout">{shortDescription}</p>
        <p className="mt-2.5 text-footnote text-label-2">{process.join(", ")}</p>
        <div className="mt-4 whitespace-nowrap">
          <p className="price">
            {price}
            {unit && <span className="text-xs font-normal tracking-normal text-label-2"> / {unit}</span>}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-label-2">
            <Clock size={13} aria-hidden="true" />
            {timeline}
          </p>
        </div>
      </div>
      <span aria-hidden="true" className="tile-arrow">
        <ChevronRight size={22} strokeWidth={1.75} />
      </span>
    </article>
  );
}
