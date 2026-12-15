"use client";

import { useState } from "react";
import { PiCheck, PiLinkSimple, PiLinkedinLogo, PiXLogo } from "react-icons/pi";

const item =
  "inline-flex h-9 items-center gap-2 rounded-full border border-[var(--color-hairline)] px-3.5 text-[13px] text-[var(--color-muted)] transition hover:border-[var(--color-ink)] hover:text-[var(--color-ink)] active:translate-y-px";

export default function ShareLinks({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); nothing to do.
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)]">
        Share
      </span>
      <a
        className={item}
        href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodeURIComponent(title)}`}
        rel="noopener noreferrer"
        target="_blank"
      >
        <PiXLogo aria-hidden="true" className="h-4 w-4" />X
      </a>
      <a
        className={item}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        rel="noopener noreferrer"
        target="_blank"
      >
        <PiLinkedinLogo aria-hidden="true" className="h-4 w-4" />
        LinkedIn
      </a>
      <button type="button" onClick={copy} className={`${item} cursor-pointer`}>
        {copied ? (
          <PiCheck aria-hidden="true" className="h-4 w-4" />
        ) : (
          <PiLinkSimple aria-hidden="true" className="h-4 w-4" />
        )}
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
