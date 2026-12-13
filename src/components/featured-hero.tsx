"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLink } from "./arrow-link";
import { YouTubeEmbed } from "./youtube-embed";
import { formatDate, formatDuration, formatEpisodeNumber } from "@/lib/format";

type Chapter = { id: string; startSeconds: number; title: string };

type HeroEpisode = {
  id: string;
  youtubeId: string;
  slug: string;
  number: number | null;
  title: string;
  blurb: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number;
  publishedAt: Date;
  chapters: Chapter[];
};

/**
 * The latest episode, in the dark band the Figma gives it. Full-bleed so the
 * colour runs edge to edge while the content keeps the page gutter.
 *
 * On this band the accent is ember, not brick: #982F23 on #291E1D is too
 * close to read, so actions and the live dot take the apricot instead.
 */
export function FeaturedHero({ episode }: { episode: HeroEpisode }) {
  const [startSeconds, setStartSeconds] = useState(0);

  const number = formatEpisodeNumber(episode.number);
  const chapters = episode.chapters.slice(0, 5);

  return (
    <section className="bg-dark py-14 md:py-20">
      <div className="shell">
        <div className="label flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-ember">
            <span
              className="lamp-pulse size-1.5 rounded-full bg-ember"
              aria-hidden="true"
            />
            Latest episode
            {number && (
              <>
                <span className="text-rule-dark" aria-hidden="true">
                  /
                </span>
                {number.replace(/^EP\s*/, "")}
              </>
            )}
          </span>
          <span className="text-muted">{formatDate(episode.publishedAt)}</span>
        </div>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <h1 className="max-w-3xl text-title font-display text-cream">
              {episode.title}
            </h1>
            {episode.blurb && (
              <p className="mt-3 max-w-xl text-sm text-muted">{episode.blurb}</p>
            )}
          </div>

          <ArrowLink
            href={`/episodes/${episode.slug}`}
            tone="onDark"
            className="shrink-0"
            icon={
              <span className="mr-2" aria-hidden="true">
                &#9654;
              </span>
            }
          >
            Watch episode
          </ArrowLink>
        </div>

        {/*
          min-w-0 on the tracks: a grid item's min-width is auto, so the
          chapter panel's padding and the longest chapter title were setting
          a floor wider than the column and pushing the whole band past the
          viewport on a phone.
        */}
        <div className="mt-8 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.5fr_1fr] lg:gap-7">
          <YouTubeEmbed
            youtubeId={episode.youtubeId}
            title={episode.title}
            thumbnailUrl={episode.thumbnailUrl}
            durationSeconds={episode.durationSeconds}
            startSeconds={startSeconds}
            priority
          />

          {chapters.length > 0 && (
            <div className="flex flex-col rounded-card border border-rule-dark bg-dark-raised p-7">
              <p className="label text-muted">In this episode</p>
              <h2 className="mt-3 font-display text-[1.9375rem] leading-[1.29] tracking-[-0.04em] text-cream">
                Jump to a chapter
              </h2>

              <ul className="mt-5 space-y-px">
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      onClick={() => setStartSeconds(chapter.startSeconds)}
                      className="group flex w-full items-center gap-4 rounded-panel bg-dark px-4 py-3 text-left transition-colors hover:bg-brick"
                    >
                      <span className="timecode shrink-0 text-[0.6875rem] text-ember transition-colors group-hover:text-cream">
                        {formatDuration(chapter.startSeconds)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-cream">
                        {chapter.title}
                      </span>
                      <span
                        className="shrink-0 text-xs text-muted transition-colors group-hover:text-cream"
                        aria-hidden="true"
                      >
                        ›
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <Link
                href={`/episodes/${episode.slug}`}
                className="label mt-5 inline-flex w-fit items-center gap-2 text-ember transition-colors hover:text-cream"
              >
                Notes and transcript
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
