import { Palette, Shield, Zap } from "lucide-react";
import { FeatureCards } from "@/components/Features";
import SectionTitle from "@/components/SectionTitle";

const reasons = [
  {
    icon: Zap,
    title: "Lightning fast",
    text: "Deploy AI solutions in minutes, not months. Our optimized infrastructure ensures peak performance.",
  },
  {
    icon: Palette,
    title: "Full customization",
    text: "Tailor every aspect to your brand. Complete control over design, functionality, and user experience.",
  },
  {
    icon: Shield,
    title: "Enterprise security",
    text: "Bank-grade security with end-to-end encryption. Your data and your users are always protected.",
  },
];

export default function WhyChooseUs() {
  return (
    <section id="features" aria-labelledby="why-title" className="page section pb-0!">
      <SectionTitle id="why-title" title="Why choose Phoenix?">
        Built for creators, designed for scale. Experience the perfect blend of power and simplicity.
      </SectionTitle>
      <div className="mt-7">
        <FeatureCards items={reasons} className="md:grid-cols-3" />
      </div>
    </section>
  );
}
