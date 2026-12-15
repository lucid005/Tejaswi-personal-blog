// Shared class names for the admin studio, built on the site's theme tokens.

export const eyebrow =
  "font-mono text-[11px] uppercase tracking-[0.16em] text-accent";

export const pageTitle =
  "mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-normal leading-none tracking-[-0.015em] text-ink";

export const sectionTitle =
  "font-serif text-[clamp(1.5rem,2.4vw,1.9rem)] font-normal leading-tight tracking-[-0.01em] text-ink";

export const meta =
  "font-mono text-[11px] uppercase tracking-[0.14em] text-subtle";

export const label =
  "grid gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted";

// Border, colours and focus ring only, for fields that set their own font,
// size or width. Tailwind does not let a later class override an earlier one.
export const inputBase =
  "min-h-11 min-w-0 border border-hairline bg-paper px-3 py-2 normal-case tracking-normal text-ink outline-none transition placeholder:text-subtle focus:border-accent focus:shadow-[0_0_0_3px_var(--color-accent-soft)]";

export const input = `${inputBase} w-full font-sans text-[15px]`;

export const hint =
  "font-sans text-sm normal-case leading-6 tracking-normal text-muted";

const button =
  "inline-grid min-h-10 cursor-pointer place-items-center px-4 font-mono text-[11px] uppercase tracking-[0.14em] transition active:translate-y-px disabled:cursor-wait disabled:opacity-60";

export const primaryButton = `${button} bg-ink text-paper hover:bg-accent`;

export const secondaryButton = `${button} border border-ink text-ink hover:bg-ink hover:text-paper`;

export const quietButton = `${button} border border-hairline text-muted hover:border-ink hover:text-ink`;

export const dangerButton = `${button} border border-danger text-danger hover:bg-danger hover:text-paper`;

export const panel = "border border-hairline bg-paper";

export const errorBox =
  "border border-danger bg-danger-soft px-4 py-3 text-sm leading-6 text-danger";
