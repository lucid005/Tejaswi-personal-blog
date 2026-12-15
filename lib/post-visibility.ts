import { PostStatus, Prisma } from "@/generated/prisma/client";

/**
 * The single rule for what the public may see: a Post is visible only once it
 * is published AND its publish date has arrived.
 *
 * The second half is what makes scheduling work — a post published with a
 * future date stays invisible until then, with no cron or queue involved.
 * Every public read path and both discovery routes inherit this, so a draft
 * cannot leak through a route that forgot to filter.
 */
export const publishedPostWhere = () =>
  ({
    status: PostStatus.PUBLISHED,
    publishedAt: {
      lte: new Date(),
    },
  }) satisfies Prisma.PostWhereInput;

export type PostState = "draft" | "scheduled" | "published" | "archived";

/** Where a post stands for the author, using the same rule as above. */
export function postState(post: {
  status: PostStatus;
  publishedAt: Date | null;
}): PostState {
  if (post.status === PostStatus.ARCHIVED) return "archived";
  if (post.status === PostStatus.DRAFT || !post.publishedAt) return "draft";
  return post.publishedAt > new Date() ? "scheduled" : "published";
}
