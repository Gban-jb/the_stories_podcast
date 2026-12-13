import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The site's call to action.
 *
 * An arrow sits tucked behind the label and slides out on hover while the
 * label settles back — the arrow's width is always reserved, so the hover
 * moves transforms only and never reflows the line.
 *
 * `tone` picks the ground it is sitting on rather than naming a colour, so a
 * button moved between a paper and a dark band keeps reading correctly.
 */
type Tone = "solid" | "outline" | "quiet" | "onDark";

const tones: Record<Tone, string> = {
  solid: "bg-brick text-paper hover:bg-brick-deep px-6 py-3.5",
  outline:
    "border-2 border-rule-strong text-ink hover:border-brick hover:bg-brick hover:text-paper px-6 py-3.5",
  onDark: "bg-ember text-dark hover:bg-ember-deep px-6 py-3.5",
  quiet: "text-brick hover:text-brick-deep",
};

export function ArrowLink({
  href,
  children,
  tone = "solid",
  external = false,
  className = "",
  icon,
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  external?: boolean;
  className?: string;
  /** Sits before the label — a channel mark, usually. */
  icon?: ReactNode;
}) {
  const base =
    "group inline-flex items-center justify-center rounded-full text-[0.875rem] font-bold transition-colors duration-300 ease-sq";

  const inner = (
    <>
      {icon}
      <span className="cta-label">{children}</span>
      <span className="cta-arrow ml-2 -mr-1" aria-hidden="true">
        &rarr;
      </span>
    </>
  );

  const cls = `${base} ${tones[tone]} ${className}`.trim();

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={cls}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
