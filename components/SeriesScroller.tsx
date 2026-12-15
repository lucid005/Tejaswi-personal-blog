"use client";

import { useRef } from "react";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";

const arrow =
  "grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[var(--color-hairline)] text-[var(--color-ink)] transition hover:border-[var(--color-ink)] active:translate-y-px";

/** A heading with previous/next arrows over a native scroll-snap row. */
export default function SeriesScroller({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);

  function scroll(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h2 className="font-display text-[clamp(1.7rem,3vw,2.3rem)] font-normal leading-none tracking-[-0.015em] text-[var(--color-ink)]">
          {title}
        </h2>
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll back" onClick={() => scroll(-1)} className={arrow}>
            <PiArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Scroll forward" onClick={() => scroll(1)} className={arrow}>
            <PiArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        role="region"
        aria-label={title}
        tabIndex={0}
        className="-mx-1 flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  );
}
