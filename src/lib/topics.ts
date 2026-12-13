/**
 * Topics are derived from an episode's own title and show notes, not taken
 * from YouTube's `snippet.tags`.
 *
 * YouTube tags are optional and the channel only ever filled them in on one
 * video, so the archive's filter bar was eight chips that each matched a
 * single episode — every one of them a dead end. Deriving topics here means
 * every episode gets tagged by what it is actually about, and a chip that
 * says "Scholarships" leads to all of them.
 *
 * Two deliberate omissions:
 *
 * - Nepal. Every guest on the show is Nepali, so it would match everything
 *   and narrow nothing. It's the premise, not a facet.
 * - University names. One episode each, which is exactly the problem this
 *   replaces. Search finds them; the filter bar shouldn't carry them.
 */

export type Topic = {
  name: string;
  slug: string;
  /** Any one of these matching the title or notes earns the topic. */
  match: RegExp[];
};

export const topics: Topic[] = [
  {
    name: "Scholarships",
    slug: "scholarships",
    match: [
      /scholarship/i,
      /full[-\s]?ride/i,
      /full[-\s]tuition/i,
      /financial aid/i,
      /fully funded/i,
      /opportunity funds?/i,
    ],
  },
  {
    name: "Applying abroad",
    slug: "applying-abroad",
    match: [
      /common app/i,
      /application process/i,
      /\badmissions?\b/i,
      /\badmitted\b/i,
      /\bapplying\b/i,
      /\bSAT\b/,
      /\bIELTS\b/i,
      /\bTOEFL\b/i,
    ],
  },
  {
    name: "United States",
    slug: "united-states",
    match: [
      /\bU\.?S\.?A\.?\b/,
      /\bU\.S\.\B/,
      /united states/i,
      /\bYale\b/i,
      /\bHarvard\b/i,
      /\bMIT\b/,
      /massachusetts institute/i,
      /\bVanderbilt\b/i,
      /\bSwarthmore\b/i,
      /\bFisk\b/i,
      /\bVassar\b/i,
      /bryn mawr/i,
      /washington and lee/i,
      /\bW&L\b/i,
      /southern mississippi/i,
    ],
  },
  {
    name: "South Korea",
    slug: "south-korea",
    match: [/south korea/i, /\bkorea\b/i, /\bDGIST\b/i, /daegu gyeongbuk/i],
  },
  {
    name: "Ivy League",
    slug: "ivy-league",
    match: [
      /\bYale\b/i,
      /\bHarvard\b/i,
      /\bPrinceton\b/i,
      /\bColumbia University\b/i,
      /\bCornell\b/i,
      /\bDartmouth\b/i,
      /\bBrown University\b/i,
      /\bUPenn\b/i,
      /university of pennsylvania/i,
    ],
  },
  {
    name: "Undergraduate",
    slug: "undergraduate",
    match: [
      /freshm[ae]n/i,
      /sophomore/i,
      /undergrad/i,
      /class of 20\d\d/i,
      /\bbachelor/i,
    ],
  },
  {
    name: "Graduate & PhD",
    slug: "graduate-phd",
    match: [
      /\bPhD\b/i,
      /graduate school/i,
      /master'?s degree/i,
      /medical school/i,
      /\bpostgrad/i,
    ],
  },
  {
    name: "STEM",
    slug: "stem",
    match: [
      /\bSTEM\b/,
      /engineering/i,
      /mathematics/i,
      /\bphysics\b/i,
      /biomedical/i,
      /\bbiology\b/i,
      /\bchemistry\b/i,
    ],
  },
  {
    name: "Computer science",
    slug: "computer-science",
    match: [/computer science/i, /software engineer/i, /\bmachine learning\b/i],
  },
  {
    name: "Medicine & research",
    slug: "medicine-research",
    /**
     * Deliberately narrow. A bare /research/ matched seven of eleven
     * episodes — almost everyone mentions research somewhere — which makes a
     * chip that barely narrows anything. These are the episodes that are
     * actually *about* lab or clinical work.
     */
    match: [
      /medical school/i,
      /\bcancer\b/i,
      /\bclinical\b/i,
      /\bpre-?med\b/i,
      /biomedical/i,
      /research focus/i,
      /\bresearcher\b/i,
    ],
  },
];

/**
 * The topics an episode earns. Order follows `topics` so the chips read the
 * same way on every episode.
 */
export function deriveTopics(input: {
  title: string;
  description?: string | null;
}): Topic[] {
  const haystack = `${input.title}\n${input.description ?? ""}`;
  return topics.filter((topic) => topic.match.some((re) => re.test(haystack)));
}

/**
 * A chip is only worth showing if it splits the archive. One episode is a dead
 * end — that was the bug — so a topic waits until a second episode earns it.
 */
export const MIN_EPISODES_PER_TOPIC = 2;
