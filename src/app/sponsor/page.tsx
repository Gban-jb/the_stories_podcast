import type { Metadata } from "next";
import { site } from "@/lib/site";
import { SponsorForm } from "@/components/sponsor-form";
import { WaveformDivider } from "@/components/waveform-divider";
import { Reveal } from "@/components/reveal";
import { getRuntimeSeries, getShowStats } from "@/lib/episodes";
import { spokenDuration } from "@/lib/format";

export const metadata: Metadata = {
  title: "Sponsor the show",
  description: `Interested in sponsoring ${site.name}? Tell us about you and we'll be in touch.`,
  alternates: { canonical: "/sponsor" },
};

export const revalidate = 3600;

export default async function SponsorPage() {
  const [runtimes, stats] = await Promise.all([
    getRuntimeSeries().catch(() => []),
    getShowStats().catch(() => ({ episodeCount: 0, totalSeconds: 0 })),
  ]);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <Reveal>
          <p className="label text-muted">Sponsorship</p>
          <h1 className="mt-4 max-w-3xl text-title font-display">
            Interested in becoming a sponsor?
          </h1>
          <p className="mt-6 max-w-xl text-lede text-body">
            Fill in the form below and we&apos;ll come back to you with our
            audience numbers and what a sponsorship looks like.
          </p>
        </Reveal>

        {/* The archive is the pitch: these are the only numbers we can state
            without a claim we'd have to back up later. */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal delay={60}>
            <div className="h-full rounded-card bg-dark p-7">
              <p className="label text-ember">Episodes</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-cream">
                {stats.episodeCount}
              </p>
              <p className="mt-3 text-sm text-paper/65">
                Full conversations, filmed and published.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-card border-2 border-rule-strong p-7">
              <p className="label text-muted">Time in the archive</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-ink">
                {spokenDuration(stats.totalSeconds)}
              </p>
              <p className="mt-3 text-sm text-body">
                of listening, and it keeps growing.
              </p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="h-full rounded-card border-2 border-rule-strong p-7">
              <p className="label text-muted">Who watches</p>
              <p className="mt-4 font-display text-[2.25rem] leading-none font-semibold text-ink">
                Students
              </p>
              <p className="mt-3 text-sm text-body">
                and the parents and teachers around them.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <WaveformDivider runtimes={runtimes} className="mt-12" />
        </Reveal>
      </header>

      <section className="shell mt-14 pb-20">
        <Reveal>
          <SponsorForm />
        </Reveal>
      </section>
    </div>
  );
}
