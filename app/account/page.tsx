import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageShell from "@/components/PageShell";
import ReaderDashboard from "@/components/reader/ReaderDashboard";
import SectionHeading from "@/components/SectionHeading";
import { prisma } from "@/lib/prisma";
import { getCurrentReader } from "@/lib/reader-auth";

export const metadata: Metadata = {
  title: "Your reader space | Tejaswi",
  description: "Your saved pieces, reactions, notes, and reading history.",
};

const postSelect = {
  slug: true,
  title: true,
  shortDescription: true,
  publishedAt: true,
} as const;

export default async function AccountPage() {
  const reader = await getCurrentReader();

  if (!reader) {
    redirect("/login?next=/account");
  }

  const [savedPosts, history, reactions, comments] = await Promise.all([
    prisma.savedPost.findMany({
      where: { userId: reader.id },
      include: { post: { select: postSelect } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.readingHistory.findMany({
      where: { userId: reader.id },
      include: { post: { select: postSelect } },
      orderBy: { lastReadAt: "desc" },
      take: 6,
    }),
    prisma.reaction.findMany({
      where: { userId: reader.id },
      include: { post: { select: postSelect } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.comment.findMany({
      where: { userId: reader.id },
      include: { post: { select: postSelect } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <PageShell>
      <section className="px-6 py-[clamp(48px,7vw,110px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1100px)]">
          <SectionHeading
            eyebrow="Reader"
            title="Your reader space"
            description="Everything you saved, reacted to, wrote on, and opened recently."
          />
          <ReaderDashboard
            comments={comments}
            history={history}
            reactions={reactions}
            savedPosts={savedPosts}
          />
        </div>
      </section>
    </PageShell>
  );
}
