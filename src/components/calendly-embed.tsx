"use client";

import { useEffect, useRef, useState } from "react";
import { mentorship } from "@/lib/site";

/**
 * Calendly's inline widget, loaded only once someone has actually asked to
 * book — same reasoning as the YouTube facade. Their script is ~100KB and
 * sets cookies, so it has no business running for people reading the page.
 *
 * Name and email are prefilled from what they just typed, so the booking
 * screen isn't a second round of the same questions.
 */
export function CalendlyEmbed({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  /**
   * Built by hand rather than with URLSearchParams, which serialises a space
   * as "+". Calendly's widget re-encodes that to %2B and the visitor's name
   * arrives as "Jane+Doe". encodeURIComponent gives %20, which survives.
   */
  const params: Array<[string, string]> = [
    ["hide_gdpr_banner", "1"],
    // Honoured on Calendly's paid plans; harmlessly ignored on the free one.
    ["background_color", "201917"],
    ["text_color", "f2ebe2"],
    ["primary_color", "e8b04b"],
  ];
  if (name) params.unshift(["name", name]);
  if (email) params.unshift(["email", email]);

  const query = params
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
  const href = `${mentorship.calendlyUrl}?${query}`;

  useEffect(() => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://assets.calendly.com/assets/external/widget.js"]',
    );

    function init() {
      const w = window as unknown as {
        Calendly?: { initInlineWidget: (o: { url: string; parentElement: HTMLElement }) => void };
      };
      if (!w.Calendly || !containerRef.current) return;
      containerRef.current.innerHTML = "";
      w.Calendly.initInlineWidget({ url: href, parentElement: containerRef.current });
    }

    if (existing) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    script.onload = init;
    // Blocked by an extension or offline — fall back to the plain link below.
    script.onerror = () => setFailed(true);
    document.body.appendChild(script);
  }, [href]);

  return (
    <div>
      {!failed && (
        <div
          ref={containerRef}
          className="min-h-[640px] w-full border border-ink-edge bg-ink-raised"
        />
      )}

      {/* Always present: the widget can be blocked, and a link always works. */}
      <p className={failed ? "" : "mt-5"}>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="label inline-flex items-center gap-2 border-b border-signal/40 pb-1.5 text-signal transition-colors hover:border-signal"
        >
          {failed ? "Open the booking page" : "Or open it in a new tab"}
          <span aria-hidden="true">↗</span>
        </a>
      </p>
    </div>
  );
}
