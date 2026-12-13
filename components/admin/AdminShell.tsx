"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import {
  Briefcase,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Receipt,
  Settings,
  Tag,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { messageFrom, sendJson } from "@/lib/submit";

const groups = [
  {
    label: null,
    links: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutGrid }],
  },
  {
    label: "Inbox",
    links: [
      { href: "/admin/requests/contact", label: "Messages", icon: Mail },
      { href: "/admin/dashboard/requests", label: "Proposal requests", icon: Receipt },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/blog", label: "Blog", icon: FileText },
      { href: "/admin/categories", label: "Categories", icon: Tag },
      { href: "/admin/authors", label: "Authors", icon: Users },
      { href: "/admin/portfolio", label: "Portfolio", icon: Briefcase },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
    ],
  },
  {
    label: null,
    links: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

const rowClass = "flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-callout";

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);

  if (pathname === "/admin/login") return <main>{children}</main>;

  const open = openOn === pathname;
  const isCurrent = (href: string) => {
    if (href === "/admin/dashboard") return pathname === href;
    if (href === "/admin/portfolio") return pathname.startsWith(href); // also covers /admin/portfolio-upload
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function signOut() {
    try {
      await sendJson("/api/admin/logout", "POST");
      // A full page load also clears any admin pages the router has cached.
      window.location.assign("/admin/login");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
      <header className="bar sticky top-0 z-30 flex h-14 items-center justify-between border-b border-separator px-5 md:hidden">
        <Logo className="-ml-1 h-9" />
        <div className="-mr-2.5 flex">
          <ThemeToggle />
          <button
            type="button"
            className="flex size-11 items-center justify-center"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="admin-sidebar"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <aside
        id="admin-sidebar"
        className={`${open ? "flex" : "hidden"} fixed inset-x-0 bottom-0 top-14 z-20 flex-col overflow-y-auto bg-popover p-3 md:bg-surface md:sticky md:top-0 md:flex md:h-dvh md:border-r md:border-separator`}
      >
        <div className="hidden items-center justify-between pb-4 pl-2 pt-2 md:flex">
          <Logo className="h-10" />
          <ThemeToggle />
        </div>
        <nav aria-label="Admin" className="space-y-5">
          {groups.map(({ label, links }) => (
            <div key={links[0].href}>
              {label && <h2 className="meta px-3 pb-1">{label}</h2>}
              <ul className="space-y-0.5">
                {links.map(({ href, label: name, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isCurrent(href) ? "page" : undefined}
                      className={`${rowClass} ${isCurrent(href) ? "bg-fill-strong font-medium" : "hover:bg-fill"}`}
                    >
                      <Icon size={18} aria-hidden="true" />
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-auto space-y-0.5 pt-6">
          <Link href="/" className={`${rowClass} hover:bg-fill`}>
            <ExternalLink size={18} aria-hidden="true" className="text-label-2" />
            View website
          </Link>
          <button type="button" onClick={signOut} className={`${rowClass} hover:bg-fill`}>
            <LogOut size={18} aria-hidden="true" className="text-label-2" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 sm:px-8 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
