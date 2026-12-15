import Image from "next/image";
import Link from "next/link";
import { coverImageFor } from "@/components/PostCard";

type SeriesCardProps = {
  series: {
    slug: string;
    title: string;
    description: string | null;
    posts: { slug: string; coverImageUrl: string | null }[];
  };
  className?: string;
};

/** A series as a card: its newest post's cover, title, description, part count. */
export default function SeriesCard({ series, className = "" }: SeriesCardProps) {
  const cover = series.posts[0];

  return (
    <Link href={`/series/${series.slug}`} className={`group block ${className}`}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-media bg-[var(--color-surface)]">
        {cover ? (
          <Image
            src={coverImageFor(cover)}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 680px) 100vw, 400px"
          />
        ) : null}
      </div>
      <h3 className="mt-4 font-display text-[1.3rem] leading-snug text-[var(--color-ink)] group-hover:underline group-hover:decoration-[var(--color-hairline)] group-hover:underline-offset-4">
        {series.title}
      </h3>
      {series.description ? (
        <p className="mt-2 line-clamp-2 text-[15px] leading-[1.6] text-[var(--color-muted)]">
          {series.description}
        </p>
      ) : null}
      <p className="mt-2 text-[12px] text-[var(--color-muted)]">
        {series.posts.length} {series.posts.length === 1 ? "part" : "parts"}
      </p>
    </Link>
  );
}
