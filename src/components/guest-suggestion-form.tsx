"use client";

import { useMemo, useState } from "react";
import { Waveform } from "./waveform";
import { ABOUT_MAX, ABOUT_MIN } from "@/lib/guest-suggestion";

type Fields = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedin: string;
  otherSocial: string;
  about: string;
};

const empty: Fields = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  linkedin: "",
  otherSocial: "",
  about: "",
};

type Status =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "sent"; name: string }
  | { kind: "failed"; message: string };

const field =
  "mt-2.5 w-full rounded-panel border-2 border-rule-strong bg-paper-sunk px-4 py-3.5 text-[0.9375rem] font-medium text-ink transition-colors duration-300 ease-sq placeholder:font-normal placeholder:text-muted focus:border-brick focus:outline-none";

export function GuestSuggestionForm() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "editing" });

  function set<K extends keyof Fields>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    // Clear this field's error as soon as it's touched, and the form-level
    // "how do we reach them" error, which any of four fields can satisfy.
    if (errors[key] || errors.contact) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        delete next.contact;
        return next;
      });
    }
  }

  const fullName = `${values.firstName} ${values.lastName}`.trim();
  const reachable = Boolean(
    values.email || values.phone || values.linkedin || values.otherSocial,
  );
  const aboutLength = values.about.trim().length;

  // Redrawing on every keystroke is the point — the shape is their name's.
  const seed = useMemo(() => fullName || "a story not yet told", [fullName]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ kind: "sending" });
    setErrors({});

    try {
      const res = await fetch("/api/suggest-guest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string; fieldErrors?: Record<string, string> }
        | null;

      if (!res.ok) {
        setErrors(body?.fieldErrors ?? {});
        setStatus({
          kind: "failed",
          message: body?.error ?? "That didn't go through. Try again in a moment.",
        });
        return;
      }

      setStatus({ kind: "sent", name: values.firstName || "Your guest" });
      setValues(empty);
    } catch {
      setStatus({
        kind: "failed",
        message: "No connection. Check your network and try again.",
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="rounded-card border-2 border-brick/30 bg-paper-sunk p-9 md:p-12">
        <p className="label text-brick">Received</p>
        <h2 className="mt-5 max-w-xl text-title font-display">
          {status.name} is on the list.
        </h2>
        <p className="mt-5 max-w-lg text-body">
          We read every suggestion ourselves. If it&apos;s a fit we&apos;ll reach
          out to them directly — that can take a few weeks, and we don&apos;t
          get to everyone.
        </p>
        <Waveform seed={status.name} count={96} heightClassName="h-14" className="mt-10" />
        <button
          type="button"
          onClick={() => setStatus({ kind: "editing" })}
          className="label mt-10 rounded-full border-2 border-rule-strong px-6 py-3.5 text-ink transition-colors duration-300 ease-sq hover:border-brick hover:bg-brick hover:text-paper"
        >
          Suggest someone else
        </button>
      </div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
      <form onSubmit={onSubmit} noValidate>
        {/* Bots fill every input they find; people never see this one. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Leave this empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <fieldset disabled={sending} className="border-none p-0">
          <legend className="sr-only">About the person you&apos;re suggesting</legend>

          {/* --- Who --- */}
          <div className="flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">01</span>
            <h2 className="font-display text-2xl">Who they are</h2>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="label text-muted">
                First name
              </label>
              <input
                id="firstName"
                value={values.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                required
                autoComplete="off"
                aria-invalid={Boolean(errors.firstName)}
                className={field}
              />
              {errors.firstName && (
                <p className="mt-2 text-xs text-brick">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="label text-muted">
                Last name
              </label>
              <input
                id="lastName"
                value={values.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                required
                autoComplete="off"
                aria-invalid={Boolean(errors.lastName)}
                className={field}
              />
              {errors.lastName && (
                <p className="mt-2 text-xs text-brick">{errors.lastName}</p>
              )}
            </div>
          </div>

          {/* --- How to reach them --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">02</span>
            <h2 className="font-display text-2xl">How we reach them</h2>
          </div>

          <p className="mt-3 flex flex-wrap items-center gap-2.5 text-sm text-body">
            <span
              className={`size-1.5 rounded-full transition-colors ${
                reachable ? "bg-brick" : "bg-rule-strong"
              }`}
              aria-hidden="true"
            />
            {reachable
              ? "That's enough to find them."
              : "Any one of these is enough — you don't need them all."}
          </p>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="label text-muted">
                Email
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="them@example.com"
                autoComplete="off"
                aria-invalid={Boolean(errors.email)}
                className={field}
              />
              {errors.email && <p className="mt-2 text-xs text-brick">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="label text-muted">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+977 98 0000 0000"
                autoComplete="off"
                aria-invalid={Boolean(errors.phone)}
                className={field}
              />
              {errors.phone && <p className="mt-2 text-xs text-brick">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="linkedin" className="label text-muted">
                LinkedIn
              </label>
              <input
                id="linkedin"
                value={values.linkedin}
                onChange={(e) => set("linkedin", e.target.value)}
                placeholder="linkedin.com/in/their-name"
                autoComplete="off"
                className={field}
              />
            </div>

            <div>
              <label htmlFor="otherSocial" className="label text-muted">
                Anywhere else
              </label>
              <input
                id="otherSocial"
                value={values.otherSocial}
                onChange={(e) => set("otherSocial", e.target.value)}
                placeholder="Instagram, TikTok, a website"
                autoComplete="off"
                className={field}
              />
            </div>
          </div>

          {errors.contact && (
            <p role="alert" className="mt-4 text-sm text-brick">
              {errors.contact}
            </p>
          )}

          {/* --- Why --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">03</span>
            <h2 className="font-display text-2xl">Why them</h2>
          </div>

          <p className="mt-3 max-w-lg text-sm text-body">
            The part that decides it. What did they go through, and what would
            they be able to tell someone who&apos;s about to go through the same
            thing?
          </p>

          <div className="mt-7">
            <label htmlFor="about" className="label text-muted">
              Their story
            </label>
            <textarea
              id="about"
              rows={7}
              value={values.about}
              onChange={(e) => set("about", e.target.value.slice(0, ABOUT_MAX))}
              required
              aria-invalid={Boolean(errors.about)}
              aria-describedby="about-meter"
              placeholder="She was the first in her family to leave the country. The scholarship came through eleven days before the flight…"
              className={`${field} resize-y leading-relaxed`}
            />

            {/* The meter fills to the minimum, then just reports the count. */}
            <div
              id="about-meter"
              className="mt-3 flex items-center justify-between gap-4"
            >
              <div className="h-px flex-1 bg-rule">
                <div
                  className="h-px bg-brick transition-[width] duration-300"
                  style={{
                    width: `${Math.min(100, (aboutLength / ABOUT_MIN) * 100).toFixed(1)}%`,
                  }}
                />
              </div>
              <span className="timecode shrink-0 text-xs text-muted">
                {aboutLength < ABOUT_MIN
                  ? `${ABOUT_MIN - aboutLength} more`
                  : `${aboutLength} / ${ABOUT_MAX}`}
              </span>
            </div>

            {errors.about && <p className="mt-2 text-xs text-brick">{errors.about}</p>}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <button
              type="submit"
              disabled={sending}
              className="label rounded-full bg-brick px-8 py-4 text-paper transition-colors duration-300 ease-sq hover:bg-brick-deep disabled:opacity-50"
            >
              {sending ? "Sending…" : "Send the suggestion"}
            </button>

            {status.kind === "failed" && (
              <p role="alert" className="text-sm text-brick">
                {status.message}
              </p>
            )}
          </div>

          <p className="mt-8 max-w-md text-xs leading-relaxed text-muted">
            You&apos;re sharing someone else&apos;s contact details, so please
            only suggest a person who&apos;d be glad to hear from us. We use what
            you send to get in touch about the show and nothing else.
          </p>
        </fieldset>
      </form>

      {/* --- The live preview --- */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="label text-muted">The episode you&apos;re proposing</p>

        <div className="mt-5 rounded-card border-2 border-rule bg-paper-sunk p-7">
          <div className="label flex items-center gap-2.5 text-muted">
            <span className="text-brick-deep">EP ???</span>
            <span aria-hidden="true">·</span>
            <span className="timecode normal-case tracking-normal">--:--</span>
          </div>

          <h3
            className={`mt-3.5 font-display text-3xl leading-tight transition-colors ${
              fullName ? "text-ink" : "text-muted"
            }`}
          >
            {fullName || "Their name"}
          </h3>

          <p className="mt-3 line-clamp-4 min-h-[4.5rem] text-sm leading-relaxed text-body">
            {values.about.trim() || "And the story only they can tell."}
          </p>

          {/* Seeded on the name, so the shape is theirs and nobody else's. */}
          <Waveform
            seed={seed}
            count={64}
            heightClassName="h-16"
            className={`mt-6 transition-opacity duration-500 ${
              fullName ? "opacity-100" : "opacity-30"
            }`}
          />
        </div>

        <p className="mt-5 max-w-xs text-xs leading-relaxed text-muted">
          Every episode started as somebody telling us about somebody else.
        </p>
      </aside>
    </div>
  );
}
