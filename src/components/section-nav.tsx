"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SectionLink } from "@/lib/sections";

/**
 * The section tracker that replaces the main nav once you're into the page.
 *
 * The filled pill behind the current label is one element that slides and
 * resizes between the links rather than five that fade — measured from the
 * DOM, because the labels are webfont-set and their widths aren't known
 * until Plex Mono has loaded.
 *
 * Which section is current is decided by whichever one's top has most
 * recently crossed a reading line a third of the way down the viewport.
 * That's steadier than picking the most-intersecting section, which flickers
 * when a short section sits next to a tall one.
 */
export function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight / 3;
      let current = 0;
      sections.forEach((section, i) => {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const measure = useCallback(() => {
    const el = itemRefs.current[active];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [active]);

  useEffect(() => {
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    if (typeof ResizeObserver === "undefined" || !listRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(listRef.current);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <nav aria-label="Sections" className="rounded-full border border-rule p-1">
      <div ref={listRef} className="relative flex items-center">
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-0 rounded-full bg-ink transition-[transform,width] duration-500 ease-sq"
          style={{
            transform: `translateX(${pill.left}px)`,
            width: `${pill.width}px`,
          }}
        />
        {sections.map((section, i) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            aria-current={i === active ? "true" : undefined}
            className={`label relative z-10 rounded-full px-4 py-2 transition-colors duration-300 ease-sq ${
              i === active ? "text-paper" : "text-body hover:text-ink"
            }`}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
