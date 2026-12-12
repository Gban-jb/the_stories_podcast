/**
 * The numbered section marker the Figma runs down the page: "01 / THE
 * ARCHIVE". The number is what makes the homepage read as a sequence rather
 * than a pile of blocks, so the index is required, not decorative.
 */
export function SectionLabel({
  index,
  children,
  tone = "brick",
}: {
  index: string;
  children: React.ReactNode;
  /** `ember` for the dark band, where brick is too close to the background. */
  tone?: "brick" | "ember" | "cream";
}) {
  const colour =
    tone === "ember" ? "text-ember" : tone === "cream" ? "text-cream" : "text-brick";

  return (
    <p className={`label ${colour}`}>
      {index}
      <span className="mx-1.5 opacity-50" aria-hidden="true">
        /
      </span>
      {children}
    </p>
  );
}
