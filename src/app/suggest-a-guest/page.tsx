import type { Metadata } from "next";
import { site } from "@/lib/site";
import { GuestSuggestionForm } from "@/components/guest-suggestion-form";
import { WaveformDivider } from "@/components/waveform-divider";
import { getRuntimeSeries } from "@/lib/episodes";

export const metadata: Metadata = {
  title: "Suggest a guest",
  description: `Know someone whose story belongs on ${site.name}? Tell us about them.`,
  alternates: { canonical: "/suggest-a-guest" },
};

export const revalidate = 3600;

export default async function SuggestAGuestPage() {
  const runtimes = await getRuntimeSeries().catch(() => []);

  return (
    <div className="pt-14 md:pt-20">
      <header className="shell">
        <p className="label text-dust-deep">Suggest a guest</p>
        <h1 className="mt-4 max-w-3xl text-title font-display">
          Someone you know has a story worth an hour.
        </h1>
        <p className="mt-6 max-w-xl text-lede text-bone-dim">
          Most of our guests were suggested by someone else — a friend, a
          classmate, a cousin who wouldn&apos;t let it go. If that&apos;s you,
          this is the form.
        </p>
        <WaveformDivider runtimes={runtimes} className="mt-10" />
      </header>

      <section className="shell mt-14 pb-10">
        <GuestSuggestionForm />
      </section>
    </div>
  );
}
