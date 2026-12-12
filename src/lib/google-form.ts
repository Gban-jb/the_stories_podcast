import { env } from "./env";
import { fieldLabel, levelLabel, type MentorshipRequest } from "./mentorship";

/**
 * Mirrors a mentorship request into Google Forms, which writes it on to the
 * Form's linked response Sheet.
 *
 * This posts to the Form's own public /formResponse endpoint — the same
 * request a browser makes when someone submits the form. That means no
 * service account, no OAuth and no Google credentials in the deployment,
 * which is the whole reason for choosing it over the Sheets API.
 *
 * Postgres is the system of record. This is a copy, it is best effort, and a
 * failure here is recorded against the row rather than failing the request:
 * nobody's submission is lost because Google was slow.
 *
 * To switch it on, set GOOGLE_FORM_ID and the per-question entry ids. Open
 * the live form, view source, and each question carries an
 * `entry.<digits>` name — that number is the id for that question.
 */

export type ForwardResult =
  | { forwarded: true }
  | { forwarded: false; reason: string };

export function googleFormConfigured(): boolean {
  return Boolean(env.GOOGLE_FORM_ID && env.GOOGLE_FORM_ENTRY_EMAIL);
}

export async function forwardToGoogleForm(
  data: MentorshipRequest,
): Promise<ForwardResult> {
  if (!googleFormConfigured()) {
    return { forwarded: false, reason: "Google Form is not configured." };
  }

  const body = new URLSearchParams();
  const put = (entryId: string | undefined, value: string | undefined) => {
    if (entryId && value) body.set(`entry.${entryId}`, value);
  };

  put(env.GOOGLE_FORM_ENTRY_FIRST_NAME, data.firstName);
  put(env.GOOGLE_FORM_ENTRY_LAST_NAME, data.lastName);
  put(env.GOOGLE_FORM_ENTRY_EMAIL, data.email);
  put(env.GOOGLE_FORM_ENTRY_GPA, data.gpa);
  put(env.GOOGLE_FORM_ENTRY_LEVEL, levelLabel(data.level));
  put(env.GOOGLE_FORM_ENTRY_FIELD, fieldLabel(data.field, data.fieldOther));
  put(env.GOOGLE_FORM_ENTRY_GOALS, data.goals);

  const url = `https://docs.google.com/forms/d/e/${env.GOOGLE_FORM_ID}/formResponse`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      // Google answers a successful submit with a redirect to its own
      // confirmation page; following it tells us nothing and costs a round trip.
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });

    // 200 or a 3xx to the confirmation page both mean it was accepted.
    if (res.status === 200 || (res.status >= 300 && res.status < 400)) {
      return { forwarded: true };
    }
    return {
      forwarded: false,
      reason: `Google Forms replied ${res.status}. Check the form id and that the form accepts responses.`,
    };
  } catch (error) {
    const reason =
      error instanceof Error && error.name === "TimeoutError"
        ? "Google Forms timed out."
        : error instanceof Error
          ? error.message
          : "Google Forms request failed.";
    return { forwarded: false, reason };
  }
}
