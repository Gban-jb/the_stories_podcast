import { z } from "zod";

/**
 * One schema, imported by both the form and the route handler, so the rules
 * the sender sees while typing are the rules the server actually enforces.
 */

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const guestSuggestionSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required.").max(80),
    lastName: z.string().trim().min(1, "Last name is required.").max(80),

    email: z
      .union([z.literal(""), z.string().trim().email("That email doesn't look right.").max(254)])
      .optional()
      .transform((v) => (v ? v.toLowerCase() : undefined)),

    phone: z
      .union([
        z.literal(""),
        z
          .string()
          .trim()
          .max(32)
          // Deliberately loose: digits, spaces and the usual punctuation, so
          // every country's way of writing a number gets through.
          .regex(/^[+]?[\d\s().-]{6,}$/, "That phone number doesn't look right."),
      ])
      .optional()
      .transform((v) => (v ? v : undefined)),

    linkedin: optionalText(300),
    otherSocial: optionalText(300),

    about: z
      .string()
      .trim()
      .min(40, "Tell us a little more — at least a couple of sentences.")
      .max(2000, "Keep it under 2000 characters."),
  })
  .refine(
    (v) => Boolean(v.email || v.phone || v.linkedin || v.otherSocial),
    {
      // Without one of these the suggestion is unusable, so it's a form-level
      // rule rather than a required field — the sender picks which to give.
      message: "Add at least one way to reach them — email, phone, LinkedIn or another profile.",
      path: ["contact"],
    },
  );

export type GuestSuggestionInput = z.input<typeof guestSuggestionSchema>;
export type GuestSuggestion = z.output<typeof guestSuggestionSchema>;

export const ABOUT_MIN = 40;
export const ABOUT_MAX = 2000;

/**
 * People paste "linkedin.com/in/foo" as often as a full URL, and type a bare
 * handle for other networks. Store something openable where we can.
 */
export function normaliseProfile(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // A bare domain-looking string becomes a URL; a handle is left as text.
  if (/^[\w-]+\.[\w.-]+\//.test(trimmed) || /^(www\.)?linkedin\.com/i.test(trimmed)) {
    return `https://${trimmed.replace(/^\/+/, "")}`;
  }
  return trimmed;
}
