"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";

type SiteChromeProps = { header: ReactNode; footer: ReactNode; children: ReactNode };

/** The admin area has its own sidebar, so the public navigation and footer stay out of it. */
export default function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const isAdmin = usePathname().startsWith("/admin");

  return (
    <>
      {isAdmin ? (
        children
      ) : (
        <>
          <a
            href="#main"
            className="btn btn-filled fixed left-4 top-3 z-50 -translate-y-20 focus:translate-y-0"
          >
            Skip to content
          </a>
          {header}
          <main id="main" className="min-h-[70dvh]">
            {children}
          </main>
          {footer}
        </>
      )}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: "999px",
            border: "1px solid var(--edge)",
            background: "var(--popover)",
            color: "var(--label)",
            padding: "0.625rem 1.125rem",
            fontSize: "0.9375rem",
          },
        }}
      />
    </>
  );
}
