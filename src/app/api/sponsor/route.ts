import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sponsorEnquirySchema } from "@/lib/sponsor";

/**
 * Same shape as /api/suggest-guest: submissions are rare and human-paced, so
 * a small in-process counter is enough to blunt a script. It resets when the
 * process does and isn't shared between instances — the database's own limits
 * are the real backstop.
 */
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
      { error: "That's a few enquiries in a row. Try again a little later." },
      { status: 429 },
    );
  }

  const parsed = sponsorEnquirySchema.safeParse(json);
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
    const enquiry = await db.sponsorEnquiry.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        company: data.company,
        email: data.email,
        phone: data.phone,
        social: data.social,
        remarks: data.remarks,
      },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: enquiry.id });
  } catch (error) {
    console.error("POST /api/sponsor failed", error);
    return NextResponse.json(
      { error: "Couldn't save that right now. Try again in a moment." },
      { status: 500 },
    );
  }
}
