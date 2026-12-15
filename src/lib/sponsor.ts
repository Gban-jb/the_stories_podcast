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

/**
 * What they want to sponsor. "Not sure yet" is deliberately one of the
 * choices: the field is required, and without that option a required field
 * would turn away the enquiry that just wants to open a conversation.
 */
export const sponsorshipKinds = [
  { value: "EPISODE", label: "A single episode" },
  { value: "SERIES", label: "A run of episodes" },
  { value: "MENTION", label: "A product mention" },
  { value: "UNDECIDED", label: "Not sure yet" },
  { value: "OTHER", label: "Something else" },
] as const;

export function kindLabel(
  kind: string | null | undefined,
  other?: string | null,
): string {
  if (!kind) return "";
  if (kind === "OTHER" && other) return other;
  return sponsorshipKinds.find((k) => k.value === kind)?.label ?? kind;
}

export const sponsorEnquirySchema = z
  .object({
    firstName: optionalText(80),
    lastName: optionalText(80),
    company: optionalText(140),

    // The one required contact field: a sponsorship enquiry is a business
    // conversation, and without a reply address there is nothing to reply to.
    email: z
      .string()
      .trim()
      .min(1, "We need an email to reply to.")
      .email("That email doesn't look right.")
      .max(254)
      .transform((v) => v.toLowerCase()),

    phone: z
      .union([
        z.literal(""),
        z
          .string()
          .trim()
          .max(32)
          // Deliberately loose, matching the guest form: digits, spaces and
          // the usual punctuation, so every country's way of writing a
          // number gets through.
          .regex(/^[+]?[\d\s().-]{6,}$/, "That phone number doesn't look right."),
      ])
      .optional()
      .transform((v) => (v ? v : undefined)),

    kind: z.enum(["EPISODE", "SERIES", "MENTION", "UNDECIDED", "OTHER"], {
      message: "Pick what you have in mind — 'Not sure yet' is a fine answer.",
    }),
    kindOther: optionalText(140),

    social: optionalText(600),
    remarks: optionalText(2000),
  })
  .refine((v) => v.kind !== "OTHER" || Boolean(v.kindOther), {
    message: "Tell us what you have in mind.",
    path: ["kindOther"],
  })
  .refine((v) => Boolean(v.company || (v.firstName && v.lastName)), {
    // A sponsor is sometimes a person and sometimes a brand. Rather than
    // guess, the form takes either — but it needs one of them to know who
    // sent it, so this is a form-level rule rather than a required field.
    message: "Tell us who you are — either your name or your company.",
    path: ["identity"],
  });

export type SponsorEnquiryInput = z.input<typeof sponsorEnquirySchema>;
export type SponsorEnquiry = z.output<typeof sponsorEnquirySchema>;

export const REMARKS_MAX = 2000;

/** How a stored enquiry should be addressed in the admin. */
export function sponsorName(e: {
  firstName?: string | null;
  lastName?: string | null;
  company?: string | null;
}): string {
  const person = [e.firstName, e.lastName].filter(Boolean).join(" ").trim();
  if (person && e.company) return `${person} — ${e.company}`;
  return person || e.company || "Unnamed enquiry";
}
