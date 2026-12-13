import Link from "next/link";

type CallToActionProps = { title: string; text: string; href?: string };

/** The last thing on a page. */
export default function CallToAction({ title, text, href = "/contact" }: CallToActionProps) {
  return (
    <section className="page section">
      <div className="glass grid items-end gap-8 p-7 sm:p-12 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="max-w-[16ch] text-title-1">{title}</h2>
          <p className="mt-4 max-w-xl text-lead text-label-2">{text}</p>
        </div>
        <Link href={href} className="btn btn-filled justify-self-start">
          Start a project
        </Link>
      </div>
    </section>
  );
}
