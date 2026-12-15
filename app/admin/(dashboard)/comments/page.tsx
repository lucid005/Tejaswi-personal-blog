import Link from "next/link";
import ConfirmButton from "@/components/admin/ConfirmButton";
import * as ui from "@/components/admin/ui";
import { CommentStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  deleteAdminCommentAction,
  replyAsAdminAction,
  setCommentStatusAction,
} from "./actions";

export default async function AdminCommentsPage() {
  const comments = await prisma.comment.findMany({
    include: {
      post: {
        select: {
          id: true,
          slug: true,
          title: true,
        },
      },
      user: {
        select: {
          email: true,
          name: true,
          role: true,
        },
      },
      parent: {
        select: {
          id: true,
          content: true,
        },
      },
    },
    // PENDING is first in the enum, so ascending puts what needs Tejaswi's
    // attention at the top.
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const pendingCount = comments.filter(
    (comment) => comment.status === CommentStatus.PENDING,
  ).length;

  return (
    <section>
      <h1 className={ui.pageTitle}>Comments</h1>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
        {pendingCount === 0
          ? "Nothing waiting for you"
          : `${pendingCount} awaiting your approval`}
      </p>

      <div className="mt-8 divide-y divide-hairline border-y border-hairline">
        {comments.map((comment) => (
          <article
            className={`py-6 ${comment.status === CommentStatus.PENDING ? "border-l-2 border-l-accent pl-4" : ""}`}
            key={comment.id}
          >
            <div className="flex items-start justify-between gap-5 max-[720px]:grid">
              <div>
                <p className={ui.meta}>
                  {comment.user.role.toLowerCase()} /{" "}
                  {comment.status.toLowerCase()}
                </p>
                <h2 className="mt-2 font-serif text-2xl leading-tight text-ink">
                  {comment.user.name || comment.user.email}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  On{" "}
                  <Link
                    className="text-accent underline underline-offset-4 hover:text-ink"
                    href={`/blog/${comment.post.slug}`}
                  >
                    {comment.post.title}
                  </Link>
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {comment.status !== CommentStatus.APPROVED ? (
                  <form action={setCommentStatusAction}>
                    <input name="commentId" type="hidden" value={comment.id} />
                    <input
                      name="slug"
                      type="hidden"
                      value={comment.post.slug}
                    />
                    <input
                      name="status"
                      type="hidden"
                      value={CommentStatus.APPROVED}
                    />
                    <button className={ui.primaryButton} type="submit">
                      Approve
                    </button>
                  </form>
                ) : null}

                {comment.status !== CommentStatus.HIDDEN ? (
                  <form action={setCommentStatusAction}>
                    <input name="commentId" type="hidden" value={comment.id} />
                    <input
                      name="slug"
                      type="hidden"
                      value={comment.post.slug}
                    />
                    <input
                      name="status"
                      type="hidden"
                      value={CommentStatus.HIDDEN}
                    />
                    <button className={ui.quietButton} type="submit">
                      Hide
                    </button>
                  </form>
                ) : (
                  <form action={setCommentStatusAction}>
                    <input name="commentId" type="hidden" value={comment.id} />
                    <input
                      name="slug"
                      type="hidden"
                      value={comment.post.slug}
                    />
                    <input
                      name="status"
                      type="hidden"
                      value={CommentStatus.PENDING}
                    />
                    <button className={ui.quietButton} type="submit">
                      Return to queue
                    </button>
                  </form>
                )}

                <form action={deleteAdminCommentAction}>
                  <input name="commentId" type="hidden" value={comment.id} />
                  <input name="slug" type="hidden" value={comment.post.slug} />
                  <ConfirmButton
                    className={ui.dangerButton}
                    message="Delete this comment and its replies for good? To just take it off the post, use Hide instead."
                  >
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </div>

            {comment.parent ? (
              <p className="mt-4 border-l-2 border-hairline pl-4 text-sm leading-6 text-muted">
                Replying to: {comment.parent.content}
              </p>
            ) : null}

            <p className="mt-4 max-w-[70ch] whitespace-pre-wrap text-base leading-7 text-ink">
              {comment.content}
            </p>

            <details className="mt-4">
              <summary className={`${ui.meta} cursor-pointer hover:text-ink`}>
                Reply
              </summary>
              <form
                action={replyAsAdminAction}
                className="mt-3 grid max-w-2xl gap-3"
              >
                <input name="parentId" type="hidden" value={comment.id} />
                <input name="postId" type="hidden" value={comment.post.id} />
                <input name="slug" type="hidden" value={comment.post.slug} />
                <textarea
                  aria-label="Your reply"
                  className={`${ui.input} min-h-[96px] resize-y leading-6`}
                  name="content"
                  required
                />
                <button
                  className={`${ui.primaryButton} justify-self-start`}
                  type="submit"
                >
                  Post reply
                </button>
              </form>
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}
