"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Logo from "@/components/Logo";
import { navLinks, site } from "@/lib/site";
import styles from "./hero.module.css";
import type { GlassScene } from "./scene";

type GlassHeroProps = {
  facts: string[];
  services: { slug: string; title: string; text: string }[];
};

/** The cuts for the still version, drawn on a 100 by 100 square that stretches to fit the panel. */
const STILL_CELLS = [
  "0,0 22,0 38.5,72 34,100 0,100",
  "22,0 51.5,0 48,62 38.5,72",
  "51.5,0 84,0 71.6,49 48,62",
  "38.5,72 48,62 71.6,49 86.5,100 34,100",
  "84,0 100,0 100,100 86.5,100 71.6,49",
];

/**
 * A full-screen hero printed on pieces of glass. This HTML is the real content. When 3D is available it's copied onto
 * the glass and stays on top, invisible, so text can be selected and links work. Otherwise it's simply shown.
 */
export default function GlassHero({ facts, services }: GlassHeroProps) {
  // "waiting" shows nothing for a moment, so the still version doesn't flash before the glass arrives.
  const [look, setLook] = useState<"waiting" | "glass" | "still">("waiting");
  const [view, setView] = useState<"home" | "services">("home");
  const [menuInView, setMenuInView] = useState(true);

  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const scene = useRef<GlassScene | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;

    async function start() {
      const [{ createGlassScene }] = await Promise.all([import("./scene"), document.fonts.ready]);
      if (cancelled) return;
      scene.current = createGlassScene({
        section: section.current!,
        canvas: canvas.current!,
        page: page.current!,
        nav: nav.current!,
        panel: panel.current!,
        back: back.current!,
        onLost: () => {
          scene.current = null;
          setView("home");
          setLook("still");
        },
      });
      setLook(scene.current ? "glass" : "still");
    }
    start().catch((error) => {
      console.error("[hero]", error);
      if (!cancelled) setLook("still");
    });

    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // The site's own header takes over once this menu has scrolled away.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setMenuInView(entry.isIntersecting), { threshold: 0 });
    observer.observe(section.current!.querySelector("[data-menu-line]")!);
    return () => observer.disconnect();
  }, []);

  function openServices() {
    scene.current?.shatter();
    setView("services");
    requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
  }

  function goBack() {
    scene.current?.restore();
    setView("home");
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  const atHome = view === "home";

  return (
    <section
      ref={section}
      aria-label="Introduction"
      data-theme="dark"
      data-look={look}
      data-view={view}
      data-hero-menu={menuInView ? "visible" : "hidden"}
      className={styles.hero}
      onKeyDown={(event) => event.key === "Escape" && !atHome && goBack()}
    >
      <span data-menu-line aria-hidden="true" className={styles.menuLine} />
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />

      <div ref={page} className={styles.page} inert={!atHome}>
        <nav ref={nav} aria-label="Main" className={styles.nav}>
          {/* Named here: the glass draws the logo, so the one in the page is hidden. */}
          <Link href="/" aria-label={site.name} className={styles.brand}>
            <Logo aria-hidden="true" data-print="drawing" className={styles.logo} />
          </Link>
          <ul className={styles.links}>
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} aria-current={href === "/" ? "page" : undefined}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contact" className={styles.navAction}>
            Start a project
          </Link>
          <button
            type="button"
            data-print="box"
            className={styles.menuButton}
            onClick={() => window.dispatchEvent(new Event("open-menu"))}
          >
            Menu
          </button>
        </nav>

        <div ref={panel} className={styles.panel}>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.still}>
            <defs>
              <linearGradient id="still-glass" x1="0" y1="0" x2="0.7" y2="1">
                <stop offset="0" stopColor="#3a3a42" />
                <stop offset="0.4" stopColor="#1d1d22" />
                <stop offset="1" stopColor="#121215" />
              </linearGradient>
            </defs>
            {STILL_CELLS.map((points) => (
              <g key={points}>
                <polygon points={points} className={styles.stillRim} />
                <polygon points={points} className={styles.stillGap} />
              </g>
            ))}
          </svg>
          <Logo variant="icon" aria-hidden="true" data-print="drawing" data-fade className={styles.phoenix} />
          <p className={styles.eyebrow}>AI agents, web, and apps</p>
          <h1 data-gradient data-cut="through" className={styles.title}>
            We build digital brands that scale.
          </h1>
          <p className={styles.lead}>
            Strategy, design, and development for teams that want a better website and more from the people who visit it.
          </p>
          <div data-cut="below" className={styles.actions}>
            <Link href="/contact" data-print="box" className={styles.pill}>
              Start a project
            </Link>
            <Link href="/portfolio" data-underline className={styles.textLink}>
              See our work
            </Link>
            <button ref={opener} type="button" data-underline className={styles.textLink} onClick={openServices}>
              What we do →
            </button>
          </div>
          <ul data-cut="above" className={styles.facts}>
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
      </div>

      <button ref={back} type="button" className={styles.back} inert={atHome} onClick={goBack}>
        ← Back
      </button>
      <div className={styles.services} inert={atHome}>
        <div className={styles.column}>
          <h2>What we do, in {services.length} parts.</h2>
          {services.map(({ slug, title, text }, index) => (
            <p key={slug} style={{ "--order": index } as CSSProperties}>
              <Link href={`/services/${slug}`}>{title}</Link> — {text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
