import { z } from "zod";

/** One schema for the form and the route, so the rules can't drift apart. */

export const studyLevels = [
  { value: "UNDERGRADUATE", label: "Undergraduate", note: "Bachelor's, or applying for one" },
  { value: "GRADUATE", label: "Graduate", note: "Master's, or applying for one" },
  { value: "PHD", label: "PhD", note: "Doctoral study or research" },
  { value: "UNDECIDED", label: "Still deciding", note: "That's a fine place to start" },
] as const;

export const studyFields = [
  { value: "ENGINEERING", label: "Engineering" },
  { value: "MEDICAL", label: "Medical" },
  { value: "COMPUTER_SCIENCE", label: "Computer science" },
  { value: "BUSINESS", label: "Business" },
  { value: "AGRICULTURE", label: "Agriculture" },
  { value: "OTHER", label: "Something else" },
] as const;

export const mentorshipSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required.").max(80),
    lastName: z.string().trim().min(1, "Last name is required.").max(80),
    email: z
      .string()
      .trim()
      .min(1, "Email is required.")
      .email("That email doesn't look right.")
      .max(254)
      .transform((v) => v.toLowerCase()),

    /**
     * Free text, not a number. A GPA is 3.8 in the US, 85% in Nepal, 2:1 in
     * the UK and "First Division" elsewhere; forcing a format would turn away
     * the people this is for.
     */
    gpa: z
      .string()
      .trim()
      .min(1, "Add your GPA, percentage or division — whatever your transcript says.")
      .max(40),

    level: z.enum(["UNDERGRADUATE", "GRADUATE", "PHD", "UNDECIDED"], {
      message: "Pick the level you're aiming for.",
    }),

    field: z.enum(
      ["ENGINEERING", "MEDICAL", "COMPUTER_SCIENCE", "BUSINESS", "AGRICULTURE", "OTHER"],
      { message: "Pick a field." },
    ),

    fieldOther: z.string().trim().max(120).optional(),

    goals: z
      .string()
      .trim()
      .max(1500)
      .optional()
      .transform((v) => (v ? v : undefined)),
  })
  .refine((v) => v.field !== "OTHER" || Boolean(v.fieldOther), {
    message: "Tell us which field.",
    path: ["fieldOther"],
  });

export type MentorshipInput = z.input<typeof mentorshipSchema>;
export type MentorshipRequest = z.output<typeof mentorshipSchema>;

/** The label as a human reads it, used in the admin and in the Google copy. */
export function fieldLabel(
  field: MentorshipRequest["field"],
  fieldOther?: string | null,
): string {
  if (field === "OTHER") return fieldOther?.trim() || "Something else";
  return studyFields.find((f) => f.value === field)?.label ?? field;
}

export function levelLabel(level: MentorshipRequest["level"]): string {
  return studyLevels.find((l) => l.value === level)?.label ?? level;
}
