import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import SeriesCard from "@/components/SeriesCard";
import { getSeriesList } from "@/lib/posts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Series",
  description: "Connected writing grouped into slower reading paths.",
};

export default async function SeriesPage() {
  const series = (await getSeriesList()).filter((item) => item.posts.length > 0);

  return (
    <PageShell>
      <section className="px-6 py-[clamp(40px,6vw,84px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1200px)]">
          <SectionHeading
            title="Series"
            description="Connected posts, grouped when they belong to the same thread of thinking."
          />

          {series.length > 0 ? (
            <div className="grid grid-cols-3 gap-x-[clamp(24px,3vw,40px)] gap-y-12 max-[1000px]:grid-cols-2 max-[680px]:grid-cols-1">
              {series.map((item) => (
                <SeriesCard key={item.id} series={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-media bg-[var(--color-surface)] px-6 py-16 text-center">
              <h2 className="font-display text-3xl text-[var(--color-ink)]">
                No series yet
              </h2>
              <p className="mx-auto mt-3 max-w-[42ch] text-[15px] leading-7 text-[var(--color-muted)]">
                Series appear here once connected posts are published.
              </p>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
