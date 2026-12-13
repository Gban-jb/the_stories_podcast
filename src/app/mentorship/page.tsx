import type { Metadata } from "next";
import { site, mentorship, primaryChannel } from "@/lib/site";
import { MentorshipForm } from "@/components/mentorship-form";
import { WaveformDivider } from "@/components/waveform-divider";
import { Reveal } from "@/components/reveal";
import { getRuntimeSeries, getShowStats } from "@/lib/episodes";

export const metadata: Metadata = {
  title: "Mentorship",
  description: `Book a free ${mentorship.minutes}-minute call with ${site.name} about studying abroad.`,
  alternates: { canonical: "/mentorship" },
};

export const revalidate = 3600;

export default async function MentorshipPage() {
  const [runtimes, stats] = await Promise.all([
    getRuntimeSeries().catch(() => []),
    getShowStats().catch(() => ({ episodeCount: 0, totalSeconds: 0 })),
  ]);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <Reveal>
          <p className="label text-muted">Mentorship</p>
          <h1 className="mt-4 max-w-3xl text-title font-display">
            Looking for mentorship from us?
          </h1>
          <p className="mt-6 max-w-xl text-lede text-body">
            Book a free {mentorship.minutes}-minute call. Tell us where you are
            now, and we&apos;ll go from there.
          </p>
        </Reveal>

        {/* The three facts worth knowing before anyone fills in a form. */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal delay={60}>
            <div className="h-full rounded-card bg-dark p-7">
              <p className="label text-ember">The call</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-cream">
                {mentorship.minutes} min
              </p>
              <p className="mt-3 text-sm text-paper/65">
                Free, by video. No preparation needed.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-card border-2 border-rule-strong p-7">
              <p className="label text-muted">Who you talk to</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-ink">
                Us
              </p>
              <p className="mt-3 text-sm text-body">
                The same people who make the show.
              </p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="h-full rounded-card border-2 border-rule-strong p-7">
              <p className="label text-muted">Behind us</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-ink">
                {stats.episodeCount}
              </p>
              <p className="mt-3 text-sm text-body">
                conversations with students who have done it.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <WaveformDivider runtimes={runtimes} className="mt-12" />
        </Reveal>
      </header>

      <section className="shell mt-14 pb-10">
        <Reveal>
          <MentorshipForm />
        </Reveal>
      </section>

      <section className="shell pb-20">
        <Reveal>
          <p className="text-sm text-muted">
            Rather watch first? Every episode is on{" "}
            <a
              href={primaryChannel.href}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brick underline-offset-4 hover:underline"
            >
              {primaryChannel.label}
            </a>
            .
          </p>
        </Reveal>
      </section>
    </div>
  );
}
