import GlassHero from "@/components/hero/GlassHero";
import { usd, websiteTypes } from "@/lib/estimate";
import { staticServices } from "@/lib/staticServices";

const facts = [
  "120+ projects",
  "97% satisfaction",
  "Most replies in one business day",
  `Sites from ${usd(Math.min(...websiteTypes.map(({ price }) => price)))}`,
];

export default function Hero() {
  return (
    <GlassHero
      facts={facts}
      services={staticServices.map(({ slug, title, shortDescription }) => ({ slug, title, text: shortDescription }))}
    />
  );
}
