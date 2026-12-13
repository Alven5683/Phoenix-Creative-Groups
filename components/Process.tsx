import Steps from "@/components/Steps";

const steps = [
  {
    title: "Discovery call",
    text: "We learn about your business, your audience, your timeline, and what’s getting in the way today.",
  },
  {
    title: "Scope and roadmap",
    text: "You get a written plan with deliverables, phases, and a recommended stack, so the scope is never vague.",
  },
  {
    title: "Design and build",
    text: "Work ships in milestones you can review. One project manager keeps you up to date from start to finish.",
  },
  {
    title: "Launch and improve",
    text: "After launch we watch how people use the site and keep improving it. The source code is yours.",
  },
];

export default function Process() {
  return (
    <section aria-labelledby="process-title" className="page section pb-0!">
      <h2 id="process-title" className="text-title-1">
        Four steps from first call to launch.
      </h2>
      <div className="mt-7">
        <Steps steps={steps} />
      </div>
    </section>
  );
}
