import { site } from "@/lib/site";
import { Waveform } from "./waveform";
import { barsFromDurations } from "@/lib/waveform";
import { spokenDuration } from "@/lib/format";

/**
 * The masthead states what the show is before it shows you anything. Per the
 * Figma it is a brand statement, not an episode: the latest episode gets its
 * own dark band directly below.
 *
 * The waveform beside it is drawn from the real runtimes of real episodes, so
 * the shape is the archive's and changes as the archive does.
 */
export function Masthead({ runtimes }: { runtimes: number[] }) {
  const bars = barsFromDurations(runtimes, 96);
  // The same numbers the waveform is drawn from, said in words.
  const total = runtimes.reduce((sum, n) => sum + n, 0);

  return (
    <section className="pt-12 pb-16 md:pt-16 md:pb-24">
      <div className="shell">
        <div className="label flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-brick">
            <span
              className="lamp-pulse size-1.5 rounded-full bg-brick"
              aria-hidden="true"
            />
            {site.name}
          </span>
          {runtimes.length > 0 && (
            <span className="text-muted">
              {runtimes.length} episodes{" "}
              <span className="text-rule-strong">/</span>{" "}
              {spokenDuration(total)}
            </span>
          )}
        </div>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          {/*
            Each line is one line by design — the pair is the composition.
            nowrap keeps it that way: the headline is clamped by viewport
            width, so at SemiBold the longer line would otherwise break into
            three and the rhythm would go with it.
          */}
          <h1 className="text-display font-display whitespace-nowrap">
            <span className="line-mask">
              <span>{site.headline.lead}</span>
            </span>
            <span className="line-mask">
              <span
                className="italic text-brick"
                style={{ animationDelay: "0.12s" }}
              >
                {site.headline.accent}
              </span>
            </span>
          </h1>

          <div className="enters" style={{ animationDelay: "0.3s" }}>
            <Waveform
              bars={bars}
              animate
              heightClassName="h-14 md:h-16"
              barClassName="bg-brick"
            />
            <p className="mt-7 max-w-md text-lede text-body">{site.lede}</p>
            <p className="label mt-6 text-brick">Filmed &amp; released on YouTube</p>
          </div>
        </div>
      </div>
    </section>
  );
}
