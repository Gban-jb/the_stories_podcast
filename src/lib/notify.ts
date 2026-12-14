import { env } from "./env";

/**
 * Email notification for form submissions, sent through Resend's REST API.
 *
 * Posted with plain fetch rather than an SDK: the payload is four fields and
 * a dependency that only ever builds this one request earns its place in the
 * lockfile poorly. It also matches how the Google Form mirror works.
 *
 * Postgres is the system of record. A notification is a convenience, it is
 * best effort, and a failure here never fails the submission — the row is
 * already saved by the time this runs. Nobody's enquiry is lost because an
 * email provider was down.
 *
 * To switch it on, set RESEND_API_KEY, NOTIFY_FROM and NOTIFY_TO. Without
 * them submissions still save; they just aren't announced.
 */

export type NotifyResult =
  | { sent: true }
  | { sent: false; reason: string };

export function notificationsConfigured(): boolean {
  return Boolean(env.RESEND_API_KEY && env.NOTIFY_FROM && env.NOTIFY_TO);
}

/** A labelled line in the email body. Blank values are dropped by the caller. */
export type NotifyLine = { label: string; value: string };

export async function sendNotification(params: {
  subject: string;
  heading: string;
  lines: NotifyLine[];
  /** Where to go to act on it. */
  footer?: string;
  /** Set so a reply goes to the person who sent the form, not to us. */
  replyTo?: string;
}): Promise<NotifyResult> {
  if (!notificationsConfigured()) {
    return { sent: false, reason: "Email notifications are not configured." };
  }

  const text = [
    params.heading,
    "",
    ...params.lines.map((l) => `${l.label}: ${l.value}`),
    ...(params.footer ? ["", params.footer] : []),
  ].join("\n");

  // Plain text and HTML say the same thing. The HTML is deliberately simple:
  // this is read on a phone between other mail, not admired.
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = [
    `<p style="font:600 16px/1.5 system-ui,sans-serif;margin:0 0 16px">${esc(params.heading)}</p>`,
    `<table style="font:14px/1.6 system-ui,sans-serif;border-collapse:collapse">`,
    ...params.lines.map(
      (l) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(l.label)}</td>` +
        `<td style="padding:4px 0;white-space:pre-wrap">${esc(l.value)}</td></tr>`,
    ),
    `</table>`,
    params.footer
      ? `<p style="font:13px/1.5 system-ui,sans-serif;color:#666;margin:20px 0 0">${esc(params.footer)}</p>`
      : "",
  ].join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.NOTIFY_FROM,
        to: [env.NOTIFY_TO],
        subject: params.subject,
        text,
        html,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
      // A notification is not worth holding a serverless invocation open.
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { sent: false, reason: `Resend returned ${res.status}. ${detail}`.trim() };
    }
    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Unknown error.",
    };
  }
}
