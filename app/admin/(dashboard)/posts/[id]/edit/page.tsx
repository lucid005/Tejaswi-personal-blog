import Link from "next/link";
import { notFound } from "next/navigation";
import PostForm from "@/components/admin/PostForm";
import * as ui from "@/components/admin/ui";
import { postState } from "@/lib/post-visibility";
import { formatPostDate } from "@/lib/posts";
import { prisma } from "@/lib/prisma";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, categories, tags, seriesList] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { tags: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.series.findMany({ orderBy: { title: "asc" } }),
  ]);

  if (!post) {
    notFound();
  }

  const state = postState(post);
  const statusNote = {
    draft: "Draft, only you can see it",
    scheduled: `Scheduled for ${formatPostDate(post.publishedAt)}`,
    published: `Published ${formatPostDate(post.publishedAt)}`,
    archived: "Archived, hidden from readers",
  }[state];

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <Link className={`${ui.meta} hover:text-ink`} href="/admin/posts">
          ← All posts
        </Link>
        {state === "published" ? (
          <Link
            className={`${ui.meta} hover:text-ink`}
            href={`/blog/${post.slug}`}
          >
            View on site ↗
          </Link>
        ) : null}
      </div>
      <h1 className={`${ui.pageTitle} mb-8`}>Edit post</h1>
      <PostForm
        categories={categories}
        isLive={state === "published"}
        post={post}
        seriesList={seriesList.map((s) => ({ id: s.id, name: s.title }))}
        statusNote={statusNote}
        tags={tags}
      />
    </section>
  );
}
