import TopicList from "@/components/admin/TopicList";
import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <TopicList
      kind="category"
      items={categories.map((c) => ({ ...c, postCount: c._count.posts }))}
    />
  );
}
