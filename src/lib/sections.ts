/**
 * The home page's sections, in the order they appear.
 *
 * Shared because two components need the same list: the page renders the
 * sections and their ids, and the header swaps its own nav for these links
 * once you have scrolled past the masthead.
 */
export type SectionLink = { id: string; label: string };

export const homeSections: SectionLink[] = [
  { id: "archive", label: "Episodes" },
  { id: "premise", label: "The show" },
  { id: "follow", label: "Follow" },
  { id: "mentorship", label: "Mentorship" },
  { id: "newsletter", label: "Email" },
];
