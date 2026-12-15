import Link from "next/link";
import PageShell from "@/components/PageShell";
import PostCard from "@/components/PostCard";
import PostGrid from "@/components/PostGrid";
import SeriesCard from "@/components/SeriesCard";
import SeriesScroller from "@/components/SeriesScroller";
import {
  getCategoriesWithPosts,
  getFeaturedPost,
  getPublishedPosts,
  getSeriesList,
} from "@/lib/posts";

export const dynamic = "force-dynamic";

const sectionHeading =
  "font-display text-[clamp(1.7rem,3vw,2.3rem)] font-normal leading-none tracking-[-0.015em] text-[var(--color-ink)]";

export default async function Page() {
  const [posts, featuredPost, categories, seriesList] = await Promise.all([
    getPublishedPosts(),
    getFeaturedPost(),
    getCategoriesWithPosts(),
    getSeriesList(),
  ]);

  const heroPost = featuredPost ?? posts[0];
  const rest = heroPost ? posts.filter((post) => post.id !== heroPost.id) : posts;
  const latest = rest.slice(0, 4);
  const more = rest.slice(4, 10);
  const series = seriesList.filter((item) => item.posts.length > 0);
  const topics = categories.filter((category) => category.posts.length > 0);

  return (
    <PageShell>
      <h1 className="sr-only">Tejaswi: essays, reading notes, and observations</h1>

      <section className="px-6 pt-[clamp(24px,4vw,48px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1200px)]">
          {heroPost ? (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <PostCard post={heroPost} priority variant="overlay" />
              {latest.length > 0 ? (
                <div>
                  <h2 className="mb-6 font-display text-[1.6rem] leading-none text-[var(--color-ink)]">
                    Latest
                  </h2>
                  <div className="grid gap-6">
                    {latest.map((post) => (
                      <PostCard key={post.id} post={post} variant="row" />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <PostGrid
              posts={[]}
              emptyTitle="No essays yet"
              emptyDescription="New writing will appear here as it is published."
            />
          )}
        </div>
      </section>

      {series.length > 0 ? (
        <section className="px-6 pt-[clamp(56px,8vw,104px)] max-[640px]:px-4">
          <div className="mx-auto w-[min(100%,1200px)] border-t border-[var(--color-hairline)] pt-[clamp(40px,5vw,56px)]">
            <SeriesScroller title="Series">
              {series.map((item) => (
                <SeriesCard
                  key={item.id}
                  series={item}
                  className="w-[min(78vw,320px)] shrink-0 snap-start"
                />
              ))}
            </SeriesScroller>
          </div>
        </section>
      ) : null}

      {more.length > 0 ? (
        <section className="px-6 pt-[clamp(56px,8vw,104px)] max-[640px]:px-4">
          <div className="mx-auto w-[min(100%,1200px)] border-t border-[var(--color-hairline)] pt-[clamp(40px,5vw,56px)]">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className={sectionHeading}>More writing</h2>
              <Link
                href="/blog"
                className="text-[13px] text-[var(--color-ink)] underline decoration-[var(--color-hairline)] underline-offset-4 transition hover:decoration-[var(--color-ink)]"
              >
                View all
              </Link>
            </div>
            <PostGrid posts={more} />
          </div>
        </section>
      ) : null}

      {topics.length > 0 ? (
        <section className="px-6 py-[clamp(56px,8vw,104px)] max-[640px]:px-4">
          <div className="mx-auto w-[min(100%,1200px)] border-t border-[var(--color-hairline)] pt-[clamp(40px,5vw,56px)]">
            <h2 className={`${sectionHeading} mb-8`}>Categories</h2>
            <ul className="flex flex-wrap gap-3">
              {topics.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="inline-flex items-center gap-3 rounded-full border border-[var(--color-hairline)] py-2 pr-2 pl-5 text-[15px] text-[var(--color-ink)] transition hover:border-[var(--color-ink)] active:translate-y-px"
                  >
                    {category.name}
                    <span className="grid h-7 min-w-7 place-items-center rounded-full bg-[var(--color-surface)] px-2 text-[12px] text-[var(--color-muted)]">
                      {category.posts.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
