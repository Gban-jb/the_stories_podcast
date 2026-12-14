import Link from "next/link";
import { site, channels } from "@/lib/site";
import { ChannelIcon } from "./channel-icon";

/**
 * The dark band that closes the page. It carries no top margin: every section
 * sets its own vertical rhythm, and the band should meet whatever precedes it
 * edge to edge.
 *
 * The links are grouped by what the reader wants to do rather than listed
 * alphabetically — things to read on one side, things to take part in on the
 * other. The grouping is the only structure here doing any work, so nothing
 * else in the band competes with it.
 */

const groups = [
  {
    heading: "Explore",
    links: [
      { href: "/episodes", label: "All episodes" },
      { href: "/about", label: "About the show" },
      { href: "/listen", label: "Where to listen" },
    ],
  },
  {
    heading: "Take part",
    links: [
      { href: "/mentorship", label: "Book a mentorship call" },
      { href: "/suggest-a-guest", label: "Suggest a guest" },
      { href: "/sponsor", label: "Sponsor the show" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-dark">
      <div className="shell relative z-10 grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <p className="font-display text-[2.125rem] leading-none font-semibold tracking-[-0.03em] text-cream">
            {site.shortName}.
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
            {site.tagline}
          </p>
        </div>

        {groups.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <p className="label text-ember">{group.heading}</p>
            <ul className="mt-5 space-y-3.5 text-sm">
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group inline-block">
                    <span className="font-medium text-paper/85 transition-colors duration-300 group-hover:text-cream">
                      {l.label}
                    </span>
                    {/* The same bar as the header's playhead, wiping in. */}
                    <span
                      aria-hidden="true"
                      className="mt-1 block h-0.5 origin-left scale-x-0 rounded-full bg-ember transition-transform duration-300 ease-out-soft group-hover:scale-x-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="shell relative z-10 flex flex-col gap-6 border-t border-rule-dark py-7 sm:flex-row sm:items-center sm:justify-between">
        <ul className="flex items-center gap-2.5">
          {channels.map((c) => (
            <li key={c.id}>
              <a
                href={c.href}
                target="_blank"
                rel="noreferrer"
                aria-label={c.label}
                className="flex size-9 items-center justify-center rounded-full border-2 border-rule-dark text-paper/80 transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-dark"
              >
                <ChannelIcon icon={c.icon} className="size-4" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
          <p className="label text-muted">
            © {new Date().getFullYear()} {site.name}
          </p>
          <a
            href="#main"
            className="label text-muted transition-colors duration-300 hover:text-ember"
          >
            Back to top &#8593;
          </a>
        </div>
      </div>

      {/*
        The closing title card. The show is filmed, and a film ends on its
        name held a beat too long — so the name sits across the floor of the
        page, cropped by the edge.

        It stays in normal flow rather than being positioned over the band,
        so it can never sit on top of the links. The crop is the viewBox: the
        baseline is at y=100 but the box ends at 78, which takes the bottom
        off the letters. textLength makes the line span the full width at
        every viewport instead of relying on a guessed font size, and the
        aspect ratio is left alone so the glyphs are never stretched.
      */}
      <svg
        viewBox="0 0 1000 78"
        className="pointer-events-none mt-2 block aspect-1000/78 w-full overflow-hidden select-none"
        aria-hidden="true"
      >
        <text
          x="12"
          y="100"
          textLength="976"
          lengthAdjust="spacingAndGlyphs"
          fontSize="100"
          className="fill-cream/[0.05] font-display"
        >
          {site.name.toUpperCase()}
        </text>
      </svg>
    </footer>
  );
}
