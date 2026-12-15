import Link from "next/link";
import Navbar from "@/components/Navbar";
import NewsletterSignup from "@/components/newsletter/NewsletterSignup";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/viewer";

type PageShellProps = {
  children: React.ReactNode;
};

const footerLinks = [
  { label: "Latest", href: "/" },
  { label: "Archive", href: "/blog" },
  { label: "Series", href: "/series" },
  { label: "About", href: "/about" },
  { label: "Search", href: "/search" },
];

export default async function PageShell({ children }: PageShellProps) {
  const viewer = await getViewer();
  // Signed out: always offer Subscribe. Signed in: ask the subscriber list,
  // the same record the account switch and the admin Remove button change.
  const subscribed =
    viewer && !viewer.isAdmin
      ? !!(
          await prisma.newsletterSubscriber.findUnique({
            where: { email: viewer.email.toLowerCase() },
            select: { active: true },
          })
        )?.active
      : false;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <Navbar viewer={viewer} showSubscribe={!viewer?.isAdmin && !subscribed} />
      <main className="flex-1">{children}</main>
      <footer className="px-6 pt-[clamp(48px,6vw,80px)] pb-8 max-[640px]:px-4">
        <div className="mx-auto grid w-[min(100%,1200px)] gap-12">
          <section
            id="subscribe"
            aria-labelledby="newsletter-heading"
            className="grid scroll-mt-24 grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-end gap-8 rounded-media bg-[var(--color-surface)] p-[clamp(24px,4vw,48px)] max-[900px]:grid-cols-1"
          >
            <div>
              <h2
                id="newsletter-heading"
                className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.01em] text-[var(--color-ink)]"
              >
                New essays by email
              </h2>
              <p className="mt-3 max-w-[42ch] text-[15px] leading-6 text-[var(--color-muted)]">
                Leave your name and email to hear when something new is
                published.
              </p>
            </div>
            <NewsletterSignup />
          </section>

          <div className="grid grid-cols-[1fr_auto] items-end gap-6 max-[640px]:grid-cols-1">
            <div>
              <Link
                href="/"
                className="font-display text-[26px] leading-none tracking-[-0.01em] text-[var(--color-ink)]"
              >
                Tejaswi
              </Link>
              <p className="mt-3 max-w-[38ch] text-sm leading-6 text-[var(--color-muted)]">
                A personal archive of essays, reading notes, and small
                observations. Written slowly, kept quiet.
              </p>
            </div>
            <nav
              aria-label="Footer"
              className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--color-muted)]"
            >
              {footerLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition hover:text-[var(--color-ink)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-hairline)] pt-6 text-xs text-[var(--color-muted)]">
            <p>© {new Date().getFullYear()} Tejaswi. Written by hand.</p>
            <a
              href="/feed.xml"
              className="uppercase tracking-[0.14em] transition hover:text-[var(--color-ink)]"
            >
              RSS
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
