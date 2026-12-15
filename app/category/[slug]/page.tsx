import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import PostGrid from "@/components/PostGrid";
import SectionHeading from "@/components/SectionHeading";
import { getPostsByCategorySlug } from "@/lib/posts";

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPostsByCategorySlug(slug);

  return {
    title: category.name,
    description:
      category.description || `Browse ${category.name} posts by Tejaswi.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getPostsByCategorySlug(slug);

  return (
    <PageShell>
      <section className="px-6 pt-[clamp(40px,6vw,80px)] pb-[clamp(16px,3vw,32px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1200px)]">
          <SectionHeading
            eyebrow="Category"
            title={category.name}
            description={category.description || "Published writing by category."}
          />
          <PostGrid
            emptyDescription="Posts in this category will appear here once published."
            posts={category.posts}
          />
        </div>
      </section>
    </PageShell>
  );
}
