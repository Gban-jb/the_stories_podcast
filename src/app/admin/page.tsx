import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { isSignedIn } from "@/lib/auth";
import { adminConfigured, youtubeConfigured } from "@/lib/env";
import { latestSyncRun } from "@/lib/sync";
import { signOutAction } from "./actions";
import { AdminSyncButton } from "@/components/admin-sync-button";
import { AdminEpisodeForm } from "@/components/admin-episode-form";
import { AdminSuggestionRow } from "@/components/admin-suggestion-row";
import { AdminMentorshipRow } from "@/components/admin-mentorship-row";
import { AdminSponsorRow } from "@/components/admin-sponsor-row";
import { sponsorName, kindLabel } from "@/lib/sponsor";
import { notifyConfigured } from "@/lib/env";
import { fieldLabel, levelLabel } from "@/lib/mentorship";
import { formatDate, formatDuration, formatEpisodeNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Always render fresh: this page exists to show current state. */
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!adminConfigured) {
    return (
      <div className="shell py-24">
        <p className="label text-brick">Admin is off</p>
        <h1 className="mt-4 max-w-2xl text-title font-display">
          Set a password to turn the admin on.
        </h1>
        <p className="mt-6 max-w-xl text-body">
          Add <code className="timecode text-muted">ADMIN_PASSWORD</code> and{" "}
          <code className="timecode text-muted">ADMIN_SESSION_SECRET</code> to your
          environment, then reload. Until both are set there is no way to sign in,
          which is why this page can be reached without one.
        </p>
      </div>
    );
  }

  if (!(await isSignedIn())) redirect("/admin/login");

  const [
    episodes,
    lastRun,
    counts,
    subscribers,
    suggestions,
    newSuggestions,
    mentorships,
    newMentorships,
    sponsors,
    newSponsors,
  ] = await Promise.all([
    db.episode.findMany({
      orderBy: { publishedAt: "desc" },
      take: 30,
      select: {
        id: true,
        slug: true,
        number: true,
        title: true,
        blurb: true,
        showNotes: true,
        transcript: true,
        status: true,
        featured: true,
        durationSeconds: true,
        publishedAt: true,
      },
    }),
    latestSyncRun(),
    db.episode.groupBy({ by: ["status"], _count: { _all: true } }),
    db.subscriber.count(),
      db.guestSuggestion.findMany({
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        take: 50,
      }),
      db.guestSuggestion.count({ where: { status: "NEW" } }),
      db.mentorshipRequest.findMany({
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        take: 50,
      }),
      db.mentorshipRequest.count({ where: { status: "NEW" } }),
      db.sponsorEnquiry.findMany({
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        take: 50,
      }),
      db.sponsorEnquiry.count({ where: { status: "NEW" } }),
    ]);

  const countFor = (status: string) =>
    counts.find((c) => c.status === status)?._count._all ?? 0;

  return (
    <div className="shell py-14">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="label text-muted">Admin</p>
          <h1 className="mt-3 font-display text-4xl">The desk</h1>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="label border border-rule-strong px-4 py-3 text-body transition-colors hover:border-brick hover:text-brick"
          >
            Sign out
          </button>
        </form>
      </div>

      <dl className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-4 lg:grid-cols-7">
        {[
          { label: "Published", value: countFor("PUBLISHED") },
          { label: "Draft", value: countFor("DRAFT") },
          { label: "Hidden", value: countFor("HIDDEN") },
          { label: "Subscribers", value: subscribers },
          { label: "New suggestions", value: newSuggestions },
          { label: "Mentorship", value: newMentorships },
          { label: "Sponsors", value: newSponsors },
        ].map((stat) => (
          <div key={stat.label} className="bg-paper p-6">
            <dt className="label text-muted">{stat.label}</dt>
            <dd className="mt-2 font-display text-3xl text-brick">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14 border border-rule p-7">
        <h2 className="font-display text-2xl">Mirror the channel</h2>
        <p className="mt-3 max-w-2xl text-sm text-body">
          A sync pulls titles, stills, runtimes, stats and chapter timestamps from
          YouTube. Blurbs, show notes, transcripts and the featured flag are
          written here and a sync never overwrites them.
        </p>

        {!youtubeConfigured && (
          <p className="mt-5 text-sm text-brick">
            <code className="timecode">YOUTUBE_API_KEY</code> and{" "}
            <code className="timecode">YOUTUBE_CHANNEL_ID</code> aren&apos;t set, so sync
            is unavailable.
          </p>
        )}

        <div className="mt-6">
          <AdminSyncButton disabled={!youtubeConfigured} />
        </div>

        {lastRun && (
          <p className="mt-6 text-xs text-muted">
            Last run {formatDate(lastRun.startedAt)} ·{" "}
            <span className={lastRun.status === "error" ? "text-brick" : "text-muted"}>
              {lastRun.status}
            </span>
            {lastRun.status === "ok" &&
              ` · ${lastRun.added} added, ${lastRun.updated} updated`}
            {lastRun.error && ` · ${lastRun.error}`}
          </p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Mentorship requests</h2>
        <p className="mt-2 text-sm text-body">
          Sent from /mentorship. Each one also went to Google Forms when that&apos;s
          configured — a failure there is shown on the row.
        </p>

        {mentorships.length === 0 ? (
          <p className="mt-8 text-body">No requests yet.</p>
        ) : (
          <ul className="mt-8 space-y-px">
            {mentorships.map((m) => (
              <li key={m.id} className="border border-rule bg-paper-sunk">
                <details className="group">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-5 hover:bg-paper">
                    <span className="min-w-0 flex-1 truncate font-display text-lg">
                      {m.firstName} {m.lastName}
                    </span>
                    <span className="label shrink-0 text-muted">
                      {levelLabel(m.level)}
                    </span>
                    <span className="label shrink-0 text-body">
                      {fieldLabel(m.field, m.fieldOther)}
                    </span>
                    <span
                      className={`label shrink-0 ${
                        m.status === "NEW" ? "text-brick" : "text-muted"
                      }`}
                    >
                      {m.status.replace("_", " ").toLowerCase()}
                    </span>
                    {m.forwardError && (
                      <span className="label shrink-0 text-brick" title={m.forwardError}>
                        not in google
                      </span>
                    )}
                    <span className="timecode shrink-0 text-xs text-muted">
                      {formatDate(m.createdAt)}
                    </span>
                    <span
                      className="shrink-0 text-body transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>

                  <div className="space-y-6 border-t border-rule p-5">
                    <dl className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <dt className="label text-muted">Email</dt>
                        <dd className="mt-1.5 text-sm break-words">
                          <a
                            href={`mailto:${m.email}`}
                            className="text-brick underline underline-offset-4"
                          >
                            {m.email}
                          </a>
                        </dd>
                      </div>
                      <div>
                        <dt className="label text-muted">GPA</dt>
                        <dd className="mt-1.5 text-sm text-body">{m.gpa}</dd>
                      </div>
                      <div>
                        <dt className="label text-muted">In Google Forms</dt>
                        <dd className="mt-1.5 text-sm">
                          {m.forwardedAt ? (
                            <span className="text-muted">
                              yes, {formatDate(m.forwardedAt)}
                            </span>
                          ) : (
                            <span className="text-brick">
                              no — {m.forwardError ?? "not attempted"}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {m.goals && (
                      <div>
                        <p className="label text-muted">What they said</p>
                        <p className="mt-2 max-w-prose text-sm leading-relaxed whitespace-pre-line text-body">
                          {m.goals}
                        </p>
                      </div>
                    )}

                    <AdminMentorshipRow request={m} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Guest suggestions</h2>
        <p className="mt-2 text-sm text-body">
          Sent from /suggest-a-guest. These hold other people&apos;s contact
          details — treat them accordingly.
        </p>

        {suggestions.length === 0 ? (
          <p className="mt-8 text-body">Nothing suggested yet.</p>
        ) : (
          <ul className="mt-8 space-y-px">
            {suggestions.map((s) => (
              <li key={s.id} className="border border-rule bg-paper-sunk">
                <details className="group">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-5 hover:bg-paper">
                    <span className="min-w-0 flex-1 truncate font-display text-lg">
                      {s.firstName} {s.lastName}
                    </span>
                    <span
                      className={`label shrink-0 ${
                        s.status === "NEW"
                          ? "text-brick"
                          : s.status === "DECLINED"
                            ? "text-muted"
                            : "text-muted"
                      }`}
                    >
                      {s.status.toLowerCase()}
                    </span>
                    <span className="timecode shrink-0 text-xs text-muted">
                      {formatDate(s.createdAt)}
                    </span>
                    <span
                      className="shrink-0 text-body transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>

                  <div className="space-y-6 border-t border-rule p-5">
                    <dl className="grid gap-4 sm:grid-cols-2">
                      {[
                        { label: "Email", value: s.email, href: s.email ? `mailto:${s.email}` : null },
                        { label: "Phone", value: s.phone, href: s.phone ? `tel:${s.phone}` : null },
                        { label: "LinkedIn", value: s.linkedin, href: s.linkedin },
                        { label: "Elsewhere", value: s.otherSocial, href: s.otherSocial },
                      ].map((item) => (
                        <div key={item.label}>
                          <dt className="label text-muted">{item.label}</dt>
                          <dd className="mt-1.5 text-sm break-words">
                            {item.value ? (
                              item.href && /^(https?:|mailto:|tel:)/.test(item.href) ? (
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-brick underline underline-offset-4"
                                >
                                  {item.value}
                                </a>
                              ) : (
                                <span className="text-body">{item.value}</span>
                              )
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div>
                      <p className="label text-muted">Their story</p>
                      <p className="mt-2 max-w-prose text-sm leading-relaxed whitespace-pre-line text-body">
                        {s.about}
                      </p>
                    </div>

                    <AdminSuggestionRow suggestion={s} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Without this line there is no way to tell from inside the app
          whether a submission will reach anyone's inbox. */}
      <p className="mt-14 border border-rule bg-paper-sunk p-5 text-sm text-body">
        <span className="label mr-3 text-muted">Email alerts</span>
        {notifyConfigured
          ? "On. New submissions to all three forms are emailed as they arrive."
          : "Off. Submissions are saved here but nothing is emailed — set RESEND_API_KEY, NOTIFY_FROM and NOTIFY_TO to switch it on."}
      </p>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Sponsorship enquiries</h2>
        <p className="mt-2 text-sm text-body">
          Sent from /sponsor. Business contact details — same care as the rest.
        </p>

        {sponsors.length === 0 ? (
          <p className="mt-8 text-body">No enquiries yet.</p>
        ) : (
          <ul className="mt-8 space-y-px">
            {sponsors.map((e) => (
              <li key={e.id} className="border border-rule bg-paper-sunk">
                <details className="group">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-5 hover:bg-paper">
                    <span className="min-w-0 flex-1 truncate font-display text-lg">
                      {sponsorName(e)}
                    </span>
                    <span
                      className={`label shrink-0 ${
                        e.status === "NEW"
                          ? "text-brick"
                          : e.status === "DECLINED"
                            ? "text-muted"
                            : "text-body"
                      }`}
                    >
                      {e.status.replace("_", " ").toLowerCase()}
                    </span>
                    <span className="timecode shrink-0 text-xs text-muted">
                      {e.createdAt.toISOString().slice(0, 10)}
                    </span>
                  </summary>

                  <div className="space-y-6 border-t border-rule p-5">
                    <dl className="grid gap-5 sm:grid-cols-2">
                      {[
                        { label: "Email", value: e.email },
                        { label: "Phone", value: e.phone },
                        { label: "Company", value: e.company },
                        { label: "Wants", value: kindLabel(e.kind, e.kindOther) },
                      ]
                        .filter((row) => row.value)
                        .map((row) => (
                          <div key={row.label}>
                            <dt className="label text-muted">{row.label}</dt>
                            <dd className="mt-2 text-sm break-all text-body">
                              {row.value}
                            </dd>
                          </div>
                        ))}
                    </dl>

                    {e.social && (
                      <div>
                        <p className="label text-muted">Online presence</p>
                        <p className="mt-2 max-w-prose text-sm leading-relaxed break-all whitespace-pre-line text-body">
                          {e.social}
                        </p>
                      </div>
                    )}

                    {e.remarks && (
                      <div>
                        <p className="label text-muted">Remarks</p>
                        <p className="mt-2 max-w-prose text-sm leading-relaxed whitespace-pre-line text-body">
                          {e.remarks}
                        </p>
                      </div>
                    )}

                    <AdminSponsorRow enquiry={e} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Episodes</h2>
        <p className="mt-2 text-sm text-body">
          The 30 most recent. Expand one to write its notes.
        </p>

        {episodes.length === 0 ? (
          <p className="mt-8 text-body">
            Nothing here yet — run a sync above.
          </p>
        ) : (
          <ul className="mt-8 space-y-px">
            {episodes.map((episode) => (
              <li key={episode.id} className="border border-rule bg-paper-sunk">
                <details className="group">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-5 hover:bg-paper">
                    <span className="timecode shrink-0 text-xs text-brick-deep">
                      {formatEpisodeNumber(episode.number) ?? "—"}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-display text-lg">
                      {episode.title}
                    </span>

                    {episode.featured && (
                      <span className="label shrink-0 text-brick">Featured</span>
                    )}
                    <span
                      className={`label shrink-0 ${
                        episode.status === "PUBLISHED" ? "text-muted" : "text-brick"
                      }`}
                    >
                      {episode.status.toLowerCase()}
                    </span>
                    <span className="timecode shrink-0 text-xs text-muted">
                      {formatDuration(episode.durationSeconds)}
                    </span>
                    <span
                      className="shrink-0 text-body transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>

                  <div className="border-t border-rule p-5">
                    <Link
                      href={`/episodes/${episode.slug}`}
                      className="label text-body transition-colors hover:text-brick"
                    >
                      View on the site ↗
                    </Link>
                    <div className="mt-6">
                      <AdminEpisodeForm episode={episode} />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
