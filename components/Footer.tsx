import Link from "next/link";
import Logo from "@/components/Logo";
import { navLinks, site } from "@/lib/site";
import { staticServices } from "@/lib/staticServices";

const elsewhere = [
  { label: "LinkedIn", href: site.social.linkedin },
  { label: "X", href: site.social.x },
  { label: "GitHub", href: site.social.github },
];

// A short list: services have their own column, and the header menu links to every page.
const shown: string[] = ["/about", "/portfolio", "/blog", "/contact"];
const pages = navLinks.filter(({ href }) => shown.includes(href));

const linkClass = "inline-flex min-h-9 items-center text-label-2 transition-colors hover:text-label";

export default function Footer() {
  return (
    <footer className="bar mt-10 border-t border-separator text-callout">
      <div className="page grid gap-x-10 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.7fr_1.2fr_1fr_0.7fr]">
        <div>
          <Link href="/" className="inline-block">
            <Logo className="-ml-1 -mt-2 h-14" />
          </Link>
          <address className="mt-4 max-w-[17rem] not-italic text-label-2">{site.address}</address>
          <p className="mt-3">
            <a href={`mailto:${site.email}`} className="link inline-block break-words py-1">
              {site.email}
            </a>
          </p>
          <p>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="link inline-block py-1">
              Message us on WhatsApp
            </a>
          </p>
        </div>

        <nav aria-label="Services">
          <h2 className="mb-1.5 font-semibold">Services</h2>
          <ul>
            {staticServices.map(({ slug, title }) => (
              <li key={slug}>
                <Link href={`/services/${slug}`} className={linkClass}>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid grid-cols-2 gap-10 sm:col-span-2 lg:contents">
          <nav aria-label="Pages">
            <h2 className="mb-1.5 font-semibold">Explore</h2>
            <ul>
              {pages.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Social media">
            <h2 className="mb-1.5 font-semibold">Follow</h2>
            <ul>
              {elsewhere.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="page pb-8">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-separator pt-6 font-mono text-xs text-label-2">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <p>{site.legal}</p>
        </div>
      </div>
    </footer>
  );
}
