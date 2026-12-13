import type { SVGProps } from "react";
import { MARK, WORDS } from "@/lib/logo";
import { site } from "@/lib/site";

/** The arrangements in the brand kit: where the mark goes, and how far each line of text moves. */
const VARIANTS = {
  horizontal: { viewBox: "0 0 398.9 108", mark: "translate(6 6) scale(1.5)", words: ["", ""] },
  stacked: { viewBox: "0 0 280.9 257.3", mark: "translate(65.4 6) scale(2.34375)", words: ["translate(-118 162.15)", "translate(-118 163.15)"] },
  icon: { viewBox: "-4 -4 72 72", mark: "", words: [] },
};

type LogoProps = SVGProps<SVGSVGElement> & { variant?: keyof typeof VARIANTS };

/** The logo, black on light backgrounds and white on dark ones. The brand kit allows no other colours. */
export default function Logo({ variant = "horizontal", className = "", ...props }: LogoProps) {
  const { viewBox, mark, words } = VARIANTS[variant];
  return (
    <svg viewBox={viewBox} role="img" aria-label={site.name} fill="currentColor" className={`shrink-0 text-brand ${className}`} {...props}>
      {MARK.map((d) => (
        <path key={d} d={d} transform={mark || undefined} />
      ))}
      {words.map((move, i) => (
        <path key={i} d={WORDS[i]} transform={move || undefined} />
      ))}
    </svg>
  );
}
