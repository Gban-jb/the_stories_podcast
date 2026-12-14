import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { mentorshipSchema, levelLabel, fieldLabel } from "@/lib/mentorship";
import { forwardToGoogleForm } from "@/lib/google-form";
import { sendNotification } from "@/lib/notify";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

const honeypotSchema = z.object({ website: z.string().max(0).optional() });

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  if (!honeypotSchema.safeParse(json).success) {
    return NextResponse.json({ ok: true });
  }

  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(key)) {
    return NextResponse.json(
      { error: "That's a few requests in a row. Try again a little later." },
      { status: 429 },
    );
  }

  const parsed = mentorshipSchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      fieldErrors[field] ??= issue.message;
    }
    return NextResponse.json(
      { error: "Some fields need another look.", fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;

  /**
   * Store first. Postgres is the system of record, so the request is safe
   * before Google is involved at all.
   */
  let id: string;
  try {
    const created = await db.mentorshipRequest.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        gpa: data.gpa,
        level: data.level,
        field: data.field,
        fieldOther: data.field === "OTHER" ? data.fieldOther : null,
        goals: data.goals,
      },
      select: { id: true },
    });
    id = created.id;
  } catch (error) {
    console.error("POST /api/mentorship failed to store", error);
    return NextResponse.json(
      { error: "Couldn't save that right now. Try again in a moment." },
      { status: 500 },
    );
  }

  /**
   * Then mirror it to Google, recording the outcome either way. A Google
   * problem is ours to fix later, not a reason to tell someone their request
   * didn't go through when it did.
   */
  const result = await forwardToGoogleForm(data);
  try {
    await db.mentorshipRequest.update({
      where: { id },
      data: result.forwarded
        ? { forwardedAt: new Date(), forwardError: null }
        : { forwardError: result.reason },
    });
  } catch (error) {
    console.error("Couldn't record the Google forward outcome", error);
  }

  if (!result.forwarded) {
    console.warn(`Mentorship request ${id} not mirrored to Google: ${result.reason}`);
  }

  const notified = await sendNotification({
    subject: `Mentorship request — ${data.firstName} ${data.lastName}`,
    heading: "Someone asked for a mentorship call.",
    lines: [
      { label: "Name", value: `${data.firstName} ${data.lastName}` },
      { label: "Email", value: data.email },
      { label: "GPA", value: data.gpa },
      { label: "Level", value: levelLabel(data.level) },
      { label: "Field", value: data.fieldOther || fieldLabel(data.field) },
      { label: "Notes", value: data.goals ?? "" },
    ].filter((l) => l.value),
    footer: "Reply to this email to reach them directly. Status and notes live in /admin.",
    replyTo: data.email,
  });
  if (!notified.sent && notified.reason !== "Email notifications are not configured.") {
    console.error("mentorship notification failed:", notified.reason);
  }

  return NextResponse.json({ ok: true, id });
}
