type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

/** The heading at the top of list pages (archive, category, tag, series). */
export default function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="mb-[clamp(28px,4vw,44px)]">
      {eyebrow ? (
        <p className="mb-3 text-[12px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="max-w-[22ch] font-display text-[clamp(2.4rem,5vw,4rem)] font-normal leading-[1.05] tracking-[-0.015em] text-[var(--color-ink)]">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-[60ch] text-[clamp(1rem,1.2vw,1.1rem)] leading-[1.6] text-[var(--color-muted)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
