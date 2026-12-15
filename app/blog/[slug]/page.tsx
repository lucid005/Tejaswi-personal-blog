import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FormattedContent from "@/components/FormattedContent";
import PageShell from "@/components/PageShell";
import PostCard from "@/components/PostCard";
import PostInteractions from "@/components/reader/PostInteractions";
import ReadingProgress from "@/components/reader/ReadingProgress";
import AuthorCard from "@/components/post/AuthorCard";
import ShareLinks from "@/components/post/ShareLinks";
import { CommentStatus } from "@/generated/prisma/client";
import { trackReadingHistory } from "@/app/blog/[slug]/actions";
import {
  formatPostDate,
  getPostBySlug,
  getPostNeighbours,
  getPostBySlugOrNotFound,
  getCategoriesWithPosts,
  getPublishedPosts,
  getRelatedPosts,
} from "@/lib/posts";
import { SITE_URL } from "@/lib/site";
import { getCurrentReader } from "@/lib/reader-auth";
import { prisma } from "@/lib/prisma";

type BlogPostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "Post not found",
    };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.shortDescription,
  };
}

function coverImageFor(slug: string, existing?: string | null) {
  if (existing) return existing;
  return `https://picsum.photos/seed/${encodeURIComponent(slug)}/1600/900`;
}

type Neighbour = { slug: string; title: string } | null;

