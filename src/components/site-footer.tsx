import Link from "next/link";
import { site, channels } from "@/lib/site";
import { ChannelIcon } from "./channel-icon";

/**
 * The dark band that closes the page, per the Figma. It carries no top
 * margin: every section sets its own vertical rhythm, and the band should
 * meet whatever precedes it edge to edge.
 */
export function SiteFooter() {
  return (
    <footer className="bg-dark">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <p className="font-display text-[2.125rem] leading-none tracking-[-0.03em] text-cream">
            {site.shortName}.
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {site.tagline} New episodes {site.cadence}.
          </p>
        </div>

        <nav aria-label="Pages">
          <p className="label text-ember">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              { href: "/episodes", label: "All episodes" },
              { href: "/about", label: "About the show" },
              { href: "/listen", label: "Where to listen" },
              { href: "/mentorship", label: "Mentorship" },
              { href: "/suggest-a-guest", label: "Suggest a guest" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-paper/70 transition-colors hover:text-ember"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Channels">
          <p className="label text-ember">Follow</p>
          <ul className="mt-5 space-y-3 text-sm">
            {channels.map((c) => (
              <li key={c.id}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 text-paper/70 transition-colors hover:text-ember"
                >
                  <ChannelIcon icon={c.icon} className="size-4" />
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="shell flex flex-col gap-3 border-t border-rule-dark py-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="label text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        <p className="label text-muted">Recorded and released on YouTube</p>
      </div>
    </footer>
  );
}
