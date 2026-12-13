import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { MIN_EPISODES_PER_TOPIC } from "./topics";

/** Cards and lists never need the transcript; it's the largest column by far. */
const cardSelect = {
  id: true,
  youtubeId: true,
  slug: true,
  number: true,
  title: true,
  blurb: true,
  thumbnailUrl: true,
  durationSeconds: true,
  publishedAt: true,
  viewCount: true,
  featured: true,
} satisfies Prisma.EpisodeSelect;

export type EpisodeCard = Prisma.EpisodeGetPayload<{ select: typeof cardSelect }>;

const visible: Prisma.EpisodeWhereInput = { status: "PUBLISHED" };

export async function getLatestEpisodes(take = 6): Promise<EpisodeCard[]> {
  return db.episode.findMany({
    where: visible,
    orderBy: { publishedAt: "desc" },
    take,
    select: cardSelect,
  });
}

/**
 * The hero episode: whichever one is flagged featured, else the newest. Falls
 * back rather than rendering an empty hero on a fresh install.
 */
export async function getFeaturedEpisode(): Promise<EpisodeCard | null> {
  const flagged = await db.episode.findFirst({
    where: { ...visible, featured: true },
    orderBy: { publishedAt: "desc" },
    select: cardSelect,
  });
  if (flagged) return flagged;
  return db.episode.findFirst({
    where: visible,
    orderBy: { publishedAt: "desc" },
    select: cardSelect,
  });
}

export async function getEpisodeBySlug(slug: string) {
  return db.episode.findFirst({
    where: { slug, ...visible },
    include: {
      chapters: { orderBy: { startSeconds: "asc" } },
      tags: { orderBy: { name: "asc" } },
      guests: true,
    },
  });
}

export type EpisodeDetail = NonNullable<
  Awaited<ReturnType<typeof getEpisodeBySlug>>
>;

export type SearchOptions = {
  query?: string;
  tag?: string;
  page?: number;
  perPage?: number;
  /** "newest" | "oldest" | "longest" */
  sort?: string;
};

export async function searchEpisodes(options: SearchOptions = {}) {
  const perPage = Math.min(Math.max(options.perPage ?? 12, 1), 48);
  const page = Math.max(options.page ?? 1, 1);
  const q = options.query?.trim();
  // Cap the term count so a pasted paragraph can't build a huge query.
  const terms = q ? q.split(/\s+/).filter(Boolean).slice(0, 8) : [];

  const where: Prisma.EpisodeWhereInput = {
    ...visible,
    ...(options.tag ? { tags: { some: { slug: options.tag } } } : {}),
    /**
     * Every word has to land somewhere, but not all in the same field — so
     * "korea scholarship" finds the episode whose title says Korea and whose
     * notes say scholarship. Matching the whole phrase, as this used to,
     * meant any two-word search returned nothing.
     */
    ...(terms.length
      ? {
          AND: terms.map((term) => ({
            OR: [
              { title: { contains: term, mode: "insensitive" as const } },
              { blurb: { contains: term, mode: "insensitive" as const } },
              { description: { contains: term, mode: "insensitive" as const } },
              { transcript: { contains: term, mode: "insensitive" as const } },
              {
                guests: {
                  some: { name: { contains: term, mode: "insensitive" as const } },
                },
              },
            ],
          })),
        }
      : {}),
  };

  const orderBy: Prisma.EpisodeOrderByWithRelationInput =
    options.sort === "oldest"
      ? { publishedAt: "asc" }
      : options.sort === "longest"
        ? { durationSeconds: "desc" }
        : { publishedAt: "desc" };

  const [episodes, total] = await Promise.all([
    db.episode.findMany({
      where,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
      select: cardSelect,
    }),
    db.episode.count({ where }),
  ]);

  return {
    episodes,
    total,
    page,
    perPage,
    pageCount: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * Neighbours by publish date, for the "keep going" links at the foot of an
 * episode. Newer first because that's the direction people browse.
 */
export async function getAdjacentEpisodes(episode: {
  id: string;
  publishedAt: Date;
}) {
  const [newer, older] = await Promise.all([
    db.episode.findFirst({
      where: { ...visible, publishedAt: { gt: episode.publishedAt } },
      orderBy: { publishedAt: "asc" },
      select: cardSelect,
    }),
    db.episode.findFirst({
      where: { ...visible, publishedAt: { lt: episode.publishedAt } },
      orderBy: { publishedAt: "desc" },
      select: cardSelect,
    }),
  ]);
  return { newer, older };
}

/** Shares at least one tag, excluding the episode itself. */
export async function getRelatedEpisodes(
  episodeId: string,
  tagSlugs: string[],
  take = 3,
): Promise<EpisodeCard[]> {
  if (tagSlugs.length === 0) return [];
  return db.episode.findMany({
    where: {
      ...visible,
      id: { not: episodeId },
      tags: { some: { slug: { in: tagSlugs } } },
    },
    orderBy: { publishedAt: "desc" },
    take,
    select: cardSelect,
  });
}

/**
 * Topics for the archive's filter bar, commonest first.
 *
 * A topic that matches a single episode is filtered out: clicking it can only
 * ever narrow eleven episodes to one, which is what the bar used to do for
 * every chip it had. Counting is done here rather than in the query because
 * Prisma cannot filter on a relation count, and the list is short.
 */
export async function getAllTags() {
  const tags = await db.tag.findMany({
    where: { episodes: { some: visible } },
    orderBy: { name: "asc" },
    select: {
      name: true,
      slug: true,
      _count: { select: { episodes: true } },
    },
  });

  return tags
    .filter((t) => t._count.episodes >= MIN_EPISODES_PER_TOPIC)
    .sort(
      (a, b) =>
        b._count.episodes - a._count.episodes || a.name.localeCompare(b.name),
    );
}

/** Runtimes newest→oldest, which is what the waveform dividers are drawn from. */
export async function getRuntimeSeries(take = 120): Promise<number[]> {
  const rows = await db.episode.findMany({
    where: visible,
    orderBy: { publishedAt: "desc" },
    take,
    select: { durationSeconds: true },
  });
  return rows.map((r) => r.durationSeconds);
}

export async function getShowStats() {
  const [count, agg] = await Promise.all([
    db.episode.count({ where: visible }),
    db.episode.aggregate({
      where: visible,
      _sum: { durationSeconds: true },
      _max: { publishedAt: true },
    }),
  ]);
  return {
    episodeCount: count,
    totalSeconds: agg._sum.durationSeconds ?? 0,
    latestPublishedAt: agg._max.publishedAt,
  };
}

export async function getAllEpisodeSlugs() {
  return db.episode.findMany({
    where: visible,
    orderBy: { publishedAt: "desc" },
    select: { slug: true, updatedAt: true },
  });
}

/** The hero needs chapters too, so it can offer them as entry points. */
export async function getFeaturedEpisodeWithChapters() {
  const featured = await getFeaturedEpisode();
  if (!featured) return null;
  const chapters = await db.chapter.findMany({
    where: { episodeId: featured.id },
    orderBy: { startSeconds: "asc" },
    take: 8,
  });
  return { ...featured, chapters };
}
