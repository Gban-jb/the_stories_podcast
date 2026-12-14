"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { site, channels, primaryChannel } from "@/lib/site";
import { homeSections } from "@/lib/sections";
import { ChannelIcon } from "./channel-icon";
import { SectionNav } from "./section-nav";

const nav = [
  { href: "/episodes", label: "Episodes" },
  { href: "/about", label: "About" },
  { href: "/listen", label: "Listen" },
  { href: "/mentorship", label: "Mentorship" },
  { href: "/suggest-a-guest", label: "Suggest a guest" },
  { href: "/sponsor", label: "Sponsor" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  /**
   * The menu remembers which route it was opened on rather than holding a
   * boolean. Navigating anywhere — including via back/forward — changes the
   * pathname, so the menu closes itself with no effect to synchronise.
   */
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const setOpen = (next: boolean) => setOpenedAt(next ? pathname : null);

  /**
   * `past` is the deeper threshold the home page uses to hand the nav over to
   * the section tracker — roughly once the masthead has left. `scrolled` is
   * the shallow one that condenses the bar and brings in the backdrop.
   */
  const [past, setPast] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPast(window.scrollY > window.innerHeight * 0.7);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const onSections = isHome && past;

  /* ---- The playhead -------------------------------------------------
     A single brick bar sits under whichever link you're pointing at and
     glides between them, returning to the current page when the pointer
     leaves. The show is long-form audio; the nav reads like a transport.
     Position is measured rather than guessed, because the labels are set
     in a webfont and their widths only settle once it loads.          */

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });

  const activeIndex = nav.findIndex((item) => pathname.startsWith(item.href));
  // Home matches nothing, so the bar rests out of sight until you point.
  const marked = hovered ?? (activeIndex === -1 ? null : activeIndex);

  const measure = useCallback(() => {
    if (marked === null) return;
    const el = itemRefs.current[marked];
    if (!el) return;
    setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [marked]);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined" || !listRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(listRef.current);
    return () => observer.disconnect();
  }, [measure]);

  useEffect(() => {
    // Lora and Plex Mono swap in after first paint and change the widths.
    document.fonts?.ready.then(measure).catch(() => {});
  }, [measure]);

  /* ---- The mobile sheet --------------------------------------------- */

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedAt(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? "border-b border-rule bg-paper/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <div
        className={`shell flex items-center justify-between gap-6 transition-[height] duration-500 ease-out-soft ${
          scrolled && !open ? "h-16" : "h-20"
        }`}
      >
        <Link
          href="/"
          className="flex items-baseline gap-2.5"
          aria-label={`${site.name} home`}
        >
          <span className="font-display text-2xl leading-none font-semibold tracking-tight text-ink">
            {site.shortName}
          </span>
          {/* The recording lamp: the show is on air, and the dot says so. */}
          <span
            className="lamp-pulse mb-0.5 size-1.5 rounded-full bg-brick"
            aria-hidden="true"
          />
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          {/*
            On the home page the main links hand over to a section tracker
            once you're past the masthead — the page is one long read, so
            where you are in it is more useful than where else you could go.
            The two are stacked in a grid cell and cross-faded so the swap
            doesn't shift anything either side of them.
          */}
          <div className="grid items-center">
            <div
              className={`col-start-1 row-start-1 transition-opacity duration-500 ease-sq ${
                onSections ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
              aria-hidden={onSections}
            >
              <div
                ref={listRef}
                className="relative flex items-center gap-7"
                onMouseLeave={() => setHovered(null)}
              >
            {nav.map((item, i) => {
              const active = i === activeIndex;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  aria-current={active ? "page" : undefined}
                  className={`label py-1 transition-colors duration-300 ${
                    active ? "text-brick" : "text-body hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-[3px] rounded-full bg-brick transition-[transform,width,opacity] duration-[420ms] ease-out-soft"
                  style={{
                    transform: `translateX(${bar.left}px)`,
                    width: `${bar.width}px`,
                    opacity: marked === null ? 0 : 1,
                  }}
                />
              </div>
            </div>

            {isHome && (
              <div
                className={`col-start-1 row-start-1 transition-opacity duration-500 ease-sq ${
                  onSections ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={!onSections}
              >
                <SectionNav sections={homeSections} />
              </div>
            )}
          </div>

          <a
            href={primaryChannel.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Subscribe on ${primaryChannel.label}`}
            className="inline-flex items-center gap-2 rounded-full bg-brick py-2.5 pr-5 pl-4 text-[0.8125rem] font-bold text-paper transition-colors duration-300 hover:bg-brick-deep"
          >
            <ChannelIcon icon={primaryChannel.icon} className="size-4" />
            Subscribe
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="-mr-2 flex size-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span className="relative block h-2.5 w-6" aria-hidden="true">
            <span
              className={`absolute left-0 block h-0.5 w-full rounded-full bg-ink transition-transform duration-300 ease-out-soft ${
                open ? "top-[4px] rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 block h-0.5 w-full rounded-full bg-ink transition-transform duration-300 ease-out-soft ${
                open ? "top-[4px] -rotate-45" : "top-[9px]"
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          // Fills the rest of the viewport so the page never shows through
          // under a short menu; scrolls if the list outgrows it.
          className="shell absolute inset-x-0 top-full h-[calc(100dvh-5rem)] overflow-y-auto border-t border-rule bg-paper pt-2 pb-10 lg:hidden"
        >
          <nav aria-label="Main">
            <ul className="flex flex-col">
              {nav.map((item, i) => {
                const active = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="enters flex items-baseline gap-4 border-b border-rule py-5"
                      style={{
                        animationDuration: "0.45s",
                        animationDelay: `${i * 45}ms`,
                      }}
                    >
                      <span
                        className={`timecode text-[0.625rem] ${
                          active ? "text-brick" : "text-muted"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`font-display text-3xl font-semibold ${
                          active ? "text-brick" : "text-ink"
                        }`}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <a
            href={primaryChannel.href}
            target="_blank"
            rel="noreferrer"
            className="mt-7 flex items-center justify-center gap-2.5 rounded-full bg-brick px-5 py-4 text-sm font-bold text-paper"
          >
            <ChannelIcon icon={primaryChannel.icon} className="size-4" />
            Subscribe on {primaryChannel.label}
          </a>

          <ul className="mt-7 flex items-center gap-3">
            {channels
              .filter((c) => !c.primary)
              .map((c) => (
                <li key={c.id}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={c.label}
                    className="flex size-10 items-center justify-center rounded-full border-2 border-rule-strong text-ink transition-colors hover:border-brick hover:text-brick"
                  >
                    <ChannelIcon icon={c.icon} className="size-4" />
                  </a>
                </li>
              ))}
          </ul>
        </div>
      )}
    </header>
  );
}
