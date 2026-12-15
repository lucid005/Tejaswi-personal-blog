import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import ReaderSettingsForms from "@/components/auth/ReaderSettingsForms";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your reader account.",
};

export default async function ReaderSettingsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account/settings");
  }

  const subscriber = user.email
    ? await prisma.newsletterSubscriber.findUnique({
        where: { email: user.email.toLowerCase() },
        select: { active: true },
      })
    : null;

  return (
    <PageShell>
      <section className="px-6 py-[clamp(48px,7vw,110px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,900px)]">
          <Link
            href="/account"
            className="inline-flex items-baseline gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
          >
            ← Back to your reader space
          </Link>
          <div className="mt-6">
            <SectionHeading
              eyebrow="Account"
              title="Settings"
              description="Your newsletter, your password, and signing out."
            />
          </div>
          <ReaderSettingsForms
            isSubscribed={!!subscriber?.active}
            userEmail={user.email}
          />
        </div>
      </section>
    </PageShell>
  );
}
