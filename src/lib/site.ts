/**
 * Everything about the show that isn't an episode.
 * This is the file to edit when the brand, the blurb or a channel URL changes.
 */

export const site = {
  name: "The Stories Podcast",
  /**
   * The wordmark in the header and footer, where the full name is too long to
   * set at display size. Keep it recognisable as a short form of `name`.
   */
  shortName: "The Stories",
  /** Shown after the name in the title bar and on social cards. */
  tagline: "A podcast of true accounts, told once, at length.",
  /**
   * The masthead headline, set in two lines: the second is the one that goes
   * italic and brick red. Both come from the Figma.
   */
  headline: { lead: "True stories,", accent: "told at length." },
  /** The masthead's standfirst, beside the waveform. */
  lede: "Long-form conversations with people who lived through something worth an hour of your attention.",
  description:
    "Long-form conversations with people who lived through something worth an hour of your attention. Filmed and released on YouTube.",
  /** Set this to the deployed origin before launch — used for canonical URLs and social cards. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
  /**
   * No release schedule is published. Episodes go up when they're ready, and
   * promising a day the show doesn't keep is worse than promising nothing —
   * so nothing on the site states a cadence. If a regular slot ever starts,
   * add it back here and to the places that used to read it: the masthead
   * meta line, the footer, /listen, and the episode page's sign-off.
   */
} as const;

export type Channel = {
  id: string;
  label: string;
  /** What the viewer actually gets there, in their words not ours. */
  note: string;
  href: string;
  /** Drawn from src/components/channel-icon.tsx */
  icon: "youtube" | "instagram" | "tiktok" | "facebook" | "linkedin" | "rss";
  /** The one place we'd rather people land. Exactly one channel should set this. */
  primary?: boolean;
};

/**
 * The show's channels. Every link here is rendered on /listen and in the
 * footer, and `primary` decides where the Subscribe button in the header goes.
 */
export const channels: Channel[] = [
  {
    id: "youtube",
    label: "YouTube",
    note: "Every episode, filmed, in full.",
    href: "https://www.youtube.com/@studentssuccessstories",
    icon: "youtube",
    primary: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    note: "Clips and stills between episodes.",
    href: "https://www.instagram.com/the_stories_podcast_/",
    icon: "instagram",
  },
  {
    id: "tiktok",
    label: "TikTok",
    note: "The moments that travel on their own.",
    href: "https://www.tiktok.com/@the.stories04",
    icon: "tiktok",
  },
  {
    id: "facebook",
    label: "Facebook",
    note: "Episode threads and listener replies.",
    href: "https://www.facebook.com/profile.php?id=61595019447067",
    icon: "facebook",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    note: "Notes on how the show gets made.",
    href: "https://www.linkedin.com/company/the-stories-podcast/",
    icon: "linkedin",
  },
];

/**
 * The mentorship call. `calendlyUrl` is the only event the account publishes;
 * `minutes` must match the length that event is actually set to, because the
 * number is written into the page copy and a promise of a shorter call than
 * Calendly offers is a broken promise.
 */
export const mentorship = {
  calendlyUrl: "https://calendly.com/thestoriespodcast-np/30min",
  minutes: 30,
  /**
   * Shown to anyone who'd rather write than book. Leave empty to hide the
   * line entirely — better no address than a wrong one.
   */
  contactEmail: "thestoriespodcast.np@gmail.com",
} as const;

/**
 * Sponsorship enquiries. Same inbox as mentorship today — the show is small
 * enough to have one — but kept as its own key so the two can be split
 * without touching either form.
 */
export const sponsorship = {
  contactEmail: "thestoriespodcast.np@gmail.com",
} as const;

export const primaryChannel =
  channels.find((c) => c.primary) ?? channels[0];

/*
 * There was a `hosts` list here with a single "Your Name / Add a few lines
 * here" placeholder, rendered on /about under "Who makes it". It was never
 * filled in, so the page was publishing scaffolding. Removed rather than
 * hidden — when there are real names to list, this is the place for them.
 */
