import Link from "next/link";
import * as ui from "@/components/admin/ui";
import { CommentStatus, PostStatus } from "@/generated/prisma/client";
import { formatPostDate } from "@/lib/posts";
import { prisma } from "@/lib/prisma";

function Panel({
  children,
  count,
  href,
  linkLabel,
  title,
}: {
  children: React.ReactNode;
  count: number;
  href: string;
  linkLabel: string;
  title: string;
}) {
  return (
    <section className={`${ui.panel} grid content-start gap-4 p-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={ui.sectionTitle}>
          {title} <span className="text-subtle">{count}</span>
        </h2>
        <Link href={href} className={`${ui.meta} hover:text-ink`}>
          {linkLabel} →
        </Link>
      </div>
      {children}
    </section>
  );
}

const row =
  "grid gap-1 border-t border-hairline pt-3 first:border-t-0 first:pt-0";

export default async function AdminDashboardPage() {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [waiting, waitingCount, drafts, draftCount, scheduled, newSubscribers] =
    await Promise.all([
      prisma.comment.findMany({
        where: { status: CommentStatus.PENDING },
        include: {
          post: { select: { title: true } },
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.comment.count({ where: { status: CommentStatus.PENDING } }),
      prisma.post.findMany({
        where: { status: PostStatus.DRAFT },
        select: { id: true, title: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 4,
      }),
      prisma.post.count({ where: { status: PostStatus.DRAFT } }),
      prisma.post.findMany({
        where: { status: PostStatus.PUBLISHED, publishedAt: { gt: now } },
        select: { id: true, title: true, publishedAt: true },
        orderBy: { publishedAt: "asc" },
      }),
      prisma.newsletterSubscriber.count({
        where: { active: true, createdAt: { gte: monthAgo } },
      }),
    ]);

  const nothingToDo = waitingCount + draftCount + scheduled.length === 0;

  return (
    <section>
      <div className="flex items-end justify-between gap-4 max-[640px]:flex-col max-[640px]:items-start">
        <div>
          <h1 className={ui.pageTitle}>Overview</h1>
          <p className={`${ui.hint} mt-3`}>
            {nothingToDo
              ? "All caught up. Nothing is waiting for you."
              : "What needs your attention, newest first."}
          </p>
        </div>
        <Link href="/admin/posts/new" className={ui.primaryButton}>
          New post
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 max-[1000px]:grid-cols-1">
        <Panel
          count={waitingCount}
          href="/admin/comments"
          linkLabel="Review"
          title="Comments waiting"
        >
          {waiting.length === 0 ? (
            <p className={ui.hint}>No comments are waiting for approval.</p>
          ) : (
            <ul className="grid gap-3">
              {waiting.map((comment) => (
                <li key={comment.id} className={row}>
                  <p className="line-clamp-2 text-[15px] leading-6 text-ink">
                    {comment.content}
                  </p>
                  <p className="text-sm text-muted">
                    {comment.user.name || comment.user.email} on{" "}
                    {comment.post.title}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          count={draftCount}
          href="/admin/posts?show=draft"
          linkLabel="All drafts"
          title="Drafts"
        >
          {drafts.length === 0 ? (
            <p className={ui.hint}>No unfinished drafts.</p>
          ) : (
            <ul className="grid gap-3">
              {drafts.map((post) => (
                <li key={post.id} className={row}>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="font-serif text-xl leading-tight text-ink hover:text-accent"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-muted">
                    Last edited {formatPostDate(post.updatedAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          count={scheduled.length}
          href="/admin/posts?show=scheduled"
          linkLabel="All scheduled"
          title="Coming up"
        >
          {scheduled.length === 0 ? (
            <p className={ui.hint}>Nothing is scheduled.</p>
          ) : (
            <ul className="grid gap-3">
              {scheduled.map((post) => (
                <li key={post.id} className={row}>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="font-serif text-xl leading-tight text-ink hover:text-accent"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-muted">
                    Goes live {formatPostDate(post.publishedAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          count={newSubscribers}
          href="/admin/subscribers"
          linkLabel="See all"
          title="New subscribers"
        >
          <p className={ui.hint}>
            {newSubscribers === 0
              ? "No new sign-ups in the last 30 days."
              : `${newSubscribers === 1 ? "1 person" : `${newSubscribers} people`} signed up in the last 30 days.`}
          </p>
        </Panel>
      </div>
    </section>
  );
}
