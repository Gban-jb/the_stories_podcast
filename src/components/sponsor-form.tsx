"use client";

import { useState } from "react";
import { Waveform } from "./waveform";
import { REMARKS_MAX, sponsorshipKinds } from "@/lib/sponsor";
import { sponsorship } from "@/lib/site";

type Fields = {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  kind: string;
  kindOther: string;
  social: string;
  remarks: string;
};

const empty: Fields = {
  firstName: "",
  lastName: "",
  company: "",
  email: "",
  phone: "",
  kind: "",
  kindOther: "",
  social: "",
  remarks: "",
};

type Status =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "sent"; who: string }
  | { kind: "failed"; message: string };

const field =
  "mt-2.5 w-full rounded-panel border-2 border-rule-strong bg-paper-sunk px-4 py-3.5 text-[0.9375rem] font-medium text-ink transition-colors duration-300 ease-sq placeholder:font-normal placeholder:text-muted focus:border-brick focus:outline-none";

export function SponsorForm() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "editing" });

  function set<K extends keyof Fields>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    // Clear this field's error as soon as it's touched, and the form-level
    // "who are you" error, which either the name or the company can satisfy.
    if (errors[key] || errors.identity) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        delete next.identity;
        return next;
      });
    }
  }

  const identified = Boolean(
    values.company.trim() || (values.firstName.trim() && values.lastName.trim()),
  );
  const remarksLength = values.remarks.trim().length;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ kind: "sending" });
    setErrors({});

    try {
      const res = await fetch("/api/sponsor", {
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

      setStatus({
        kind: "sent",
        who: values.company.trim() || values.firstName.trim() || "Your enquiry",
      });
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
          Thank you — we&apos;ll be in touch.
        </h2>
        <p className="mt-5 max-w-lg text-body">
          Your enquiry is with us. We read these ourselves and reply to every
          one, usually within a week. If it&apos;s a fit we&apos;ll send you
          our audience numbers and what a sponsorship looks like.
        </p>
        <Waveform seed={status.who} count={96} heightClassName="h-14" className="mt-10" />
        <button
          type="button"
          onClick={() => setStatus({ kind: "editing" })}
          className="label mt-10 rounded-full border-2 border-rule-strong px-6 py-3.5 text-ink transition-colors duration-300 ease-sq hover:border-brick hover:bg-brick hover:text-paper"
        >
          Send another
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
          <label htmlFor="sponsor-website">Leave this empty</label>
          <input
            id="sponsor-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <fieldset disabled={sending} className="border-none p-0">
          <legend className="sr-only">About you or your company</legend>

          {/* --- Who --- */}
          <div className="flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">01</span>
            <h2 className="font-display text-2xl">Who you are</h2>
          </div>

          <p className="mt-3 flex flex-wrap items-center gap-2.5 text-sm text-body">
            <span
              className={`size-1.5 rounded-full transition-colors ${
                identified ? "bg-brick" : "bg-rule-strong"
              }`}
              aria-hidden="true"
            />
            {identified
              ? "That's who we'll be writing back to."
              : "Your name or your company — whichever you're enquiring as."}
          </p>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="sponsor-firstName" className="label text-muted">
                First name
              </label>
              <input
                id="sponsor-firstName"
                value={values.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName)}
                className={field}
              />
              {errors.firstName && (
                <p className="mt-2 text-xs text-brick">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label htmlFor="sponsor-lastName" className="label text-muted">
                Last name
              </label>
              <input
                id="sponsor-lastName"
                value={values.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                autoComplete="family-name"
                aria-invalid={Boolean(errors.lastName)}
                className={field}
              />
              {errors.lastName && (
                <p className="mt-2 text-xs text-brick">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="sponsor-company" className="label text-muted">
              Company or brand{" "}
              <span className="font-normal normal-case opacity-55 tracking-normal">
                (if you&apos;re enquiring for one)
              </span>
            </label>
            <input
              id="sponsor-company"
              value={values.company}
              onChange={(e) => set("company", e.target.value)}
              autoComplete="organization"
              aria-invalid={Boolean(errors.company)}
              className={field}
            />
            {errors.company && (
              <p className="mt-2 text-xs text-brick">{errors.company}</p>
            )}
          </div>

          {errors.identity && (
            <p role="alert" className="mt-4 text-sm font-semibold text-brick">
              {errors.identity}
            </p>
          )}

          {/* --- How we reach you --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">02</span>
            <h2 className="font-display text-2xl">How we reach you</h2>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="sponsor-email" className="label text-muted">
                Email
              </label>
              <input
                id="sponsor-email"
                type="email"
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                required
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={Boolean(errors.email)}
                className={field}
              />
              {errors.email && (
                <p className="mt-2 text-xs text-brick">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="sponsor-phone" className="label text-muted">
                Phone{" "}
                <span className="font-normal normal-case opacity-55 tracking-normal">
                  (optional)
                </span>
              </label>
              <input
                id="sponsor-phone"
                type="tel"
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                autoComplete="tel"
                placeholder="+977 …"
                aria-invalid={Boolean(errors.phone)}
                className={field}
              />
              {errors.phone && (
                <p className="mt-2 text-xs text-brick">{errors.phone}</p>
              )}
            </div>
          </div>

          {/* --- What they want --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">03</span>
            <h2 className="font-display text-2xl">What you have in mind</h2>
          </div>

          <fieldset className="mt-7 border-none p-0">
            <legend className="label text-muted">
              What would you want to sponsor?
            </legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {sponsorshipKinds.map((option) => {
                const active = values.kind === option.value;
                return (
                  <label
                    key={option.value}
                    className={`label cursor-pointer rounded-full border-2 px-4 py-2.5 transition-colors duration-300 ease-sq ${
                      active
                        ? "border-brick bg-brick text-paper"
                        : "border-rule-strong text-body hover:border-brick hover:text-brick"
                    }`}
                  >
                    <input
                      type="radio"
                      name="kind"
                      value={option.value}
                      checked={active}
                      onChange={(e) => set("kind", e.target.value)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            {errors.kind && <p className="mt-2 text-xs text-brick">{errors.kind}</p>}

            {values.kind === "OTHER" && (
              <div className="mt-5">
                <label htmlFor="sponsor-kindOther" className="label text-muted">
                  What did you have in mind?
                </label>
                <input
                  id="sponsor-kindOther"
                  value={values.kindOther}
                  onChange={(e) => set("kindOther", e.target.value)}
                  autoFocus
                  placeholder="An event, a giveaway, a series of shorts…"
                  aria-invalid={Boolean(errors.kindOther)}
                  className={field}
                />
                {errors.kindOther && (
                  <p className="mt-2 text-xs text-brick">{errors.kindOther}</p>
                )}
              </div>
            )}
          </fieldset>

          {/* --- Social presence --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">04</span>
            <h2 className="font-display text-2xl">Where you are online</h2>
          </div>

          <div className="mt-7">
            <label htmlFor="sponsor-social" className="label text-muted">
              Website and social presence
            </label>
            <textarea
              id="sponsor-social"
              rows={3}
              value={values.social}
              onChange={(e) => set("social", e.target.value)}
              placeholder="Your site, and any handles — Instagram, TikTok, LinkedIn, YouTube."
              aria-invalid={Boolean(errors.social)}
              className={`${field} resize-y leading-relaxed`}
            />
            {errors.social && (
              <p className="mt-2 text-xs text-brick">{errors.social}</p>
            )}
          </div>

          {/* --- Remarks --- */}
          <div className="mt-14 flex items-baseline gap-4">
            <span className="timecode text-xs text-brick-deep">05</span>
            <h2 className="font-display text-2xl">Anything to add</h2>
          </div>

          <div className="mt-7">
            <label htmlFor="sponsor-remarks" className="label text-muted">
              Remarks{" "}
              <span className="font-normal normal-case opacity-55 tracking-normal">
                (optional)
              </span>
            </label>
            <textarea
              id="sponsor-remarks"
              rows={5}
              value={values.remarks}
              onChange={(e) => set("remarks", e.target.value)}
              maxLength={REMARKS_MAX}
              placeholder="What you have in mind, what you'd want out of it, or anything we should know."
              aria-invalid={Boolean(errors.remarks)}
              className={`${field} resize-y leading-relaxed`}
            />
            <div className="mt-2 flex items-center justify-between gap-4">
              {errors.remarks ? (
                <p className="text-xs text-brick">{errors.remarks}</p>
              ) : (
                <span />
              )}
              {remarksLength > 0 && (
                <span className="timecode text-xs text-muted">
                  {remarksLength}/{REMARKS_MAX}
                </span>
              )}
            </div>
          </div>

          {status.kind === "failed" && (
            <p role="alert" className="mt-8 text-sm font-semibold text-brick">
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="label mt-10 rounded-full bg-brick px-8 py-4 text-paper transition-colors duration-300 ease-sq hover:bg-brick-deep disabled:opacity-50"
          >
            {sending ? "Sending…" : "Send the enquiry"}
          </button>

          <p className="mt-8 max-w-md text-xs leading-relaxed text-muted">
            We use your details to reply to this enquiry and nothing else. No
            list, no forwarding.
          </p>
        </fieldset>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-card bg-dark p-8">
          <p className="label text-ember">What you&apos;d be backing</p>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-paper/80">
            <li className="flex gap-3">
              <span className="timecode shrink-0 font-bold text-ember">01</span>
              <span>
                Long-form conversations with students who got somewhere hard to
                get to — full episodes, not clips.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="timecode shrink-0 font-bold text-ember">02</span>
              <span>
                An audience of students, parents and teachers weighing study
                abroad, mostly in Nepal and the diaspora.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="timecode shrink-0 font-bold text-ember">03</span>
              <span>
                We only take sponsors we&apos;d recommend to a guest. If
                it&apos;s not a fit we&apos;ll say so plainly.
              </span>
            </li>
          </ul>

          <p className="mt-7 border-t border-rule-dark pt-6 text-xs leading-relaxed text-paper/65">
            Tell us roughly what you have in mind and we&apos;ll send our
            audience numbers and the formats we offer.
          </p>

          {sponsorship.contactEmail && (
            <p className="mt-5 text-xs leading-relaxed text-paper/65">
              Rather just write?{" "}
              <a
                href={`mailto:${sponsorship.contactEmail}`}
                className="break-all font-semibold text-ember underline underline-offset-4 hover:no-underline"
              >
                {sponsorship.contactEmail}
              </a>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
