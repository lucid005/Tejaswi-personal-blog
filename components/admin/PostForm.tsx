"use client";

import { FormEvent, startTransition, useActionState, useState } from "react";
import {
  savePostAction,
  type PostFormState,
} from "@/app/admin/(dashboard)/posts/actions";
import CoverImageField from "@/components/admin/CoverImageField";
import * as ui from "@/components/admin/ui";
import FormattedContent from "@/components/FormattedContent";
import type { Prisma } from "@/generated/prisma/client";

type Option = { id: string; name: string };

type AdminPost = Prisma.PostGetPayload<{ include: { tags: true } }>;

type PostFormProps = {
  categories: Option[];
  post?: AdminPost;
  seriesList: Option[];
  /** Where the post stands now, e.g. "Draft" or "Published Jun 15, 2026". */
  statusNote: string;
  /** Whether readers can see the post right now. */
  isLive: boolean;
  tags: Option[];
};

const NEW = "__new";
const initialState: PostFormState = { error: null };

function toLocalInput(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function Section({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className={`${ui.panel} grid gap-5 p-5`}>
      <h2 className={ui.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

export default function PostForm({
  categories,
  isLive,
  post,
  seriesList,
  statusNote,
  tags,
}: PostFormProps) {
  const [state, formAction, isPending] = useActionState(
    savePostAction,
    initialState,
  );
  const [content, setContent] = useState(post?.content ?? "");
  const [category, setCategory] = useState(post?.categoryId ?? "");
  const [series, setSeries] = useState(post?.seriesId ?? "");
  const [scheduling, setScheduling] = useState(false);
  const selectedTags = new Set(post?.tags.map((tag) => tag.tagId));
  const scheduledAt =
    post?.publishedAt && post.publishedAt > new Date()
      ? post.publishedAt
      : null;

  // Submit by hand instead of <form action>, which would clear every field
  // after an error. The clicked button says what to do (draft, publish, schedule).
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(
      event.currentTarget,
      (event.nativeEvent as SubmitEvent).submitter,
    );
    const when = formData.get("scheduledFor");
    if (typeof when === "string" && when) {
      formData.set("scheduledFor", new Date(when).toISOString());
    }
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      {post ? <input name="id" type="hidden" value={post.id} /> : null}

      <section className={`${ui.panel} grid gap-5 p-5`}>
        <label className={ui.label}>
          Title
          <input
            className={`${ui.inputBase} w-full font-serif text-2xl`}
            defaultValue={post?.title}
            name="title"
            required
          />
        </label>
        <label className={ui.label}>
          Short description
          <textarea
            className={`${ui.input} min-h-[88px] resize-y leading-6`}
            defaultValue={post?.shortDescription}
            name="shortDescription"
            required
          />
          <span className={ui.hint}>
            Shown on post cards and in search results.
          </span>
        </label>
      </section>

      <section className={`${ui.panel} p-5`}>
        <div className="grid grid-cols-2 gap-5 max-[1100px]:grid-cols-1">
          <label className={ui.label}>
            Text
            <textarea
              className={`${ui.inputBase} min-h-[560px] w-full resize-y font-mono text-[14px] leading-7`}
              defaultValue={post?.content}
              name="content"
              onChange={(event) => setContent(event.target.value)}
              required
            />
            <span className={ui.hint}>
              Start a line with # for a heading, ## for a subheading, &gt; for a
              quote and - for a list item. Leave an empty line between
              paragraphs.
            </span>
          </label>
          <div className="grid content-start gap-2">
            <p className={ui.label}>Preview</p>
            <div className="max-h-[640px] min-h-[560px] overflow-y-auto border border-hairline bg-surface px-6 py-5">
              {content.trim() ? (
                <FormattedContent content={content} />
              ) : (
                <p className={ui.hint}>
                  The post will appear here as you write.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <Section title="Where it belongs">
        <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
          <div className="grid content-start gap-3">
            <label className={ui.label}>
              Category
              <select
                className={ui.input}
                name="categoryId"
                onChange={(event) => setCategory(event.target.value)}
                required
                value={category}
              >
                <option value="">Choose a category</option>
                {categories.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
                <option value={NEW}>+ New category…</option>
              </select>
            </label>
            {category === NEW ? (
              <label className={ui.label}>
                New category name
                <input
                  autoFocus
                  className={ui.input}
                  name="newCategory"
                  required
                />
              </label>
            ) : null}
          </div>
          <div className="grid content-start gap-3">
            <label className={ui.label}>
              Series
              <select
                className={ui.input}
                name="seriesId"
                onChange={(event) => setSeries(event.target.value)}
                value={series}
              >
                <option value="">Not part of a series</option>
                {seriesList.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
                <option value={NEW}>+ New series…</option>
              </select>
            </label>
            {series === NEW ? (
              <label className={ui.label}>
                New series title
                <input
                  autoFocus
                  className={ui.input}
                  name="newSeries"
                  required
                />
              </label>
            ) : null}
          </div>
        </div>
        <fieldset className="grid gap-3">
          <legend className={`${ui.label} mb-3`}>Tags</legend>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <label
                className="flex min-h-10 cursor-pointer items-center gap-2 border border-hairline px-3 text-sm text-ink has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
                key={tag.id}
              >
                <input
                  className="accent-[var(--color-accent)]"
                  defaultChecked={selectedTags.has(tag.id)}
                  name="tagIds"
                  type="checkbox"
                  value={tag.id}
                />
                {tag.name}
              </label>
            ))}
          </div>
          <label className={ui.label}>
            New tags
            <input
              className={ui.input}
              name="newTags"
              placeholder="e.g. Poetry, Mumbai"
            />
            <span className={ui.hint}>Separate several with commas.</span>
          </label>
        </fieldset>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink">
          <label className="flex items-center gap-2">
            <input
              className="accent-[var(--color-accent)]"
              defaultChecked={post?.featured}
              name="featured"
              type="checkbox"
            />
            Feature on the home page
          </label>
          <label className="flex items-center gap-2">
            <input
              className="accent-[var(--color-accent)]"
              defaultChecked={post?.pinned}
              name="pinned"
              type="checkbox"
            />
            Pin to the top of lists
          </label>
          <label className="flex items-center gap-2">
            Reading time
            <input
              className={`${ui.inputBase} w-20 font-sans text-[15px]`}
              defaultValue={post?.readingTimeMinutes ?? 3}
              min={1}
              name="readingTimeMinutes"
              type="number"
            />
            minutes
          </label>
        </div>
      </Section>

      <Section title="Cover and notes">
        <CoverImageField currentUrl={post?.coverImageUrl} />
        <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
          <label className={ui.label}>
            Author note
            <textarea
              className={`${ui.input} min-h-[140px] resize-y leading-6`}
              defaultValue={post?.authorNote ?? ""}
              name="authorNote"
            />
            <span className={ui.hint}>
              Optional. Shown at the end of the post.
            </span>
          </label>
          <label className={ui.label}>
            Behind the post
            <textarea
              className={`${ui.input} min-h-[140px] resize-y leading-6`}
              defaultValue={post?.behindThePost ?? ""}
              name="behindThePost"
            />
            <span className={ui.hint}>
              Optional. Sources, context or how it was written.
            </span>
          </label>
        </div>
      </Section>

      <details className={`${ui.panel} group p-5`}>
        <summary className={`${ui.sectionTitle} cursor-pointer list-none`}>
          Search and sharing <span className={ui.hint}>(optional)</span>
        </summary>
        <div className="mt-5 grid gap-4">
          <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
            <label className={ui.label}>
              URL name
              <input
                className={ui.input}
                defaultValue={post?.slug}
                name="slug"
                placeholder="made from the title if empty"
              />
            </label>
            <label className={ui.label}>
              Search title
              <input
                className={ui.input}
                defaultValue={post?.metaTitle ?? ""}
                name="metaTitle"
              />
            </label>
          </div>
          <label className={ui.label}>
            Search description
            <textarea
              className={`${ui.input} min-h-[88px] resize-y leading-6`}
              defaultValue={post?.metaDescription ?? ""}
              name="metaDescription"
            />
          </label>
          <label className={ui.label}>
            Sharing image URL
            <input
              className={ui.input}
              defaultValue={post?.ogImageUrl ?? ""}
              name="ogImageUrl"
              type="url"
            />
          </label>
        </div>
      </details>

      <div className="sticky bottom-0 z-20 grid gap-3 border border-hairline bg-paper/95 p-4 backdrop-blur">
        {/* Errors sit here, next to the buttons, so they are seen after a click. */}
        {state.error && !isPending ? (
          <p role="alert" className={ui.errorBox}>
            {state.error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={ui.meta}>{statusNote}</p>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {/* Listed first, so pressing Enter in a field saves a draft. */}
            <button
              className={ui.quietButton}
              disabled={isPending}
              name="intent"
              type="submit"
              value="draft"
            >
              {isLive ? "Unpublish to drafts" : "Save draft"}
            </button>
            {scheduling ? (
              <>
                <input
                  aria-label="Publish on"
                  autoFocus
                  className={`${ui.inputBase} font-sans text-[15px]`}
                  defaultValue={scheduledAt ? toLocalInput(scheduledAt) : ""}
                  name="scheduledFor"
                  type="datetime-local"
                />
                <button
                  className={ui.secondaryButton}
                  disabled={isPending}
                  name="intent"
                  type="submit"
                  value="schedule"
                >
                  Schedule
                </button>
                <button
                  className={ui.quietButton}
                  onClick={() => setScheduling(false)}
                  type="button"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                className={ui.secondaryButton}
                onClick={() => setScheduling(true)}
                type="button"
              >
                {scheduledAt ? "Change schedule…" : "Schedule…"}
              </button>
            )}
            <button
              className={ui.primaryButton}
              disabled={isPending}
              name="intent"
              type="submit"
              value="publish"
            >
              {isPending ? "Saving…" : isLive ? "Save changes" : "Publish now"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
