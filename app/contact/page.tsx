import type { Metadata } from "next";
import { CircleCheck, Clock, Mail, MapPin, MessageCircle, MessageSquareText } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import PageIntro from "@/components/PageIntro";
import SectionTitle from "@/components/SectionTitle";
import Steps from "@/components/Steps";
import { plans } from "@/lib/plans";
import { site } from "@/lib/site";
import { getServiceBySlug } from "@/lib/staticServices";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us about your project. Most messages get a reply within one business day.",
};

type ContactPageProps = { searchParams: Promise<{ service?: string | string[]; plan?: string | string[] }> };

const promises = [
  { icon: Clock, title: "Fast response", text: "Most inquiries get a first response within one business day." },
  { icon: CircleCheck, title: "Clear process", text: "You get structured next steps and a practical plan, not generic replies." },
  {
    icon: MessageSquareText,
    title: "Strategic support",
    text: "We align design, development, and growth around your business outcomes.",
  },
];

const nextSteps = [
  { title: "Discovery call", text: "We align on business context, audience, timeline, and project constraints." },
  { title: "Scope and roadmap", text: "You receive a structured plan with deliverables, phases, and a recommended stack." },
  { title: "Execution model", text: "We define communication, milestone reviews, and launch criteria." },
  { title: "Growth follow-through", text: "Optimization after launch and analytics feedback are built into the plan." },
];

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { service, plan } = await searchParams;
  const chosenPlan = plans.find(({ name }) => name === plan);
  const subject = chosenPlan
    ? `${chosenPlan.name} plan`
    : (typeof service === "string" && getServiceBySlug(service)?.title) || "";

  const channels = [
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: MessageCircle, label: "WhatsApp", value: "Send a message", href: site.whatsapp },
    { icon: MapPin, label: "Office", value: site.address },
  ];

  return (
    <>
      <PageIntro
        title="Talk to the team."
        lead="Share your goals, timeline, and priorities. Most messages get a reply within one business day."
      />
      <div className="page grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <ContactForm key={subject} defaultSubject={subject} />

        <div className="space-y-4">
          <section aria-labelledby="channels-title" className="glass p-6 sm:p-7">
            <h2 id="channels-title" className="text-title-3">
              Other ways to reach us
            </h2>
            <ul className="-mb-3 mt-2 divide-y divide-separator">
              {channels.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex gap-4 py-4">
                  <Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-label-2" />
                  <div className="min-w-0 text-callout">
                    <p className="meta">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className="link break-words"
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {value}
                      </a>
                    ) : (
                      <p>{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="promises-title" className="glass p-6 sm:p-7">
            <h2 id="promises-title" className="text-title-3">
              What you can expect
            </h2>
            <ul className="mt-4 space-y-5">
              {promises.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-label-2" />
                  <div className="text-callout">
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-0.5 text-label-2">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="next-title" className="page section">
        <SectionTitle id="next-title" title="What happens after you contact us?">
          We review your goals, scope, and constraints, then schedule a focused conversation. That keeps the proposal
          realistic and in line with your priorities.
        </SectionTitle>
        <div className="mt-7">
          <Steps steps={nextSteps} />
        </div>
      </section>
    </>
  );
}
