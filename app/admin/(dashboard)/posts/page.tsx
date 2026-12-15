import Link from "next/link";
import ConfirmButton from "@/components/admin/ConfirmButton";
import * as ui from "@/components/admin/ui";
import { PostStatus } from "@/generated/prisma/client";
import { postState, type PostState } from "@/lib/post-visibility";
import { formatPostDate } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { deletePostAction, setPostStatusAction } from "./actions";

const tabs: { key: PostState | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Drafts" },
  { key: "scheduled", label: "Scheduled" },
  { key: "published", label: "Published" },
  { key: "archived", label: "Archived" },
];

const stateLabel: Record<PostState, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  archived: "Archived",
};

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const { show } = await searchParams;
  const current = tabs.find((tab) => tab.key === show)?.key ?? "all";

  // ponytail: loads every post and filters here; fine for one author's blog,
  // move the filter into the query if the library reaches thousands.
  const posts = (
    await prisma.post.findMany({
      include: { category: true, series: true },
      orderBy: { updatedAt: "desc" },
    })
  ).map((post) => ({ ...post, state: postState(post) }));

  const shown =
    current === "all" ? posts : posts.filter((p) => p.state === current);

  return (
    <section>
      <div className="flex items-end justify-between gap-4 max-[640px]:flex-col max-[640px]:items-start">
        <h1 className={ui.pageTitle}>Posts</h1>
        <Link href="/admin/posts/new" className={ui.primaryButton}>
          New post
        </Link>
      </div>

      <nav
        aria-label="Filter posts"
        className="mt-8 flex flex-wrap gap-1 border-b border-hairline"
      >
        {tabs.map((tab) => {
          const count =
            tab.key === "all"
              ? posts.length
              : posts.filter((p) => p.state === tab.key).length;
          const active = tab.key === current;
          return (
            <Link
              key={tab.key}
              aria-current={active ? "page" : undefined}
              href={
                tab.key === "all"
                  ? "/admin/posts"
                  : `/admin/posts?show=${tab.key}`
              }
              className={`-mb-px border-b-2 px-3 py-2 text-sm transition ${
                active
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab.label} <span className="text-subtle">{count}</span>
            </Link>
          );
        })}
      </nav>

      {shown.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-serif text-2xl text-ink">Nothing here</p>
          <p className={`${ui.hint} mt-2`}>
            {current === "all"
              ? "Write the first post to start the library."
              : "No posts in this group yet."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-hairline">
          {shown.map((post) => (
            <li
              key={post.id}
              className="grid grid-cols-[1fr_auto] gap-6 py-5 max-[720px]:grid-cols-1"
            >
              <div className="min-w-0">
                <p className={ui.meta}>
                  <span
                    className={
                      post.state === "published" ? "text-accent" : "text-ink"
                    }
                  >
                    {stateLabel[post.state]}
                    {post.state === "scheduled"
                      ? ` for ${formatPostDate(post.publishedAt)}`
                      : ""}
                    {post.state === "published"
                      ? ` ${formatPostDate(post.publishedAt)}`
                      : ""}
                  </span>
                  {"  /  "}
                  {post.category.name}
                  {post.series ? `  /  ${post.series.title}` : ""}
                </p>
                <Link
                  href={`/admin/posts/${post.id}/edit`}
                  className="mt-2 block font-serif text-[1.6rem] leading-tight text-ink hover:text-accent"
                >
                  {post.title}
                </Link>
                <p className="mt-1 line-clamp-2 max-w-[64ch] text-[15px] leading-6 text-muted">
                  {post.shortDescription}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <Link
                  href={`/admin/posts/${post.id}/edit`}
                  className={ui.secondaryButton}
                >
                  Edit
                </Link>
                {post.state === "published" ? (
                  <Link href={`/blog/${post.slug}`} className={ui.quietButton}>
                    View ↗
                  </Link>
                ) : null}
                <form action={setPostStatusAction}>
                  <input name="id" type="hidden" value={post.id} />
                  {post.state === "archived" ? (
                    <button
                      className={ui.quietButton}
                      name="status"
                      type="submit"
                      value={PostStatus.DRAFT}
                    >
                      Restore to drafts
                    </button>
                  ) : (
                    <button
                      className={ui.quietButton}
                      name="status"
                      type="submit"
                      value={PostStatus.ARCHIVED}
                    >
                      Archive
                    </button>
                  )}
                </form>
                <form action={deletePostAction}>
                  <input name="id" type="hidden" value={post.id} />
                  <ConfirmButton
                    className={ui.dangerButton}
                    message={`Delete "${post.title}" for good? Its comments and reactions go too. This cannot be undone. To just hide it, use Archive instead.`}
                  >
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
