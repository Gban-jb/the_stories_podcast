"use client";

import { useState } from "react";
import { CalendlyEmbed } from "./calendly-embed";
import { mentorship } from "@/lib/site";
import { studyLevels, studyFields } from "@/lib/mentorship";

type Fields = {
  firstName: string;
  lastName: string;
  email: string;
  gpa: string;
  level: string;
  field: string;
  fieldOther: string;
  goals: string;
};

const empty: Fields = {
  firstName: "",
  lastName: "",
  email: "",
  gpa: "",
  level: "",
  field: "",
  fieldOther: "",
  goals: "",
};

type Status =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "booked"; name: string; email: string }
  | { kind: "failed"; message: string };

const input =
  "mt-2.5 w-full border border-ink-edge-strong bg-ink-raised px-4 py-3.5 text-sm text-bone placeholder:text-dust-deep transition-colors focus:border-signal focus:outline-none";

export function MentorshipForm() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "editing" });

  function set<K extends keyof Fields>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ kind: "sending" });
    setErrors({});

    try {
      const res = await fetch("/api/mentorship", {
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

      // Saved — now hand straight over to booking rather than making them
      // find a link. Their details go with them.
      setStatus({
        kind: "booked",
        name: `${values.firstName} ${values.lastName}`.trim(),
        email: values.email,
      });
    } catch {
      setStatus({
        kind: "failed",
        message: "No connection. Check your network and try again.",
      });
    }
  }

  if (status.kind === "booked") {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="border border-signal/30 bg-ink-raised p-7 md:p-9">
          <p className="label text-signal">Step 2 of 2</p>
          <h2 className="mt-4 max-w-xl text-title font-display">
            Got your details. Now pick a time.
          </h2>
          <p className="mt-4 max-w-lg text-dust">
            {mentorship.minutes} minutes, free, no preparation needed. Choose
            whatever slot suits you — your name and email are already filled in.
          </p>
        </div>

        <div className="mt-8">
          <CalendlyEmbed name={status.name} email={status.email} />
        </div>

        <p className="mt-8 text-sm leading-relaxed text-dust-deep">
          Can&apos;t find a time that works? Your details are saved either way —
          we&apos;ll follow up.
          {mentorship.contactEmail && (
            <>
              {" "}
              Or reach us at{" "}
              <a
                href={`mailto:${mentorship.contactEmail}`}
                className="break-all text-signal underline underline-offset-4 hover:no-underline"
              >
                {mentorship.contactEmail}
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <form onSubmit={onSubmit} noValidate>
      <div className="mb-10 flex items-baseline gap-4">
        <span className="timecode text-xs text-signal">01</span>
        <h2 className="font-display text-2xl">Tell us about you</h2>
      </div>

      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor="m-website">Leave this empty</label>
        <input id="m-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset disabled={sending} className="border-none p-0">
        <legend className="sr-only">Your details</legend>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="m-firstName" className="label text-dust-deep">
              First name
            </label>
            <input
              id="m-firstName"
              value={values.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              required
              autoComplete="given-name"
              aria-invalid={Boolean(errors.firstName)}
              className={input}
            />
            {errors.firstName && <p className="mt-2 text-xs text-peak">{errors.firstName}</p>}
          </div>

          <div>
            <label htmlFor="m-lastName" className="label text-dust-deep">
              Last name
            </label>
            <input
              id="m-lastName"
              value={values.lastName}
              onChange={(e) => set("lastName", e.target.value)}
              required
              autoComplete="family-name"
              aria-invalid={Boolean(errors.lastName)}
              className={input}
            />
            {errors.lastName && <p className="mt-2 text-xs text-peak">{errors.lastName}</p>}
          </div>

          <div>
            <label htmlFor="m-email" className="label text-dust-deep">
              Email
            </label>
            <input
              id="m-email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              className={input}
            />
            {errors.email && <p className="mt-2 text-xs text-peak">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="m-gpa" className="label text-dust-deep">
              GPA
            </label>
            <input
              id="m-gpa"
              value={values.gpa}
              onChange={(e) => set("gpa", e.target.value)}
              required
              placeholder="3.6, or 82%, or First Division"
              aria-invalid={Boolean(errors.gpa)}
              aria-describedby="gpa-note"
              className={input}
            />
            <p id="gpa-note" className="mt-2 text-xs text-dust-deep">
              However your transcript writes it.
            </p>
            {errors.gpa && <p className="mt-1 text-xs text-peak">{errors.gpa}</p>}
          </div>
        </div>

        {/* --- Level --- */}
        <fieldset className="mt-12 border-none p-0">
          <legend className="label text-dust-deep">What are you aiming for?</legend>
          <div className="mt-4 grid gap-px border border-ink-edge bg-ink-edge sm:grid-cols-2">
            {studyLevels.map((option) => {
              const active = values.level === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer flex-col gap-1 p-5 transition-colors ${
                    active ? "bg-ink-raised" : "bg-ink hover:bg-ink-raised"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="level"
                      value={option.value}
                      checked={active}
                      onChange={(e) => set("level", e.target.value)}
                      className="size-4 accent-[var(--color-signal)]"
                    />
                    <span
                      className={`font-display text-xl ${active ? "text-signal" : "text-bone"}`}
                    >
                      {option.label}
                    </span>
                  </span>
                  <span className="pl-7 text-xs text-dust">{option.note}</span>
                </label>
              );
            })}
          </div>
          {errors.level && <p className="mt-2 text-xs text-peak">{errors.level}</p>}
        </fieldset>

        {/* --- Field --- */}
        <fieldset className="mt-12 border-none p-0">
          <legend className="label text-dust-deep">In what field?</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {studyFields.map((option) => {
              const active = values.field === option.value;
              return (
                <label
                  key={option.value}
                  className={`label cursor-pointer border px-4 py-3 transition-colors ${
                    active
                      ? "border-signal bg-signal text-ink"
                      : "border-ink-edge-strong text-dust hover:border-signal hover:text-signal"
                  }`}
                >
                  <input
                    type="radio"
                    name="field"
                    value={option.value}
                    checked={active}
                    onChange={(e) => set("field", e.target.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
          {errors.field && <p className="mt-2 text-xs text-peak">{errors.field}</p>}

          {values.field === "OTHER" && (
            <div className="mt-5">
              <label htmlFor="m-fieldOther" className="label text-dust-deep">
                Which field?
              </label>
              <input
                id="m-fieldOther"
                value={values.fieldOther}
                onChange={(e) => set("fieldOther", e.target.value)}
                autoFocus
                placeholder="Law, architecture, public health…"
                aria-invalid={Boolean(errors.fieldOther)}
                className={input}
              />
              {errors.fieldOther && (
                <p className="mt-2 text-xs text-peak">{errors.fieldOther}</p>
              )}
            </div>
          )}
        </fieldset>

        {/* --- Anything else --- */}
        <div className="mt-12">
          <label htmlFor="m-goals" className="label text-dust-deep">
            Anything we should know before the call? <span className="normal-case">(optional)</span>
          </label>
          <textarea
            id="m-goals"
            rows={4}
            value={values.goals}
            onChange={(e) => set("goals", e.target.value.slice(0, 1500))}
            placeholder="Where you're applying, what's in your way, what you'd most like to get out of it."
            className={`${input} resize-y leading-relaxed`}
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <button
            type="submit"
            disabled={sending}
            className="label bg-signal px-7 py-4 text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {sending ? "Saving…" : "Continue to pick a time"}
          </button>

          {status.kind === "failed" && (
            <p role="alert" className="text-sm text-peak">
              {status.message}
            </p>
          )}
        </div>

        <p className="mt-8 max-w-md text-xs leading-relaxed text-dust-deep">
          We use your details to prepare for the call and nothing else. The next
          step is Calendly, where you pick the time.
        </p>
      </fieldset>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="border border-ink-edge bg-ink-raised p-7">
          <p className="label text-dust-deep">What the call is</p>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-bone-dim">
            <li className="flex gap-3">
              <span className="timecode shrink-0 text-cassette">01</span>
              <span>{mentorship.minutes} minutes, free, by video. No preparation needed.</span>
            </li>
            <li className="flex gap-3">
              <span className="timecode shrink-0 text-cassette">02</span>
              <span>
                We go through where you are — your grades, your field, what
                you&apos;re aiming at.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="timecode shrink-0 text-cassette">03</span>
              <span>
                You leave with concrete next steps, and we say plainly if
                we&apos;re not the right help.
              </span>
            </li>
          </ul>

          <p className="mt-7 border-t border-ink-edge pt-6 text-xs leading-relaxed text-dust-deep">
            The same people who make the show. We&apos;ve been through these
            applications ourselves, and so has every guest on it.
          </p>

          {mentorship.contactEmail && (
            <p className="mt-5 text-xs leading-relaxed text-dust-deep">
              Rather just write?{" "}
              <a
                href={`mailto:${mentorship.contactEmail}`}
                className="break-all text-signal underline underline-offset-4 hover:no-underline"
              >
                {mentorship.contactEmail}
              </a>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
