import Link from "next/link";
import { site, channels, mentorship } from "@/lib/site";
import {
  getFeaturedEpisodeWithChapters,
  getLatestEpisodes,
  getRuntimeSeries,
  getShowStats,
} from "@/lib/episodes";
import { Masthead } from "@/components/masthead";
import { FeaturedHero } from "@/components/featured-hero";
import { EpisodeCard } from "@/components/episode-card";
import { WaveformDivider } from "@/components/waveform-divider";
import { SubscribeForm } from "@/components/subscribe-form";
import { ChannelIcon } from "@/components/channel-icon";
import { SectionLabel } from "@/components/section-label";
import { NoEpisodes } from "@/components/empty-state";
import { spokenDuration } from "@/lib/format";

/** Episodes change when a sync runs, not per request. */
export const revalidate = 600;

export default async function HomePage() {
  const [featured, latest, runtimes, stats] = await Promise.all([
    getFeaturedEpisodeWithChapters(),
    getLatestEpisodes(7),
    getRuntimeSeries(),
    getShowStats(),
  ]);

  if (!featured) return <NoEpisodes />;

  // The hero already carries the featured episode; don't repeat it in the grid.
  const rest = latest.filter((e) => e.id !== featured.id).slice(0, 6);

  return (
    <>
      <Masthead runtimes={runtimes} />
      <FeaturedHero episode={featured} />

      {/* --- 01 The archive --- */}
      <section className="py-20 md:py-28">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="01">The archive</SectionLabel>
              <h2 className="mt-4 text-title font-display">More stories</h2>
              <p className="mt-3 text-sm text-muted">
                {stats.episodeCount} stories &middot;{" "}
                {spokenDuration(stats.totalSeconds)} of listening
              </p>
            </div>
            <Link
              href="/episodes"
              className="inline-flex items-center gap-2 rounded-[5px] border border-rule-strong px-4 py-3 text-[0.8125rem] font-medium text-ink transition-colors hover:border-brick hover:text-brick"
            >
              Browse all episodes
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          {/* One bar per episode, height = its runtime. The rule is the data. */}
          <WaveformDivider runtimes={runtimes} className="mt-10" />

          <div className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((episode, i) => (
              <EpisodeCard key={episode.id} episode={episode} priority={i < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* --- 02 The premise --- */}
      <section className="bg-blush py-20 md:py-24">
        <div className="shell grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
          <div>
            <SectionLabel index="02">The premise</SectionLabel>
            <h2 className="mt-5 text-title font-display">
              One person. One story.
              <br />
              <span className="italic text-brick">No interruptions.</span>
            </h2>
          </div>
          <div className="md:pt-12">
            <p className="font-semibold text-ink">
              Long-form conversations, filmed and released on YouTube every{" "}
              {site.cadence.replace(/s$/, "")}.
            </p>
            <p className="mt-4 max-w-lg text-body">
              Every episode is a single conversation, cut as little as we can
              manage. Chapters mark where the story turns, so you can leave and
              come back without losing your place.
            </p>
            <Link
              href="/about"
              className="label mt-7 inline-flex items-center gap-2 text-brick transition-colors hover:text-brick-deep"
            >
              How it gets made
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* --- 03 Follow along --- */}
      <section className="py-20 md:py-24">
        <div className="shell">
          <SectionLabel index="03">Follow along</SectionLabel>
          <h2 className="mt-5 text-title font-display">Find us on YouTube</h2>
          <p className="mt-3 max-w-xl text-body">
            Watch full episodes on YouTube. Find clips, updates, and
            conversations elsewhere.
          </p>

          <ul className="mt-9 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {channels.map((channel) => (
              <li key={channel.id}>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex items-center justify-between gap-3 rounded-[5px] border px-4 py-3.5 transition-colors ${
                    channel.primary
                      ? "border-brick/35 bg-brick/5 text-brick hover:bg-brick/10"
                      : "border-rule-strong text-ink hover:border-brick hover:text-brick"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ChannelIcon icon={channel.icon} className="size-4 shrink-0" />
                    <span className="truncate text-[0.8125rem] font-medium">
                      {channel.label}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-xs text-muted transition-colors group-hover:text-brick"
                    aria-hidden="true"
                  >
                    &#8599;
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --- 04 Mentorship --- */}
      <section className="bg-blush py-20 md:py-24">
        <div className="shell grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <SectionLabel index="04">For listeners</SectionLabel>
            <h2 className="mt-5 text-title font-display">
              Looking for
              <br />
              mentorship?
            </h2>
            <p className="mt-6 max-w-md text-body">
              Book a free {mentorship.minutes}-minute call. Tell us where you
              are now and what you&apos;re aiming for, and we&apos;ll go from
              there.
            </p>
            <Link
              href="/mentorship"
              className="mt-8 inline-flex items-center gap-2 rounded-[5px] bg-brick px-5 py-3.5 text-[0.8125rem] font-semibold text-paper transition-colors hover:bg-brick-deep"
            >
              Book a free call
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <ul className="space-y-5 lg:pt-20">
            {[
              "Undergraduate, graduate, or PhD",
              "Engineering, medicine, computer science, business, agriculture, and more",
              "Straight answers about where you actually stand",
            ].map((item, i) => (
              <li key={item} className="flex gap-4 text-body">
                <span className="timecode shrink-0 pt-0.5 text-xs text-brick">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --- 05 By email --- */}
      <section className="bg-brick py-20 md:py-24">
        <div className="shell grid gap-10 md:grid-cols-[1fr_1fr] md:gap-20">
          <div>
            <SectionLabel index="05" tone="cream">
              By email
            </SectionLabel>
            <h2 className="mt-5 text-title font-display text-cream">
              A note when a new one lands.
            </h2>
            <p className="mt-5 max-w-sm text-paper/75">
              One short email each {site.cadence.replace(/s$/, "")} episode,
              with the story behind the story.
            </p>
          </div>
          <div className="md:pt-12">
            <SubscribeForm source="home" tone="brick" />
          </div>
        </div>
      </section>
    </>
  );
}
