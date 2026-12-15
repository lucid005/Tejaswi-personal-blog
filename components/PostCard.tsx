import Image from "next/image";
import Link from "next/link";
import { PublicPost, formatPostDate, getPostHref } from "@/lib/posts";

type PostCardProps = {
  post: PublicPost;
  priority?: boolean;
  variant?: "card" | "overlay" | "row";
};

export function coverImageFor(post: { slug: string; coverImageUrl: string | null }) {
  if (post.coverImageUrl) return post.coverImageUrl;
  return `https://picsum.photos/seed/${encodeURIComponent(post.slug)}/1200/800`;
}

function DateLine({ post }: { post: PublicPost }) {
  return (
    <p className="text-[12px] text-[var(--color-muted)]">
      <time dateTime={post.publishedAt?.toISOString()}>
        {formatPostDate(post.publishedAt)}
      </time>
      <span aria-hidden="true"> · </span>
      {post.readingTimeMinutes} min read
    </p>
  );
}

const categoryPill =
  "inline-flex rounded-full bg-[var(--color-surface)] px-3 py-1 text-[12px] text-[var(--color-ink)] transition hover:bg-[var(--color-hairline)]";

export default function PostCard({
  post,
  priority = false,
  variant = "card",
}: PostCardProps) {
  const href = getPostHref(post);

  // Big featured card: image fills it, title sits on a soft dark fade.
  if (variant === "overlay") {
    return (
      <article className="group relative isolate flex h-full min-h-[440px] flex-col justify-end overflow-hidden rounded-media bg-[var(--color-surface)] p-[clamp(20px,3vw,36px)] max-[640px]:min-h-[380px]">
        <Image
          src={coverImageFor(post)}
          alt=""
          fill
          priority={priority}
          className="-z-10 object-cover transition duration-700 group-hover:scale-[1.02]"
          sizes="(max-width: 1024px) 100vw, 66vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-t from-[rgb(29_28_26/0.82)] via-[rgb(29_28_26/0.25)] to-transparent"
        />
        <Link
          href={`/category/${post.category.slug}`}
          className="relative z-10 mb-4 self-start rounded-full bg-[var(--color-paper)]/90 px-3 py-1 text-[12px] text-[var(--color-ink)] transition hover:bg-[var(--color-paper)]"
        >
          {post.category.name}
        </Link>
        <h2 className="max-w-[24ch] font-display text-[clamp(1.8rem,3.4vw,2.9rem)] font-normal leading-[1.1] tracking-[-0.01em] text-[var(--color-paper)]">
          {/* The title link covers the whole card. */}
          <Link href={href} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.55] text-[var(--color-paper)]/85 max-[640px]:hidden">
          {post.shortDescription}
        </p>
        <p className="mt-4 text-[12px] text-[var(--color-paper)]/80">
          <time dateTime={post.publishedAt?.toISOString()}>
            {formatPostDate(post.publishedAt)}
          </time>
          <span aria-hidden="true"> · </span>
          {post.readingTimeMinutes} min read
        </p>
      </article>
    );
  }

  // Thumbnail + title, for the "Latest" list.
  if (variant === "row") {
    return (
      <article className="group relative grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4">
        <div className="relative aspect-square overflow-hidden rounded-media bg-[var(--color-surface)]">
          <Image
            src={coverImageFor(post)}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
            sizes="96px"
          />
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-display text-[1.08rem] leading-snug text-[var(--color-ink)]">
            <Link
              href={href}
              className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-[var(--color-hairline)] group-hover:underline-offset-4"
            >
              {post.title}
            </Link>
          </h3>
          <div className="mt-1.5">
            <DateLine post={post} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group min-w-0">
      <Link
        href={href}
        aria-label={`Read ${post.title}`}
        className="block overflow-hidden rounded-media bg-[var(--color-surface)]"
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden">
          <Image
            src={coverImageFor(post)}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 33vw"
          />
        </div>
      </Link>
      <div className="pt-4">
        <Link href={`/category/${post.category.slug}`} className={categoryPill}>
          {post.category.name}
        </Link>
        <h2 className="mt-3 font-display text-[clamp(1.3rem,1.8vw,1.6rem)] font-normal leading-[1.2] tracking-[-0.005em] text-[var(--color-ink)]">
          <Link
            href={href}
            className="transition hover:underline hover:decoration-[var(--color-hairline)] hover:underline-offset-4"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-2 max-w-[55ch] text-[15px] leading-[1.6] text-[var(--color-muted)]">
          {post.shortDescription}
        </p>
        <div className="mt-3">
          <DateLine post={post} />
        </div>
      </div>
    </article>
  );
}
