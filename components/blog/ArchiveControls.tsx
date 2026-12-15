import Link from "next/link";
import { PiX } from "react-icons/pi";
import { archiveHref } from "@/lib/archive";

type ArchiveOption = {
  label: string;
  value: string;
};

type ArchiveControlsProps = {
  categories: ArchiveOption[];
  currentCategory?: string;
  currentSort?: string;
  currentTag?: string;
  tags: ArchiveOption[];
};

const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Title", value: "title" },
  { label: "Reading time", value: "reading" },
];

function pill(active: boolean) {
  return `inline-flex h-9 items-center rounded-full border px-4 text-[13px] transition active:translate-y-px ${
    active
      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
      : "border-[var(--color-hairline)] text-[var(--color-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
  }`;
}

/** Filters as plain links: each pill is the archive URL for that choice. */
export default function ArchiveControls({
  categories,
  currentCategory = "",
  currentSort = "newest",
  currentTag = "",
  tags,
}: ArchiveControlsProps) {
  const tagLabel = tags.find((tag) => tag.value === currentTag)?.label ?? currentTag;
  const state = { category: currentCategory, tag: currentTag, sort: currentSort };

  return (
    <div className="mb-[clamp(36px,5vw,56px)] grid gap-4 border-b border-[var(--color-hairline)] pb-6">
      <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
        <Link
          href={archiveHref({ ...state, category: "" })}
          aria-current={!currentCategory ? "page" : undefined}
          className={pill(!currentCategory)}
        >
          All
        </Link>
        {categories.map((category) => (
          <Link
            key={category.value}
            href={archiveHref({ ...state, category: category.value })}
            aria-current={currentCategory === category.value ? "page" : undefined}
            className={pill(currentCategory === category.value)}
          >
            {category.label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {currentTag ? (
          <Link
            href={archiveHref({ ...state, tag: "" })}
            aria-label={`Remove tag filter ${tagLabel}`}
            className="inline-flex h-8 items-center gap-2 rounded-full bg-[var(--color-surface)] pr-2 pl-3.5 text-[13px] text-[var(--color-ink)] transition hover:bg-[var(--color-hairline)]"
          >
            #{tagLabel}
            <PiX aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span />
        )}
        <nav aria-label="Sort" className="flex flex-wrap items-center gap-1 text-[13px]">
          <span className="mr-2 text-[var(--color-muted)]">Sort</span>
          {sortOptions.map((sort) => {
            const active = currentSort === sort.value;
            return (
              <Link
                key={sort.value}
                href={archiveHref({ ...state, sort: sort.value })}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 transition ${
                  active
                    ? "bg-[var(--color-surface)] text-[var(--color-ink)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {sort.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
