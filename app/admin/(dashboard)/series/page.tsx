import TopicList from "@/components/admin/TopicList";
import { prisma } from "@/lib/prisma";

export default async function AdminSeriesPage() {
  const series = await prisma.series.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { title: "asc" },
  });

  return (
    <TopicList
      kind="series"
      items={series.map((s) => ({
        ...s,
        name: s.title,
        postCount: s._count.posts,
      }))}
    />
  );
}
