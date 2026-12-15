"use client";

import { useActionState } from "react";
import {
  saveTopicAction,
  type TopicFormState,
  type TopicKind,
} from "@/app/admin/(dashboard)/topics/actions";
import * as ui from "@/components/admin/ui";

const initialState: TopicFormState = { error: null, saved: 0 };

export default function TopicForm({
  item,
  kind,
  submitLabel,
  withDescription,
}: {
  item?: { id: string; name: string; slug: string; description: string | null };
  kind: TopicKind;
  submitLabel: string;
  withDescription: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    saveTopicAction,
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-3">
      <input name="kind" type="hidden" value={kind} />
      {item ? <input name="id" type="hidden" value={item.id} /> : null}
      <div className="grid grid-cols-2 gap-3 max-[640px]:grid-cols-1">
        <label className={ui.label}>
          Name
          <input
            className={ui.input}
            defaultValue={item?.name}
            name="name"
            required
          />
        </label>
        {item ? (
          <label className={ui.label}>
            URL name
            <input className={ui.input} defaultValue={item.slug} name="slug" />
          </label>
        ) : null}
      </div>
      {withDescription ? (
        <label className={ui.label}>
          Description
          <textarea
            className={`${ui.input} min-h-[72px] resize-y leading-6`}
            defaultValue={item?.description ?? ""}
            name="description"
          />
        </label>
      ) : null}
      {state.error ? (
        <p role="alert" className={ui.errorBox}>
          {state.error}
        </p>
      ) : state.saved > 0 ? (
        <p role="status" className="text-sm text-accent">
          Saved.
        </p>
      ) : null}
      <div>
        <button className={ui.primaryButton} disabled={isPending} type="submit">
          {isPending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
