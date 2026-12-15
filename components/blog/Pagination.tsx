import Link from "next/link";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";

const circle =
  "grid h-10 min-w-10 place-items-center rounded-full px-3 text-[13px] transition active:translate-y-px";

/**
 * Numbered pages, like reference 1.
 * ponytail: lists every page number; add gaps ("1 2 … 9") past ~10 pages.
 */
export default function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const arrow = (target: number, label: string, icon: React.ReactNode) =>
    target >= 1 && target <= totalPages ? (
      <Link
        href={hrefFor(target)}
        aria-label={label}
        className={`${circle} border border-[var(--color-hairline)] text-[var(--color-ink)] hover:border-[var(--color-ink)]`}
      >
        {icon}
      </Link>
    ) : (
      <span
        aria-hidden="true"
        className={`${circle} border border-[var(--color-hairline)] text-[var(--color-hairline)]`}
      >
        {icon}
      </span>
    );

  return (
    <nav
      aria-label="Pages"
      className="mt-[clamp(48px,6vw,72px)] flex items-center justify-between gap-4 border-t border-[var(--color-hairline)] pt-8"
    >
      {arrow(page - 1, "Previous page", <PiArrowLeft aria-hidden="true" className="h-4 w-4" />)}
      <ol className="flex flex-wrap items-center justify-center gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={hrefFor(n)}
              aria-current={n === page ? "page" : undefined}
              className={`${circle} ${
                n === page
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-ink)]"
              }`}
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
      {arrow(page + 1, "Next page", <PiArrowRight aria-hidden="true" className="h-4 w-4" />)}
    </nav>
  );
}
