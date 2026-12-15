import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import PostGrid from "@/components/PostGrid";
import SectionHeading from "@/components/SectionHeading";
import { getPostsByTagSlug } from "@/lib/posts";

type TagPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getPostsByTagSlug(slug);

  return {
    title: `#${tag.name}`,
    description: `Browse posts tagged ${tag.name} by Tejaswi.`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const tag = await getPostsByTagSlug(slug);

  return (
    <PageShell>
      <section className="px-6 pt-[clamp(40px,6vw,80px)] pb-[clamp(16px,3vw,32px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1200px)]">
          <SectionHeading
            eyebrow="Tag"
            title={`#${tag.name}`}
            description={`${tag.posts.length} ${tag.posts.length === 1 ? "post" : "posts"} with this tag.`}
          />
          <PostGrid
            emptyDescription="Posts with this tag will appear here once published."
            posts={tag.posts}
          />
        </div>
      </section>
    </PageShell>
  );
}
