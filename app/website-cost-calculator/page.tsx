import type { Metadata } from "next";
import PageIntro from "@/components/PageIntro";
import Calculator from "./Calculator";

export const metadata: Metadata = {
  title: "Website cost calculator",
  description: "Choose what you need and see an estimated price and timeline for your website.",
};

export default function WebsiteCostCalculatorPage() {
  return (
    <>
      <PageIntro
        title="What will your website cost?"
        lead="Choose what you need. The price updates as you go, and you can send it to us for a written proposal."
      />
      <Calculator />
    </>
  );
}
