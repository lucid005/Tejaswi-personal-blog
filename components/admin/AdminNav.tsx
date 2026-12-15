"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/comments", label: "Comments" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/tags", label: "Tags" },
  { href: "/admin/series", label: "Series" },
  { href: "/admin/subscribers", label: "Subscribers" },
];

export default function AdminNav({
  waitingComments,
}: {
  waitingComments: number;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Studio"
      className="sticky top-[88px] grid gap-1 max-[900px]:static max-[900px]:flex max-[900px]:min-w-max"
    >
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between gap-3 border-l-2 px-3 py-2 font-mono text-[12px] uppercase tracking-[0.14em] transition max-[900px]:border-b-2 max-[900px]:border-l-0 ${
              active
                ? "border-accent bg-surface text-ink"
                : "border-transparent text-muted hover:bg-surface hover:text-ink"
            }`}
          >
            {item.label}
            {item.href === "/admin/comments" && waitingComments > 0 ? (
              <span
                aria-label={`${waitingComments} waiting`}
                className="min-w-5 bg-accent px-1.5 text-center text-[11px] leading-5 tracking-normal text-paper"
              >
                {waitingComments}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
