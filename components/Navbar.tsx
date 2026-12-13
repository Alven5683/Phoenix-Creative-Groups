"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks, site } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  // Remembering where the menu was opened closes it automatically after any navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // The home page hero has its own menu button, which opens this menu.
  useEffect(() => {
    const openMenu = () => {
      setOpenOn(pathname);
      requestAnimationFrame(() => menuButton.current?.focus());
    };
    window.addEventListener("open-menu", openMenu);
    return () => window.removeEventListener("open-menu", openMenu);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpenOn(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header data-open={open} className="site-header sticky top-0 z-40">
      {open && <div aria-hidden="true" className="fixed inset-0 bg-black/50 lg:hidden" onClick={() => setOpenOn(null)} />}
      <div className={`bar relative border-b border-separator ${open ? "bg-popover!" : ""}`}>
        <nav aria-label="Main" className="page flex h-16 items-center justify-between gap-1 sm:gap-3">
          <Link href="/" className="flex min-h-11 items-center">
            <Logo className="-ml-1 h-9 sm:h-11 lg:h-10 xl:h-11" />
          </Link>

          <ul className="hidden items-center lg:flex xl:gap-1">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  className="flex min-h-9 items-center whitespace-nowrap rounded-full px-2.5 text-callout font-medium text-label-2 transition-colors hover:bg-fill hover:text-label aria-[current=page]:bg-fill-strong aria-[current=page]:text-label"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link href="/contact" className="btn btn-filled min-h-10! whitespace-nowrap px-3! text-callout! max-[374px]:hidden! sm:px-4.5!">
              Start a project
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-fill lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </nav>

        {open && (
          <div id="mobile-menu" className="menu max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-separator px-2 py-3 lg:hidden">
            <ul>
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isCurrent(href) ? "page" : undefined}
                    onClick={() => setOpenOn(null)}
                    className="block rounded-2xl px-4 py-2.5 font-display text-title-2 aria-[current=page]:bg-fill"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <a href={`mailto:${site.email}`} className="mt-1 block break-words px-4 py-3 text-callout text-label-2">
              {site.email}
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
