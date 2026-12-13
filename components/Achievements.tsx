import SectionTitle from "@/components/SectionTitle";

const achievements = [
  {
    value: "15+",
    label: "Industry awards",
    text: "Recognized for innovation and excellence in digital solutions.",
  },
  {
    value: "4.9/5",
    label: "Client rating",
    text: "Consistently rated highly by our clients for quality and service.",
  },
  {
    value: "99%",
    label: "Satisfaction rate",
    text: "Our clients recommend us for reliability and results.",
  },
];

export default function Achievements() {
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="page section pb-0!">
      <SectionTitle id="achievements-title" title="Our achievements.">
        Celebrating milestones and recognition earned through dedication and expertise.
      </SectionTitle>
      <ul className="glass mt-7 grid divide-y divide-separator md:grid-cols-3 md:divide-x md:divide-y-0">
        {achievements.map(({ value, label, text }) => (
          <li key={label} className="p-6 sm:p-9">
            <p className="font-display text-display">{value}</p>
            <h3 className="mt-3 text-title-3">{label}</h3>
            <p className="mt-1.5 text-callout text-label-2">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
