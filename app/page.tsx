import { Suspense } from "react";
import Achievements from "@/components/Achievements";
import BusinessBenefits from "@/components/BusinessBenefits";
import CallToAction from "@/components/CallToAction";
import Comparison from "@/components/Comparison";
import FAQ from "@/components/FAQ";
import FeaturedWork from "@/components/FeaturedWork";
import Hero from "@/components/Hero";
import Highlights from "@/components/Highlights";
import PriceTeaser from "@/components/PriceTeaser";
import Pricing from "@/components/Pricing";
import Process from "@/components/Process";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import WhyChooseUs from "@/components/WhyChooseUs";

// Served as a static page and refreshed in the background, so new work and testimonials appear within a minute.
export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense>
        <FeaturedWork />
      </Suspense>
      <Highlights />
      <WhyChooseUs />
      <Services />
      <BusinessBenefits />
      <Process />
      <Achievements />
      <Pricing />
      <PriceTeaser />
      <Comparison />
      <Suspense>
        <Testimonials />
      </Suspense>
      <FAQ />
      <CallToAction
        title="Tell us what you’re building."
        text="Share your goals and timeline. Most messages get a reply within one business day."
      />
    </>
  );
}
