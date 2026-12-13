import Disclosure from "@/components/Disclosure";

const faqs = [
  {
    question: "What does Phoenix Creative Group do?",
    answer:
      "We design and build custom software, websites, and mobile apps. We also do UI/UX design, cloud integration, and product consulting.",
  },
  {
    question: "How experienced is your team?",
    answer:
      "Our developers, designers, and project managers have years of experience delivering digital products across a range of industries.",
  },
  {
    question: "Do you handle a project from start to finish?",
    answer: "Yes. We cover ideas, design, development, testing, deployment, and support after launch.",
  },
  {
    question: "Can you work with our existing site or systems?",
    answer: "Yes. We can integrate with what you have, improve older code, or pick up a project that’s already under way.",
  },
  {
    question: "Which technologies do you use?",
    answer:
      "React, Next.js, Node.js, Python, Flutter, AWS, Firebase, and MongoDB, among others. We choose based on what your project needs.",
  },
  {
    question: "How do you keep our project confidential?",
    answer: "We’re happy to sign an NDA, and we follow strict data security practices on every project.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="page section pb-0!">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.8fr] lg:gap-12">
        <h2 id="faq-title" className="max-w-[12ch] text-title-1">
          Questions and answers.
        </h2>
        <Disclosure items={faqs} />
      </div>
    </section>
  );
}
