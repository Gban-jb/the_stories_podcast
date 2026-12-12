import type { Metadata } from "next";
import { site, mentorship } from "@/lib/site";
import { MentorshipForm } from "@/components/mentorship-form";
import { WaveformDivider } from "@/components/waveform-divider";
import { getRuntimeSeries } from "@/lib/episodes";

export const metadata: Metadata = {
  title: "Mentorship",
  description: `Book a free ${mentorship.minutes}-minute call with ${site.name} about studying abroad.`,
  alternates: { canonical: "/mentorship" },
};

export const revalidate = 3600;

export default async function MentorshipPage() {
  const runtimes = await getRuntimeSeries().catch(() => []);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <p className="label text-dust-deep">Mentorship</p>
        <h1 className="mt-4 max-w-3xl text-title font-display">
          Looking for mentorship from us?
        </h1>
        <p className="mt-6 max-w-xl text-lede text-bone-dim">
          Book a free {mentorship.minutes}-minute call. Tell us where you are
          now, and we&apos;ll go from there.
        </p>
        <WaveformDivider runtimes={runtimes} className="mt-10" />
      </header>

      <section className="shell mt-14">
        <MentorshipForm />
      </section>

    </div>
  );
}
