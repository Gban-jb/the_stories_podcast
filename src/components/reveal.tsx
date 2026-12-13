"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/**
 * Settles its children into place when they first scroll into view.
 *
 * One observer per instance, disconnected the moment it fires — these are
 * entrances, not a state that tracks scrolling, and an observer left attached
 * to every card on the page is work for nothing.
 *
 * Content is visible from the first paint if JavaScript never runs: the start
 * state is applied by the same effect that sets up the observer, so a reader
 * without it sees the page rather than an empty one.
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  /** Milliseconds to hold before settling. Stagger a row by passing i * 80. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Anything already on screen when the page loads should not animate in —
    // it would read as a glitch rather than an entrance.
    const onScreen = el.getBoundingClientRect().top < window.innerHeight;
    if (onScreen) {
      setShown(true);
      return;
    }

    setArmed(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      // Fires a little before the element's edge clears, so the motion has
      // finished by the time it is properly in view.
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`${armed ? "reveal" : ""} ${shown ? "reveal-in" : ""} ${className}`.trim()}
      style={delay && armed && !shown ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
