import type { Metadata } from "next";
import { site, channels } from "@/lib/site";
import { getShowStats, getRuntimeSeries } from "@/lib/episodes";
import { WaveformDivider } from "@/components/waveform-divider";
import { ChannelIcon } from "@/components/channel-icon";
import { spokenDuration, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "About",
  description: `How ${site.name} gets made, and who makes it.`,
};

export const revalidate = 3600;

export default async function AboutPage() {
  const [stats, runtimes] = await Promise.all([
    getShowStats().catch(() => null),
    getRuntimeSeries().catch(() => []),
  ]);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <p className="label text-muted">About</p>
        <h1 className="mt-4 max-w-3xl text-title font-display">
          {site.tagline}
        </h1>
        <WaveformDivider runtimes={runtimes} className="mt-10" />
      </header>

      <section className="shell mt-16 grid gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
        <div>
          <h2 className="label text-muted">What it is</h2>
        </div>
        <div className="space-y-5 text-lede text-body">
          <p>{site.description}</p>
          <p className="text-base text-body">
            Each episode is one person telling one story from start to finish. We
            record long and cut little, because the parts people usually edit out
            — the pause before a hard sentence, the correction, the second
            attempt at a memory — are usually the parts that matter.
          </p>
          <p className="text-base text-body">
            Chapters mark the turns in a story, so an hour-long episode is
            something you can leave and come back to.
          </p>
        </div>
      </section>

      {stats && stats.episodeCount > 0 && (
        <section className="shell mt-24">
          <dl className="grid gap-px border border-rule bg-rule sm:grid-cols-3">
            {[
              { label: "Episodes", value: String(stats.episodeCount) },
              { label: "Total runtime", value: spokenDuration(stats.totalSeconds) },
              {
                label: "Most recent",
                value: stats.latestPublishedAt
                  ? formatDate(stats.latestPublishedAt)
                  : "—",
              },
            ].map((item) => (
              <div key={item.label} className="bg-paper p-7">
                <dt className="label text-muted">{item.label}</dt>
                <dd className="mt-3 font-display text-3xl text-brick">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="shell mt-24 grid gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
        <div>
          <h2 className="label text-muted">Be on it</h2>
        </div>
        <div>
          <p className="max-w-prose text-lede text-body">
            If you have a story you&apos;ve been carrying and you&apos;d like to
            tell it once, properly, get in touch on any of these.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {channels.map((c) => (
              <li key={c.id}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="label inline-flex items-center gap-2 rounded-full border-2 border-rule-strong px-5 py-3 text-ink transition-colors duration-300 ease-sq hover:border-brick hover:bg-brick hover:text-paper"
                >
                  <ChannelIcon icon={c.icon} className="size-4" />
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