function PostNeighbours({
  next,
  previous,
  series,
}: {
  next: Neighbour;
  previous: Neighbour;
  series: { slug: string; title: string } | null;
}) {
  if (!next && !previous) return null;

  const label =
    "text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted)]";
  const title =
    "font-display text-lg leading-snug text-[var(--color-ink)] transition group-hover:underline group-hover:decoration-[var(--color-hairline)] group-hover:underline-offset-4";

  return (
    <nav
      aria-label={series ? `More from ${series.title}` : "More posts"}
      className="grid grid-cols-2 gap-6 border-t border-[var(--color-hairline)] pt-8 max-[640px]:grid-cols-1"
    >
      {previous ? (
        <Link href={`/blog/${previous.slug}`} className="group grid content-start gap-2">
          <span className={label}>← {series ? "Previous part" : "Older post"}</span>
          <span className={title}>{previous.title}</span>
        </Link>
      ) : (
        <span className="max-[640px]:hidden" />
      )}
      {next ? (
        <Link
          href={`/blog/${next.slug}`}
          className="group grid content-start gap-2 text-right max-[640px]:text-left"
        >
          <span className={label}>{series ? "Next part" : "Newer post"} →</span>
          <span className={title}>{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}

const sideHeading =
  "text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)]";

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlugOrNotFound(slug);
  const currentReader = await getCurrentReader();

  if (currentReader) {
    await trackReadingHistory(post.id);
  }

  // Everyone sees approved comments. A reader additionally sees their own
  // pending one, so they can tell it was received rather than swallowed.
  const commentVisibility = currentReader
    ? {
        OR: [
          { status: CommentStatus.APPROVED },
          { status: CommentStatus.PENDING, userId: currentReader.id },
        ],
      }
    : { status: CommentStatus.APPROVED };

  const [
    relatedPosts,
    neighbours,
    comments,
    reactionCounts,
    currentReaction,
    savedPost,
    latestPosts,
    categories,
  ] = await Promise.all([
    getRelatedPosts(post, 2),
    getPostNeighbours(post),
    prisma.comment.findMany({
      where: {
        postId: post.id,
        parentId: null,
        ...commentVisibility,
      },
      include: {
        user: {
          select: { email: true, name: true, role: true },
        },
        replies: {
          where: commentVisibility,
          include: {
            user: {
              select: { email: true, name: true, role: true },
            },
            replies: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reaction.groupBy({
      by: ["type"],
      where: { postId: post.id },
      _count: { type: true },
    }),
    currentReader
      ? prisma.reaction.findFirst({
          where: { postId: post.id, userId: currentReader.id },
          select: { type: true },
        })
      : null,
    currentReader
      ? prisma.savedPost.findUnique({
          where: {
            postId_userId: { postId: post.id, userId: currentReader.id },
          },
        })
      : null,
    getPublishedPosts(5),
    getCategoriesWithPosts(),
  ]);

  const recentPosts = latestPosts.filter((p) => p.id !== post.id).slice(0, 4);
  const authorName = post.author.name || "Tejaswi";

  return (
    <PageShell>
      <ReadingProgress />

      <article className="px-6 max-[640px]:px-4">
        <header className="mx-auto w-[min(100%,860px)] pt-[clamp(40px,6vw,88px)] pb-[clamp(32px,4vw,56px)] text-center">
          <h1 className="font-display text-[clamp(2.3rem,5vw,4.2rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[var(--color-ink)]">
            {post.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
            <Link
              href={`/category/${post.category.slug}`}
              className="text-[var(--color-ink)] transition hover:underline hover:underline-offset-4"
            >
              {post.category.name}
            </Link>
            <span aria-hidden="true" className="text-[var(--color-hairline)]">/</span>
            <time dateTime={post.publishedAt?.toISOString()}>
              {formatPostDate(post.publishedAt)}
            </time>
            <span aria-hidden="true" className="text-[var(--color-hairline)]">/</span>
            <span>By {authorName}</span>
            <span aria-hidden="true" className="text-[var(--color-hairline)]">/</span>
            <span>{post.readingTimeMinutes} min read</span>
          </div>
          {post.series ? (
            <p className="mt-3 text-[13px] text-[var(--color-muted)]">
              Part of the series{" "}
              <Link
                href={`/series/${post.series.slug}`}
                className="text-[var(--color-ink)] underline decoration-[var(--color-hairline)] underline-offset-4 transition hover:decoration-[var(--color-ink)]"
              >
                {post.series.title}
              </Link>
            </p>
          ) : null}
        </header>

        <div className="mx-auto grid w-[min(100%,1200px)] gap-12 border-t border-[var(--color-hairline)] pt-[clamp(32px,4vw,48px)] pb-[clamp(56px,8vw,104px)] min-[1100px]:grid-cols-[200px_minmax(0,1fr)_220px]">
          <div className="hidden min-[1100px]:block">
            <div className="sticky top-24">
              <AuthorCard author={post.author} layout="side" />
            </div>
          </div>

          <div className="mx-auto grid w-full min-w-0 max-w-[700px] content-start gap-10">
            <figure className="relative aspect-[3/2] w-full overflow-hidden rounded-media bg-[var(--color-surface)]">
              <Image
                src={coverImageFor(post.slug, post.coverImageUrl)}
                alt=""
                fill
                priority
                className="object-cover"
                sizes="(max-width: 760px) 100vw, 700px"
              />
            </figure>

            <p className="font-serif text-[1.3rem] italic leading-[1.55] text-[var(--color-muted)]">
              {post.shortDescription}
            </p>

            <FormattedContent content={post.content} />

            {post.authorNote || post.behindThePost ? (
              <div className="grid gap-6 rounded-media bg-[var(--color-surface)] p-6">
                {post.authorNote ? (
                  <section>
                    <h2 className={sideHeading}>Author note</h2>
                    <p className="mt-2 font-serif text-[1.1rem] italic leading-[1.7] text-[var(--color-ink)]">
                      {post.authorNote}
                    </p>
                  </section>
                ) : null}
                {post.behindThePost ? (
                  <section>
                    <h2 className={sideHeading}>Behind the post</h2>
                    <p className="mt-2 text-[15px] leading-[1.75] text-[var(--color-muted)]">
                      {post.behindThePost}
                    </p>
                  </section>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-5 border-t border-[var(--color-hairline)] pt-6">
              {post.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(({ tag }) => (
                    <Link
                      key={tag.id}
                      href={`/tag/${tag.slug}`}
                      className="rounded-full bg-[var(--color-surface)] px-3.5 py-1.5 text-[13px] text-[var(--color-muted)] transition hover:bg-[var(--color-hairline)] hover:text-[var(--color-ink)]"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              ) : null}
              <ShareLinks title={post.title} url={`${SITE_URL}/blog/${post.slug}`} />
            </div>

            <div className="min-[1100px]:hidden">
              <AuthorCard author={post.author} layout="box" />
            </div>

            <PostNeighbours
              next={neighbours.next}
              previous={neighbours.previous}
              series={post.series}
            />

            <PostInteractions
              comments={comments}
              currentReaction={currentReaction?.type}
              currentUserId={currentReader?.id}
              isSaved={!!savedPost}
              postId={post.id}
              reactionCounts={reactionCounts.map((reaction) => ({
                type: reaction.type,
                count: reaction._count.type,
              }))}
              slug={post.slug}
            />
          </div>

          <div className="hidden min-[1100px]:block">
            <div className="sticky top-24 grid gap-10">
              {recentPosts.length > 0 ? (
                <section className="grid gap-4">
                  <h2 className={sideHeading}>Recent posts</h2>
                  <ul className="grid gap-5">
                    {recentPosts.map((recent) => (
                      <li key={recent.id}>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {recent.category.name}
                        </p>
                        <Link
                          href={`/blog/${recent.slug}`}
                          className="mt-1 block font-display text-[1.05rem] leading-snug text-[var(--color-ink)] transition hover:underline hover:decoration-[var(--color-hairline)] hover:underline-offset-4"
                        >
                          {recent.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="grid gap-3">
                <h2 className={sideHeading}>Categories</h2>
                <ul className="grid gap-2 text-[13px]">
                  {categories
                    .filter((category) => category.posts.length > 0)
                    .map((category) => (
                      <li key={category.id}>
                        <Link
                          href={`/category/${category.slug}`}
                          className="flex justify-between gap-3 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
                        >
                          {category.name}
                          <span>{category.posts.length}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </article>

      {relatedPosts.length > 0 ? (
        <section className="border-t border-[var(--color-hairline)] px-6 py-[clamp(56px,8vw,96px)] max-[640px]:px-4">
          <div className="mx-auto w-[min(100%,960px)]">
            <h2 className="mb-10 font-display text-[clamp(1.7rem,3vw,2.3rem)] font-normal leading-none tracking-[-0.015em] text-[var(--color-ink)]">
              Related posts
            </h2>
            <div className="grid grid-cols-2 gap-x-[clamp(24px,4vw,48px)] gap-y-12 max-[680px]:grid-cols-1">
              {relatedPosts.map((related) => (
                <PostCard key={related.id} post={related} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
