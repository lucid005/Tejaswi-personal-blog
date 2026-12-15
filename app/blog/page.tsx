import type { Metadata } from "next";
import ArchiveControls from "@/components/blog/ArchiveControls";
import Pagination from "@/components/blog/Pagination";
import PageShell from "@/components/PageShell";
import PostGrid from "@/components/PostGrid";
import SectionHeading from "@/components/SectionHeading";
import { ARCHIVE_PAGE_SIZE, archiveHref, clampPage } from "@/lib/archive";
import {
  PublishedPostSort,
  countPublishedPosts,
  getArchiveFilters,
  getPublishedPosts,
} from "@/lib/posts";

type BlogPageProps = {
  searchParams: Promise<{
    category?: string;
    page?: string;
    sort?: string;
    tag?: string;
  }>;
};

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Archive",
  description: "Every published essay, note, and observation.",
};

function getSort(value?: string): PublishedPostSort {
  if (
    value === "newest" ||
    value === "oldest" ||
    value === "title" ||
    value === "reading"
  ) {
    return value;
  }
  return "newest";
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const sort = getSort(params.sort);
  const filters = { category: params.category, tag: params.tag, sort };
  const [{ categories, tags }, total] = await Promise.all([
    getArchiveFilters(),
    countPublishedPosts(filters),
  ]);
  const totalPages = Math.ceil(total / ARCHIVE_PAGE_SIZE);
  const page = clampPage(params.page, totalPages);
  const posts = await getPublishedPosts({
    ...filters,
    take: ARCHIVE_PAGE_SIZE,
    skip: (page - 1) * ARCHIVE_PAGE_SIZE,
  });

  return (
    <PageShell>
      <section className="px-6 pt-[clamp(40px,6vw,80px)] pb-[clamp(16px,3vw,32px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1200px)]">
          <SectionHeading
            title="Archive"
            description={
              params.category || params.tag
                ? `${total} ${total === 1 ? "piece matches" : "pieces match"} these filters.`
                : `Every published piece, ${total} in all.`
            }
          />
          <ArchiveControls
            categories={categories.map((category) => ({
              label: category.name,
              value: category.slug,
            }))}
            currentCategory={params.category}
            currentSort={sort}
            currentTag={params.tag}
            tags={tags.map((tag) => ({
              label: tag.name,
              value: tag.slug,
            }))}
          />
          <PostGrid
            posts={posts}
            emptyTitle="Nothing matches"
            emptyDescription="Try another category, or clear the tag filter."
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            hrefFor={(n) => archiveHref({ ...filters, page: n })}
          />
        </div>
      </section>
    </PageShell>
  );
}
