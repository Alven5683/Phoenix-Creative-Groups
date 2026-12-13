import { ChartColumn, CloudLightning, Rocket, Settings, ShieldCheck, Users } from "lucide-react";
import { FeatureList } from "@/components/Features";
import SectionTitle from "@/components/SectionTitle";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Security and compliance",
    text: "Enterprise-grade security and compliance for peace of mind.",
  },
  {
    icon: ChartColumn,
    title: "Data-driven insights",
    text: "Unlock actionable insights from your data to drive growth.",
  },
  {
    icon: CloudLightning,
    title: "Scalable infrastructure",
    text: "Cloud-native solutions that grow with your business.",
  },
  {
    icon: Users,
    title: "Customer engagement",
    text: "Personalized experiences to boost customer satisfaction.",
  },
  {
    icon: Settings,
    title: "Automation and efficiency",
    text: "Automate workflows and reduce manual effort.",
  },
  {
    icon: Rocket,
    title: "Rapid innovation",
    text: "Accelerate your digital transformation and stay ahead.",
  },
];

export default function BusinessBenefits() {
  return (
    <section id="benefits" aria-labelledby="benefits-title" className="page section pb-0!">
      <SectionTitle id="benefits-title" title="Business benefits.">
        Discover how our AI solutions deliver measurable value and competitive advantage.
      </SectionTitle>
      <div className="mt-7">
        <FeatureList items={benefits} />
      </div>
    </section>
  );
}
