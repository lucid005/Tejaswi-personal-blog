import Image from "next/image";
import Link from "next/link";
import type { PublicPost } from "@/lib/posts";

const FALLBACK_BIO =
  "Essays, reading notes, and small observations, written slowly and kept in one place.";

/**
 * "About me" card. In the left sidebar on wide screens ("side"), and as the
 * author box after the article on narrower ones ("box").
 */
export default function AuthorCard({
  author,
  layout,
}: {
  author: PublicPost["author"];
  layout: "side" | "box";
}) {
  const name = author.name || "Tejaswi";
  const portrait = author.avatarUrl ? (
    <Image
      src={author.avatarUrl}
      alt={name}
      fill
      unoptimized
      className="object-cover"
      sizes="200px"
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid h-full w-full place-items-center font-display text-5xl text-[var(--color-muted)]"
    >
      {name.charAt(0)}
    </span>
  );

  if (layout === "box") {
    return (
      <aside
        aria-label="About the author"
        className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-5 border-t border-[var(--color-hairline)] pt-8"
      >
        <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full bg-[var(--color-surface)] [&_span]:text-3xl">
          {portrait}
        </div>
        <div>
          <p className="font-display text-xl text-[var(--color-ink)]">{name}</p>
          <p className="mt-2 text-[15px] leading-6 text-[var(--color-muted)]">
            {author.bio || FALLBACK_BIO}
          </p>
          <Link
            href="/about"
            className="mt-3 inline-block text-[13px] text-[var(--color-ink)] underline decoration-[var(--color-hairline)] underline-offset-4 transition hover:decoration-[var(--color-ink)]"
          >
            More about me
          </Link>
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label="About the author" className="grid gap-4">
      <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)]">
        About me
      </h2>
      {author.avatarUrl ? (
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-media bg-[var(--color-surface)]">
          {portrait}
        </div>
      ) : (
        // No photo yet: a small monogram instead of a large empty frame.
        <div className="h-16 w-16 overflow-hidden rounded-full bg-[var(--color-surface)] [&_span]:text-2xl">
          {portrait}
        </div>
      )}
      <div>
        <p className="font-display text-lg text-[var(--color-ink)]">{name}</p>
        <p className="mt-2 text-[13px] leading-[1.6] text-[var(--color-muted)]">
          {author.bio || FALLBACK_BIO}
        </p>
      </div>
      <Link
        href="/about"
        className="justify-self-start text-[13px] text-[var(--color-ink)] underline decoration-[var(--color-hairline)] underline-offset-4 transition hover:decoration-[var(--color-ink)]"
      >
        More about me
      </Link>
    </aside>
  );
}
