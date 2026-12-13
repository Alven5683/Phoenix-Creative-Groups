import Photo from "@/components/Photo";
import { MARK } from "@/lib/logo";

/** Faint sparks around the logo, as on the brand kit's banners: x, y, size, opacity. */
const SPARKS = [
  [150, 120, 1.5, 0.3],
  [655, 95, 1, 0.22],
  [705, 345, 1.9, 0.26],
  [105, 385, 1, 0.2],
  [560, 435, 1.2, 0.18],
];

/** Stands in for a picture that's missing or no longer loads. */
function BrandArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="#fff" className={`bg-black ${className}`}>
      <defs>
        <pattern id="cover-dots" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="12.5" cy="12.5" r="0.9" fillOpacity={0.2} />
        </pattern>
      </defs>
      <rect width="800" height="500" fill="url(#cover-dots)" />
      {SPARKS.map(([x, y, size, opacity]) => (
        // The larger of the logo's own two sparks, moved off its place beside the bird.
        <path key={x} d={MARK[2]} fillOpacity={opacity} transform={`translate(${x} ${y}) scale(${size}) translate(-51 -45)`} />
      ))}
      <g transform="translate(304 150) scale(3)">
        {MARK.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

type CoverProps = { src?: string; alt?: string; priority?: boolean; className?: string };

export default function Cover({ src, alt = "", priority, className = "" }: CoverProps) {
  return <Photo src={src} alt={alt} priority={priority} className={className} fallback={<BrandArt className={className} />} />;
}
