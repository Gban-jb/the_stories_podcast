import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guestSuggestionSchema, normaliseProfile } from "@/lib/guest-suggestion";
import { sendNotification } from "@/lib/notify";

/**
 * Submissions are rare and human-paced, so a small in-process counter is
 * enough to blunt a script. It resets when the process does and isn't shared
 * between instances — the database's own limits are the real backstop, and a
 * proper limiter belongs here if this ever gets hammered.
 */
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);

  // Don't let the map grow without bound on a long-lived process.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

const bodySchema = z.object({
  // Hidden field. A real person leaves it empty; most bots fill every input.
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const honeypot = bodySchema.safeParse(json);
  if (!honeypot.success) {
    // Look successful: a bot that knows it failed just tries again differently.
    return NextResponse.json({ ok: true });
  }

  if (rateLimited(clientKey(request))) {
    return NextResponse.json(
      { error: "That's a few suggestions in a row. Try again a little later." },
      { status: 429 },
    );
  }

  const parsed = guestSuggestionSchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return NextResponse.json(
      { error: "Some fields need another look.", fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    const suggestion = await db.guestSuggestion.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        linkedin: normaliseProfile(data.linkedin),
        otherSocial: normaliseProfile(data.otherSocial),
        about: data.about,
      },
      select: { id: true, firstName: true },
    });

    const notified = await sendNotification({
      subject: `Guest suggestion — ${data.firstName} ${data.lastName}`,
      heading: "Someone suggested a guest.",
      lines: [
        { label: "Who", value: `${data.firstName} ${data.lastName}` },
        { label: "Email", value: data.email ?? "" },
        { label: "Phone", value: data.phone ?? "" },
        { label: "LinkedIn", value: data.linkedin ?? "" },
        { label: "Other", value: data.otherSocial ?? "" },
        { label: "Their story", value: data.about },
      ].filter((l) => l.value),
      footer: "These are the suggested guest's details, not the sender's. Status and notes live in /admin.",
    });
    if (!notified.sent && notified.reason !== "Email notifications are not configured.") {
      console.error("guest suggestion notification failed:", notified.reason);
    }

    return NextResponse.json({ ok: true, id: suggestion.id });
  } catch (error) {
    console.error("POST /api/suggest-guest failed", error);
    return NextResponse.json(
      { error: "Couldn't save that right now. Try again in a moment." },
      { status: 500 },
    );
  }
}
