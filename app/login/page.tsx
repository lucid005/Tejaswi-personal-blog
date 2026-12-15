import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ReaderAuthForms from "@/components/auth/ReaderAuthForms";
import PageShell from "@/components/PageShell";
import SectionHeading from "@/components/SectionHeading";
import { safeNext } from "@/lib/safe-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create a reader account for Tejaswi's writing archive.",
};

type LoginPageProps = {
  searchParams: Promise<{
    confirm?: string;
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { confirm, next } = await searchParams;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Already signed in: go where they were heading, or to their reader space.
  if (user) {
    redirect(next ? safeNext(next) : "/account");
  }

  return (
    <PageShell>
      <section className="px-6 py-[clamp(48px,7vw,110px)] max-[640px]:px-4">
        <div className="mx-auto w-[min(100%,1100px)]">
          <SectionHeading
            eyebrow="Sign in"
            title="Reader access"
            description="Save pieces, react, and build a reading history. Reading itself is always free. This is the small door for the rest."
          />
          {confirm === "failed" ? (
            <p
              role="alert"
              className="mb-6 rounded-media border border-[var(--color-danger)] bg-[var(--color-danger-soft)] px-4 py-3 text-sm leading-6 text-[var(--color-danger)]"
            >
              That confirmation link did not work. It may have expired, or been
              opened in a different browser. If you already confirmed your
              email, just sign in below.
            </p>
          ) : null}
          <ReaderAuthForms next={safeNext(next)} />
        </div>
      </section>
    </PageShell>
  );
}
