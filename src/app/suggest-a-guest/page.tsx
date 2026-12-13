import type { Metadata } from "next";
import { site } from "@/lib/site";
import { GuestSuggestionForm } from "@/components/guest-suggestion-form";
import { WaveformDivider } from "@/components/waveform-divider";
import { Reveal } from "@/components/reveal";
import { getRuntimeSeries } from "@/lib/episodes";

export const metadata: Metadata = {
  title: "Suggest a guest",
  description: `Know someone whose story belongs on ${site.name}? Tell us about them.`,
  alternates: { canonical: "/suggest-a-guest" },
};

export const revalidate = 3600;

/** What actually happens after someone sends the form. */
const steps = [
  {
    heading: "You tell us about them",
    body: "A name, one way to reach them, and why their story stays with you.",
  },
  {
    heading: "We read every one",
    body: "There's no queue to game and no form letter at the end of it.",
  },
  {
    heading: "We get in touch",
    body: "If it's a fit, we reach out to them — and let you know we did.",
  },
];

export default async function SuggestAGuestPage() {
  const runtimes = await getRuntimeSeries().catch(() => []);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <Reveal>
          <p className="label text-muted">Suggest a guest</p>
          <h1 className="mt-4 max-w-3xl text-title font-display">
            Someone you know has a story worth an hour.
          </h1>
          <p className="mt-6 max-w-xl text-lede text-body">
            Most of our guests were suggested by someone else — a friend, a
            classmate, a cousin who wouldn&apos;t let it go. If that&apos;s you,
            this is the form.
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal as="li" key={step.heading} delay={60 + i * 60}>
              <div
                className={`h-full rounded-card p-7 ${
                  i === 0
                    ? "bg-dark"
                    : "border-2 border-rule-strong"
                }`}
              >
                <p
                  className={`timecode text-xs font-bold ${
                    i === 0 ? "text-ember" : "text-brick"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p
                  className={`mt-4 font-display text-xl font-semibold ${
                    i === 0 ? "text-cream" : "text-ink"
                  }`}
                >
                  {step.heading}
                </p>
                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    i === 0 ? "text-paper/65" : "text-body"
                  }`}
                >
                  {step.body}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={60}>
          <WaveformDivider runtimes={runtimes} className="mt-12" />
        </Reveal>
      </header>

      <section className="shell mt-14 pb-20">
        <Reveal>
          <GuestSuggestionForm />
        </Reveal>
      </section>
    </div>
  );
}
