import { channels, mentorship, primaryChannel } from "@/lib/site";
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
import { Reveal } from "@/components/reveal";
import { ArrowLink } from "@/components/arrow-link";
import { NoEpisodes } from "@/components/empty-state";
import { spokenDuration } from "@/lib/format";

/** Episodes change when a sync runs, not per request. */
export const revalidate = 600;

/*
 * The section ids below are the other half of `homeSections`, which the
 * header reads to build its section tracker. Keep the two in step.
 */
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
      <section id="archive" className="scroll-mt-32 py-20 md:py-28">
        <div className="shell">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="01">The archive</SectionLabel>
              <h2 className="mt-4 text-title font-display">More stories</h2>
              <p className="mt-3 text-sm text-muted">
                {stats.episodeCount} stories &middot;{" "}
                {spokenDuration(stats.totalSeconds)} of listening
              </p>
            </div>
            <ArrowLink href="/episodes" tone="outline">
              Browse all episodes
            </ArrowLink>
          </Reveal>

          {/* One bar per episode, height = its runtime. The rule is the data. */}
          <Reveal delay={80}>
            <WaveformDivider runtimes={runtimes} className="mt-10" />
          </Reveal>

          <div className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((episode, i) => (
              <Reveal key={episode.id} delay={(i % 3) * 90}>
                <EpisodeCard episode={episode} priority={i < 3} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --- 02 The premise, as a bento --- */}
      <section id="premise" className="scroll-mt-32 bg-blush py-20 md:py-24">
        <div className="shell">
          <Reveal>
            <SectionLabel index="02">The premise</SectionLabel>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Reveal className="md:col-span-2" delay={60}>
              <div className="h-full rounded-card bg-paper p-8 md:p-11">
                <h2 className="text-title font-display">
                  One person. One story.
                  <br />
                  <span className="italic text-brick">No interruptions.</span>
                </h2>
                <p className="mt-6 max-w-lg text-body">
                  Every episode is a single conversation, cut as little as we
                  can manage. Chapters mark where the story turns, so you can
                  leave and come back without losing your place.
                </p>
                <div className="mt-8">
                  <ArrowLink href="/about" tone="outline">
                    How it gets made
                  </ArrowLink>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4">
              <Reveal delay={140}>
                <div className="h-full rounded-card bg-dark p-8">
                  <span className="flex items-center gap-2.5">
                    <span
                      className="lamp-pulse size-2 rounded-full bg-ember"
                      aria-hidden="true"
                    />
                    <span className="label text-ember">Where to watch</span>
                  </span>
                  <p className="mt-5 font-display text-[2.5rem] leading-none font-semibold text-cream">
                    {primaryChannel.label}
                  </p>
                  <p className="mt-4 text-sm text-paper/65">
                    Every episode, filmed, in full.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={200}>
                <div className="h-full rounded-card border-2 border-rule-strong p-8">
                  <span className="label text-muted">In the archive</span>
                  <p className="mt-5 font-display text-[2.5rem] leading-none font-semibold text-ink">
                    {stats.episodeCount}
                  </p>
                  <p className="mt-4 text-sm text-body">
                    stories, {spokenDuration(stats.totalSeconds)} of listening.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* --- 03 Follow along --- */}
      <section id="follow" className="scroll-mt-32 py-20 md:py-24">
        <div className="shell">
          <Reveal>
            <SectionLabel index="03">Follow along</SectionLabel>
            <h2 className="mt-5 text-title font-display">Find us on YouTube</h2>
            <p className="mt-3 max-w-xl text-body">
              Watch full episodes on YouTube. Find clips, updates, and
              conversations elsewhere.
            </p>
          </Reveal>

          <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {channels.map((channel, i) => (
              <Reveal as="li" key={channel.id} delay={i * 70}>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex h-full items-center justify-between gap-3 rounded-panel border-2 px-5 py-4 transition-colors duration-300 ease-sq ${
                    channel.primary
                      ? "border-brick bg-brick text-paper hover:bg-brick-deep"
                      : "border-rule-strong text-ink hover:border-brick hover:text-brick"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ChannelIcon icon={channel.icon} className="size-4 shrink-0" />
                    <span className="truncate text-[0.8125rem] font-bold">
                      {channel.label}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-xs transition-transform duration-300 ease-sq group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    &#8599;
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* --- 04 Mentorship --- */}
      <section id="mentorship" className="scroll-mt-32 bg-blush py-20 md:py-24">
        <div className="shell">
          <Reveal>
            <SectionLabel index="04">For listeners</SectionLabel>
          </Reveal>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Reveal delay={60}>
              <div className="h-full rounded-card bg-dark p-8 md:p-11">
                <h2 className="text-title font-display text-cream">
                  Looking for mentorship?
                </h2>
                <p className="mt-6 max-w-md text-paper/70">
                  Book a free {mentorship.minutes}-minute call. Tell us where
                  you are now and what you&apos;re aiming for, and we&apos;ll
                  go from there.
                </p>
                <div className="mt-8">
                  <ArrowLink href="/mentorship" tone="onDark">
                    Book a free call
                  </ArrowLink>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4">
              {[
                "Undergraduate, graduate, or PhD",
                "Engineering, medicine, computer science, business, agriculture, and more",
                "Straight answers about where you actually stand",
              ].map((item, i) => (
                <Reveal key={item} delay={130 + i * 70}>
                  <div className="flex h-full gap-4 rounded-panel bg-paper p-6">
                    <span className="timecode shrink-0 pt-0.5 text-xs font-bold text-brick">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-body">{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- 05 By email --- */}
      <section id="newsletter" className="scroll-mt-32 bg-brick py-20 md:py-24">
        <div className="shell grid gap-10 md:grid-cols-[1fr_1fr] md:gap-20">
          <Reveal>
            <SectionLabel index="05" tone="cream">
              By email
            </SectionLabel>
            <h2 className="mt-5 text-title font-display text-cream">
              A note when a new one lands.
            </h2>
            <p className="mt-5 max-w-sm text-paper/75">
              One short email each time an episode goes up, with the story
              behind the story.
            </p>
          </Reveal>
          <Reveal className="md:pt-12" delay={80}>
            <SubscribeForm source="home" tone="brick" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
