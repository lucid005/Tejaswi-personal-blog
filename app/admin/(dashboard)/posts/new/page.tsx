import Link from "next/link";
import PostForm from "@/components/admin/PostForm";
import * as ui from "@/components/admin/ui";
import { prisma } from "@/lib/prisma";

export default async function NewPostPage() {
  const [categories, tags, seriesList] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.series.findMany({ orderBy: { title: "asc" } }),
  ]);

  return (
    <section>
      <Link className={`${ui.meta} hover:text-ink`} href="/admin/posts">
        ← All posts
      </Link>
      <h1 className={`${ui.pageTitle} mb-8`}>New post</h1>
      <PostForm
        categories={categories}
        isLive={false}
        seriesList={seriesList.map((s) => ({ id: s.id, name: s.title }))}
        statusNote="Not saved yet"
        tags={tags}
      />
    </section>
  );
}
