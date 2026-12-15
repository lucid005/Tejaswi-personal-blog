import TopicList from "@/components/admin/TopicList";
import { prisma } from "@/lib/prisma";

export default async function AdminTagsPage() {
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <TopicList
      kind="tag"
      items={tags.map((t) => ({
        ...t,
        description: null,
        postCount: t._count.posts,
      }))}
    />
  );
}
