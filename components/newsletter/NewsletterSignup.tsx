"use client";

import { useActionState } from "react";
import {
  NewsletterState,
  subscribeNewsletterAction,
} from "@/app/newsletter-actions";

const initialState: NewsletterState = {
  status: "idle",
  message: "",
};

const labelClass =
  "grid gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted)]";

const inputClass =
  "h-11 w-full min-w-0 rounded-full border border-[var(--color-hairline)] bg-[var(--color-paper)] px-4 text-[15px] normal-case tracking-normal text-[var(--color-ink)] outline-none transition focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-soft)]";

export default function NewsletterSignup() {
  const [state, formAction, isPending] = useActionState(
    subscribeNewsletterAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3 max-[720px]:grid-cols-1"
    >
      <label className={labelClass}>
        Name
        <input
          className={inputClass}
          name="name"
          required
          autoComplete="name"
        />
      </label>
      <label className={labelClass}>
        Email
        <input
          className={inputClass}
          name="email"
          required
          type="email"
          autoComplete="email"
        />
      </label>
      <button
        className="h-11 cursor-pointer rounded-full bg-[var(--color-ink)] px-6 font-sans text-[13px] font-medium text-[var(--color-paper)] whitespace-nowrap transition hover:bg-[var(--color-accent)] active:translate-y-px disabled:cursor-wait disabled:opacity-70"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Subscribing…" : "Subscribe"}
      </button>
      {state.message ? (
        <p
          className={`col-span-full text-sm ${
            state.status === "success"
              ? "text-[var(--color-accent)]"
              : "text-[var(--color-danger)]"
          }`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
